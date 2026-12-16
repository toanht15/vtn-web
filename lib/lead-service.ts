import { isHoneypotFilled, validateLead, type Lead, type LeadField } from "@/lib/lead"
import { TURNSTILE_FIELD } from "@/lib/turnstile-shared"

// Nhận Lead cho /api/lead (ADR-0010): ghi vào DB rồi trả thành công ngay. Việc chép sang Google Sheet
// đi qua outbox (lib/lead-sheet.ts), do worker nền làm sau — Sheet lỗi hay chưa cấu hình không làm
// khách gửi lỗi, cũng không làm mất Lead.
// Tách khỏi Route Handler để test được: ghi DB (`save`) được tiêm vào.

/** Lead sắp ghi vào bảng `leads`, kèm bằng chứng đồng ý (D22). */
export type LeadRecord = Lead & { receivedAt: Date; policyVersion: string; consentShownAt: Date }

export type LeadResult =
  | { ok: true }
  | { ok: false; error: "invalid"; errors: Partial<Record<LeadField, string>> }
  | { ok: false; error: "challenge-failed" | "rate-limited" | "unavailable" }

export type LeadDeps = {
  /**
   * Ghi Lead + việc chép Sheet vào outbox trong một transaction (`insertLead`, lib/db/leads.ts).
   * Ném lỗi = chưa ghi được → form hiện màn gửi lỗi, khách bấm gửi lại.
   */
  save: (lead: LeadRecord) => Promise<void>
  /** Phiên bản Chính sách bảo mật đang hiện (ngày cập nhật). */
  policyVersion: () => Promise<string>
  /**
   * Rate-limit theo IP (#130): `false` = khách đã vượt ngưỡng. Không truyền = không giới hạn.
   * Production: `requestRateLimit("lead", request)` (lib/rate-limit-server.ts).
   */
  rateLimit?: () => Promise<boolean>
  /**
   * Kiểm token Cloudflare Turnstile (#131, trường TURNSTILE_FIELD của body): `false` = token thiếu/sai.
   * Không truyền = Turnstile tắt (chưa cấu hình khoá). Production: `requestTurnstile(request)` (lib/turnstile-server.ts).
   */
  verifyHuman?: (token: unknown) => Promise<boolean>
  now?: () => Date
}

/** Tên trường form gửi kèm: lúc form (và dòng `LeadConsent`) hiện ra với khách, ISO 8601. */
export const CONSENT_SHOWN_AT_FIELD = "consentShownAt"

/** Form mở lâu hơn chừng này thì coi như giá trị không đáng tin. */
const MAX_FORM_AGE_MS = 7 * 24 * 60 * 60_000

/**
 * Thời điểm hiển thị dòng đồng ý (D22). Do trình duyệt gửi nên không tin hẳn: thiếu, sai dạng, cũ hơn 7
 * ngày hay ở tương lai (đồng hồ máy khách lệch) → lấy lúc server nhận. Dòng `LeadConsent` luôn nằm ngay
 * dưới nút gửi, nên lúc nhận là mốc muộn nhất khách đã thấy nó.
 */
export function consentShownAt(value: unknown, receivedAt: Date): Date {
  if (typeof value !== "string") return receivedAt
  const shown = new Date(value)
  const age = receivedAt.getTime() - shown.getTime()
  return Number.isNaN(age) || age < 0 || age > MAX_FORM_AGE_MS ? receivedAt : shown
}

export async function submitLead(body: unknown, deps: LeadDeps): Promise<LeadResult> {
  const input = body && typeof body === "object" ? (body as Record<string, unknown>) : {}
  // Kiểm tra ô bẫy trước khi validate: bot luôn nhận "thành công" nên không dò được luật validate.
  if (isHoneypotFilled(input)) {
    console.warn("[lead] Bỏ qua request có ô bẫy bot (honeypot) được điền")
    return { ok: true }
  }
  const validation = validateLead(input)
  if (!validation.ok) return { ok: false, error: "invalid", errors: validation.errors }
  // Bước kiểm Turnstile (#131): sau validate (form báo lỗi ô trước), trước rate-limit (bot không trừ lượt của IP).
  if (deps.verifyHuman && !(await deps.verifyHuman(input[TURNSTILE_FIELD]))) return { ok: false, error: "challenge-failed" }
  // Chỉ Lead hợp lệ (sắp được ghi) mới tính lượt: khách gõ sai rồi sửa không bị trừ lượt.
  if (deps.rateLimit && !(await deps.rateLimit())) return { ok: false, error: "rate-limited" }
  const receivedAt = (deps.now ?? (() => new Date()))()
  try {
    await deps.save({
      ...validation.lead,
      receivedAt,
      policyVersion: await deps.policyVersion(),
      consentShownAt: consentShownAt(input[CONSENT_SHOWN_AT_FIELD], receivedAt),
    })
    return { ok: true }
  } catch (error) {
    // Log lỗi thật ở server (không kèm dữ liệu khách) — form chỉ hiện "Gửi chưa được, vui lòng thử lại."
    console.error("[lead] Không ghi được Lead vào DB:", error instanceof Error ? error.message : error)
    return { ok: false, error: "unavailable" }
  }
}
