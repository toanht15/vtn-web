import { submitLead, type LeadPayload } from "@/lib/lead-service"
import { requestRateLimit } from "@/lib/rate-limit-server"
import { requestTurnstile } from "@/lib/turnstile-server"

// Route Handler nhận Lead từ mọi form tư vấn (ADR-0007).
// Contract: POST Lead (JSON) -> 200 { ok: true } | 400 { ok: false, error: "invalid", errors }
//           | 403 challenge-failed (token Turnstile thiếu/sai khi đã cấu hình, #131) | 429 rate-limited (vượt ngưỡng theo IP, #130) | 503 not-configured | 502 upstream. Ô bẫy bot có giá trị -> 200 { ok: true } nhưng không ghi.
// Logic nằm ở lib/lead-service để test được.

export const runtime = "nodejs"

const STATUS = { invalid: 400, "challenge-failed": 403, "rate-limited": 429, "not-configured": 503, upstream: 502 } as const

/**
 * Gửi Lead sang Apps Script web app; Apps Script trả { ok: true } khi đã ghi dòng mới.
 * Secret nằm trong body vì doPost của Apps Script không đọc được header; không đặt lên query string để khỏi lọt vào log.
 */
async function postToAppsScript(url: string, payload: LeadPayload): Promise<boolean> {
  const response = await fetch(url, {
    method: "POST",
    // text/plain để Apps Script nhận body nguyên vẹn (e.postData.contents).
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) return false
  const data = (await response.json().catch(() => null)) as { ok?: boolean } | null
  return data?.ok === true
}

export async function POST(request: Request): Promise<Response> {
  const body = await request.json().catch(() => null)
  const result = await submitLead(body, {
    endpoint: process.env.LEAD_SHEET_WEBHOOK_URL,
    secret: process.env.LEAD_SHEET_SECRET,
    post: postToAppsScript,
    rateLimit: requestRateLimit("lead", request),
    verifyHuman: requestTurnstile(request),
  })
  return Response.json(result, { status: result.ok ? 200 : STATUS[result.error] })
}
