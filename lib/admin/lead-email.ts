import { and, asc, inArray, isNull, sql } from "drizzle-orm"

import type { EmailMessage } from "@/lib/admin-kit/email/mailer"
import { renderEmail } from "@/lib/admin-kit/email/render"
import type { Db } from "@/lib/db/client"
import { users } from "@/lib/db/schema"
import type { LeadEmailPayload } from "@/lib/lead-email"
import type { StoredLead } from "@/lib/lead-sheet"
import type { OutboxHandler } from "@/lib/outbox"
import { BRAND_PALETTE } from "@/lib/palette"
import { SITE_NAME } from "@/lib/seo"

import { ADMIN_TIME_ZONE } from "./format"
import { ADMIN_SECTIONS, editPath } from "./paths"
import { can } from "./permissions"
import { ROLES } from "./roles"

// Email báo Lead mới cho Tư vấn viên (#170): handler outbox của topic `lead.email` (lib/lead-email.ts). Worker nền
// (lib/db/scripts/worker.ts) chạy nó; thư đi qua mailer chung (#160 — Mailpit ở máy dev). Không "server-only" để
// test DB và worker dùng lại được.
//
// Thư chứa vừa đủ để Tư vấn viên biết có việc (D21: tối thiểu dữ liệu): khoá học, Nguồn, lúc nhận, SĐT đã che
// bớt — không họ tên, email, ngày sinh. Mọi chi tiết xem ở màn Lead sau khi đăng nhập (link trong thư).

/**
 * Người nhận cấu hình bằng env (O8 chưa chốt): `LEAD_NOTIFY_EMAILS`, cách nhau bằng dấu phẩy / chấm phẩy /
 * khoảng trắng. Không đặt (hoặc rỗng) → `null`: gửi cho mọi người dùng có quyền `leads.manage`.
 */
export function leadNotifyEmailsFromEnv(env: Record<string, string | undefined> = process.env): string[] | null {
  const list = (env.LEAD_NOTIFY_EMAILS ?? "")
    .split(/[\s,;]+/)
    .map((email) => email.trim().toLowerCase())
    .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  return list.length ? [...new Set(list)] : null
}

/** Người dùng Trang quản trị dùng được (chưa khoá, đã đặt mật khẩu) có quyền xem Lead (#160, #171). */
export async function leadManagerEmails(db: Db): Promise<string[]> {
  const roles = ROLES.filter((role) => can(role, "leads.manage"))
  if (!roles.length) return []
  // Tên bảng viết tay trong subquery: select một bảng thì Drizzle bỏ tiền tố bảng khỏi cột (xem lib/admin/users.ts).
  const rows = await db
    .select({ email: users.email })
    .from(users)
    .where(
      and(
        inArray(users.role, roles),
        isNull(users.lockedAt),
        sql`exists (select 1 from "accounts" where "accounts"."user_id" = "users"."id" and "accounts"."provider_id" = 'credential' and "accounts"."password" is not null)`,
      ),
    )
    .orderBy(asc(users.email))
  return rows.map((row) => row.email)
}

/** Người nhận email báo Lead lúc gửi: `LEAD_NOTIFY_EMAILS` nếu đặt, không thì người dùng có quyền xem Lead. */
export async function leadEmailRecipients(db: Db, env: Record<string, string | undefined> = process.env): Promise<string[]> {
  return leadNotifyEmailsFromEnv(env) ?? (await leadManagerEmails(db))
}

/** `0382602840` → `038****840`: đủ để nhận ra số gửi lại, không đủ để gọi khi chưa mở Trang quản trị. */
export function maskPhone(phone: string): string {
  if (phone.length <= 6) return "*".repeat(phone.length)
  return `${phone.slice(0, 3)}${"*".repeat(phone.length - 6)}${phone.slice(-3)}`
}

function formatReceivedAt(date: Date): string {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: ADMIN_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hourCycle: "h23",
  }).format(date)
}

/** URL trang một Lead trong Trang quản trị. `baseUrl`: URL gốc trình duyệt mở app (`appBaseUrl()`). */
export function leadAdminUrl(baseUrl: string, leadId: string): string {
  return new URL(editPath(ADMIN_SECTIONS.leads, leadId), baseUrl).toString()
}

export const NEW_LEAD_EMAIL_SUBJECT = `Lead mới trên website ${SITE_NAME}`

/** Thư báo một Lead mới. Tiêu đề không chứa dữ liệu khách (hiện trên thông báo điện thoại). */
export function newLeadEmail(input: { to: readonly string[]; lead: StoredLead; url: string }): EmailMessage {
  const { lead } = input
  return {
    to: input.to,
    subject: NEW_LEAD_EMAIL_SUBJECT,
    ...renderEmail({
      accent: BRAND_PALETTE.primary,
      heading: "Có Lead mới cần liên hệ",
      paragraphs: [
        `Khoá học: ${lead.course || "(khách chưa ghi)"}`,
        `Nguồn: ${lead.source}`,
        `Nhận lúc: ${formatReceivedAt(lead.receivedAt)}`,
        `SĐT: ${maskPhone(lead.phone)}`,
      ],
      action: { label: "Mở Lead trong Trang quản trị", url: input.url },
      footer: [
        "Họ tên và số điện thoại đầy đủ chỉ xem được trong Trang quản trị, sau khi đăng nhập.",
        "Cùng số điện thoại gửi lại trong 24 giờ sẽ không có thư báo thêm — xem nhóm theo SĐT ở màn Lead.",
      ],
    }),
  }
}

export type LeadEmailDeps = {
  /** Đọc Lead theo id; `null` khi Lead không còn (đã xoá theo yêu cầu khách). */
  loadLead: (id: string) => Promise<StoredLead | null>
  /** Người nhận lúc gửi (env hoặc người dùng có quyền xem Lead). */
  recipients: () => Promise<string[]>
  send: (message: EmailMessage) => Promise<void>
  /** URL gốc cho link trong thư. */
  baseUrl: string
}

/**
 * Handler outbox cho `LEAD_EMAIL_TOPIC`: một thư cho mọi người nhận (một lần gửi → thử lại không làm ai nhận
 * hai thư). Ném lỗi → outbox thử lại có backoff. Thông điệp lỗi vào `outbox.last_error` và log nên chỉ có mã
 * lỗi, không địa chỉ người nhận hay dữ liệu khách.
 */
export function createLeadEmailHandler(deps: LeadEmailDeps): OutboxHandler {
  return async (payload) => {
    const leadId = (payload as Partial<LeadEmailPayload> | null)?.leadId
    if (typeof leadId !== "string") throw new Error("Payload lead.email thiếu leadId")
    const lead = await deps.loadLead(leadId)
    if (!lead) return // Lead đã bị xoá: không còn gì để báo.
    const to = await deps.recipients()
    // Chưa có ai nhận: để việc nằm chờ thử lại (thêm người dùng / đặt LEAD_NOTIFY_EMAILS) thay vì bỏ mất.
    if (!to.length) throw new Error("Chưa có người nhận email báo Lead (LEAD_NOTIFY_EMAILS hoặc người dùng có quyền Lead)")
    try {
      await deps.send(newLeadEmail({ to, lead, url: leadAdminUrl(deps.baseUrl, lead.id) }))
    } catch (error) {
      throw new Error(`Gửi email báo Lead lỗi${errorCode(error)}`)
    }
  }
}

/** Chỉ mã lỗi kỹ thuật (nodemailer: `code`, `responseCode`; Resend: HTTP …) — thông điệp gốc có thể chứa địa chỉ. */
function errorCode(error: unknown): string {
  if (!error || typeof error !== "object") return ""
  const { code, responseCode, message } = error as { code?: unknown; responseCode?: unknown; message?: unknown }
  const parts = [
    typeof code === "string" && /^[A-Z_]+$/.test(code) ? code : null,
    typeof responseCode === "number" ? `SMTP ${responseCode}` : null,
    typeof message === "string" ? /HTTP \d{3}/.exec(message)?.[0] : null,
  ].filter(Boolean)
  return parts.length ? ` (${parts.join(", ")})` : ""
}
