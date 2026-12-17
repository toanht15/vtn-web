import type { Lead } from "@/lib/lead"
import type { OutboxHandler } from "@/lib/outbox"

// Chép Lead sang Google Sheet qua Apps Script (ADR-0010: Sheet chỉ là bản chép; ADR-0007: Apps Script).
// Chạy trong worker nền qua outbox, không chạy trong request của khách. Cấu hình:
// docs/ops/lead-google-sheet.md.

/** Topic outbox của việc chép một Lead sang Sheet. Payload: `{ leadId }`. */
export const LEAD_SHEET_TOPIC = "lead.sheet"

export type LeadSheetPayload = { leadId: string }

/** Lead như đã lưu trong bảng `leads`, đủ để chép một dòng Sheet. */
export type StoredLead = Lead & { id: string; receivedAt: Date }

/**
 * Gửi sang Apps Script: Lead đã bọc chống công thức + mã Lead (script dùng để không ghi trùng) + thời
 * điểm nhận + secret dùng chung.
 */
export type SheetPayload = Lead & { id: string; receivedAt: string; secret: string }

/**
 * Chống chèn công thức (báo cáo review P0-2): giá trị bắt đầu bằng = + - @ tab hoặc CR được Sheet
 * hiểu là công thức, nên thêm `'` ở đầu để Sheet coi là chữ. Bọc lần hai không đổi gì, vì `'` không
 * nằm trong nhóm ký tự nguy hiểm — Apps Script mẫu (docs/ops/lead-google-sheet.md) bọc lại lần nữa.
 */
export function toSheetCell(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
}

/** Chỉ các trường của Lead (bỏ cột DB như status), giá trị đã bọc chống công thức. */
function leadForSheet(lead: StoredLead): Lead {
  const fields: Lead = {
    name: lead.name,
    phone: lead.phone,
    birthday: lead.birthday,
    gender: lead.gender,
    email: lead.email,
    course: lead.course,
    source: lead.source,
  }
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [key, toSheetCell(value as string)]),
  ) as Lead
}

export type LeadSheetConfig = { endpoint: string; secret: string }

/** Đọc cấu hình từ env. Thiếu một trong hai biến → `null`: worker không chép, Lead nằm chờ trong outbox. */
export function leadSheetConfigFromEnv(env: Record<string, string | undefined> = process.env): LeadSheetConfig | null {
  const endpoint = env.LEAD_SHEET_WEBHOOK_URL?.trim()
  const secret = env.LEAD_SHEET_SECRET?.trim()
  return endpoint && secret ? { endpoint, secret } : null
}

export type LeadSheetDeps = LeadSheetConfig & {
  /** Đọc Lead theo id; `null` khi Lead không còn (đã xoá theo yêu cầu khách). */
  loadLead: (id: string) => Promise<StoredLead | null>
  /** Gửi payload, trả true khi Apps Script xác nhận đã ghi (hoặc đã có sẵn dòng của Lead này). */
  post: (url: string, payload: SheetPayload) => Promise<boolean>
}

/** Handler outbox cho `LEAD_SHEET_TOPIC`. Ném lỗi → outbox thử lại có backoff. */
export function createLeadSheetHandler(deps: LeadSheetDeps): OutboxHandler {
  return async (payload) => {
    const leadId = (payload as Partial<LeadSheetPayload> | null)?.leadId
    if (typeof leadId !== "string") throw new Error("Payload lead.sheet thiếu leadId")
    const lead = await deps.loadLead(leadId)
    if (!lead) return // Lead đã bị xoá: không còn gì để chép.
    const saved = await deps.post(deps.endpoint, {
      ...leadForSheet(lead),
      id: lead.id,
      receivedAt: lead.receivedAt.toISOString(),
      secret: deps.secret,
    })
    // Thông điệp lỗi vào outbox.last_error và log: không kèm dữ liệu khách.
    if (!saved) throw new Error("Apps Script không xác nhận đã ghi (sai secret hoặc script cũ?)")
  }
}

/**
 * POST sang Apps Script web app; script trả `{ ok: true }` khi đã ghi dòng mới hoặc dòng của Lead đã có.
 * Secret nằm trong body vì doPost của Apps Script không đọc được header; không đặt lên query string để
 * khỏi lọt vào log.
 */
export async function postToAppsScript(url: string, payload: SheetPayload): Promise<boolean> {
  const response = await fetch(url, {
    method: "POST",
    // text/plain để Apps Script nhận body nguyên vẹn (e.postData.contents).
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error(`Apps Script trả HTTP ${response.status}`)
  const data = (await response.json().catch(() => null)) as { ok?: boolean } | null
  return data?.ok === true
}
