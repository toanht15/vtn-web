import { isHoneypotFilled, validateLead, type Lead, type LeadField } from "@/lib/lead"
import { TURNSTILE_FIELD } from "@/lib/turnstile-shared"

// Ghi Lead vào Google Sheet qua Apps Script (ADR-0007).
// Tách khỏi Route Handler để test được: `post` được tiêm vào, không gọi mạng trong test.

/** Gửi sang Apps Script: Lead đã bọc chống công thức + thời điểm nhận + secret dùng chung. */
export type LeadPayload = Lead & { receivedAt: string; secret: string }

export type LeadResult =
  | { ok: true }
  | { ok: false; error: "invalid"; errors: Partial<Record<LeadField, string>> }
  | { ok: false; error: "challenge-failed" | "rate-limited" | "not-configured" | "upstream" }

export type LeadDeps = {
  /** URL web app Apps Script (env server-only). */
  endpoint: string | undefined
  /** Secret dùng chung với Apps Script (env server-only); script từ chối request sai secret. */
  secret: string | undefined
  /** Gửi payload, trả true khi Apps Script xác nhận đã ghi. */
  post: (url: string, payload: LeadPayload) => Promise<boolean>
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

/**
 * Chống chèn công thức (báo cáo review P0-2): giá trị bắt đầu bằng = + - @ tab hoặc CR được Sheet
 * hiểu là công thức, nên thêm `'` ở đầu để Sheet coi là chữ. Bọc lần hai không đổi gì, vì `'` không
 * nằm trong nhóm ký tự nguy hiểm — Apps Script mẫu (docs/ops/lead-google-sheet.md) bọc lại lần nữa.
 */
export function toSheetCell(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
}

function leadForSheet(lead: Lead): Lead {
  return Object.fromEntries(Object.entries(lead).map(([key, value]) => [key, toSheetCell(value)])) as Lead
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
  if (!deps.endpoint || !deps.secret) {
    console.error(`[lead] Chưa cấu hình ${deps.endpoint ? "LEAD_SHEET_SECRET" : "LEAD_SHEET_WEBHOOK_URL"}`)
    return { ok: false, error: "not-configured" }
  }
  const receivedAt = (deps.now ?? (() => new Date()))().toISOString()
  try {
    const saved = await deps.post(deps.endpoint, { ...leadForSheet(validation.lead), receivedAt, secret: deps.secret })
    return saved ? { ok: true } : { ok: false, error: "upstream" }
  } catch (error) {
    // Log lỗi thật ở server — form chỉ hiện "Gửi chưa được, vui lòng thử lại."
    console.error("[lead]", error)
    return { ok: false, error: "upstream" }
  }
}
