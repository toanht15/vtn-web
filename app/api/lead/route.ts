import { getLegalDocument } from "@/lib/content"
import { insertLead } from "@/lib/db/leads"
import { getContentDb } from "@/lib/db/server"
import { submitLead } from "@/lib/lead-service"
import { requestRateLimit } from "@/lib/rate-limit-server"
import { PRIVACY_POLICY_PATH } from "@/lib/seo"
import { requestTurnstile } from "@/lib/turnstile-server"

// Route Handler nhận Lead từ mọi form tư vấn (ADR-0010: ghi DB trước, Sheet là bản chép).
// Contract: POST Lead (JSON) -> 200 { ok: true } ngay khi đã ghi vào bảng `leads` (+ việc chép Sheet vào
//           `outbox`) | 400 { ok: false, error: "invalid", errors }
//           | 403 challenge-failed (token Turnstile thiếu/sai khi đã cấu hình, #131) | 429 rate-limited (vượt ngưỡng theo IP, #130)
//           | 503 unavailable (không ghi được DB). Ô bẫy bot có giá trị -> 200 { ok: true } nhưng không ghi.
// Chép sang Google Sheet: worker nền (`pnpm worker`, service `worker` trong compose), không chờ ở đây.
// Logic nằm ở lib/lead-service để test được.

export const runtime = "nodejs"

const STATUS = { invalid: 400, "challenge-failed": 403, "rate-limited": 429, unavailable: 503 } as const

const PRIVACY_POLICY_SLUG = PRIVACY_POLICY_PATH.slice(1)

export async function POST(request: Request): Promise<Response> {
  const body = await request.json().catch(() => null)
  const result = await submitLead(body, {
    save: async (lead) => {
      await insertLead(getContentDb(), lead)
    },
    // Chưa seed Chính sách bảo mật (máy dev trống) vẫn nhận Lead: không mất Lead vì thiếu nội dung pháp lý.
    policyVersion: async () => (await getLegalDocument(PRIVACY_POLICY_SLUG))?.updatedAt ?? "unknown",
    rateLimit: requestRateLimit("lead", request),
    verifyHuman: requestTurnstile(request),
  })
  return Response.json(result, { status: result.ok ? 200 : STATUS[result.error] })
}
