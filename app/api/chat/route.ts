import { getCourseCatalog } from "@/lib/content"
import { fallbackText } from "@/lib/chat-prompt"
import { handleChatMessages, readChatBody } from "@/lib/chat-service"
import { generateReply } from "@/lib/gemini"
import { requestRateLimit } from "@/lib/rate-limit-server"
import { TURNSTILE_FIELD } from "@/lib/turnstile-shared"
import { chatTurnstile } from "@/lib/turnstile-server"

// Route Handler cho Trợ lý tư vấn AI (PRD #75, ADR-0003).
// Endpoint động DUY NHẤT của site; giữ GEMINI_API_KEY ở server.
// Contract: POST { messages: ChatMessage[]; turnstileToken?: string } -> { reply: string; error?: boolean }
//           | 403 { reply, error: true, challenge: true } khi token Turnstile thiếu/sai (#131, chỉ khi đã cấu hình).
// Turnstile kiểm một lần mỗi phiên: qua lần đầu thì response gắn cookie vtn_chat_pass (HttpOnly, ký HMAC).
// Route chỉ nối các bước; đọc body có trần byte, lọc đầu vào, rate-limit theo IP, timeout và
// lỗi→fallback đều nằm ở lib/chat-service để test được.

export const runtime = "nodejs"

// Phải lớn hơn CHAT_TIMEOUT_MS (15 s) để timeout của orchestration chạy trước giới hạn của nền tảng.
export const maxDuration = 30

export async function POST(request: Request): Promise<Response> {
  // Danh mục khoá học + hotline đọc từ DB (#128, #198). DB không truy cập được (và chưa có cache) → câu fallback
  // (không có hotline: chưa đọc được số) thay vì 500 (lỗi ghi vào log server).
  let data: Awaited<ReturnType<typeof getCourseCatalog>>
  try {
    data = await getCourseCatalog()
  } catch (error) {
    console.error("[chat] không đọc được danh mục khoá học", error)
    return Response.json({ reply: fallbackText(), error: true })
  }
  const body = await readChatBody(request)
  const turnstile = chatTurnstile(request, body?.[TURNSTILE_FIELD])
  const result = await handleChatMessages(body?.messages, {
    data,
    generateReply,
    rateLimit: requestRateLimit("chat", request),
    verifyHuman: turnstile.verifyHuman,
  })

  const cookie = turnstile.setCookie()
  return Response.json(result, {
    status: result.challenge ? 403 : 200,
    headers: cookie ? { "Set-Cookie": cookie } : undefined,
  })
}
