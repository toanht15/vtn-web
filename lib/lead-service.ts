import { validateLead, type Lead, type LeadField } from "@/lib/lead"

// Ghi Lead vào Google Sheet qua Apps Script (ADR-0007).
// Tách khỏi Route Handler để test được: `post` được tiêm vào, không gọi mạng trong test.

export type LeadPayload = Lead & { receivedAt: string }

export type LeadResult =
  | { ok: true }
  | { ok: false; error: "invalid"; errors: Partial<Record<LeadField, string>> }
  | { ok: false; error: "not-configured" | "upstream" }

export type LeadDeps = {
  /** URL web app Apps Script (env server-only). */
  endpoint: string | undefined
  /** Gửi payload, trả true khi Apps Script xác nhận đã ghi. */
  post: (url: string, payload: LeadPayload) => Promise<boolean>
  now?: () => Date
}

export async function submitLead(body: unknown, deps: LeadDeps): Promise<LeadResult> {
  const input = body && typeof body === "object" ? (body as Record<string, unknown>) : {}
  const validation = validateLead(input)
  if (!validation.ok) return { ok: false, error: "invalid", errors: validation.errors }
  if (!deps.endpoint) {
    console.error("[lead] Chưa cấu hình LEAD_SHEET_WEBHOOK_URL")
    return { ok: false, error: "not-configured" }
  }
  const receivedAt = (deps.now ?? (() => new Date()))().toISOString()
  try {
    const saved = await deps.post(deps.endpoint, { ...validation.lead, receivedAt })
    return saved ? { ok: true } : { ok: false, error: "upstream" }
  } catch (error) {
    // Log lỗi thật ở server — form chỉ hiện "Gửi chưa được, vui lòng thử lại."
    console.error("[lead]", error)
    return { ok: false, error: "upstream" }
  }
}
