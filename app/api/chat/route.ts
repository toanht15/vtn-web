import { categories, courses, universities } from "@/lib/site-data"
import { handleChatMessages, readChatMessages } from "@/lib/chat-service"
import { generateReply } from "@/lib/gemini"
import { requestRateLimit } from "@/lib/rate-limit-server"

// Route Handler cho Trợ lý tư vấn AI (PRD #75, ADR-0003).
// Endpoint động DUY NHẤT của site; giữ GEMINI_API_KEY ở server.
// Contract: POST { messages: ChatMessage[] } -> { reply: string; error?: boolean }.
// Route chỉ nối các bước; đọc body có trần byte, lọc đầu vào, rate-limit theo IP, timeout và
// lỗi→fallback đều nằm ở lib/chat-service để test được.

export const runtime = "nodejs"

// Phải lớn hơn CHAT_TIMEOUT_MS (15 s) để timeout của orchestration chạy trước giới hạn của nền tảng.
export const maxDuration = 30

export async function POST(request: Request): Promise<Response> {
  const result = await handleChatMessages(await readChatMessages(request), {
    data: { courses, categories, universities },
    generateReply,
    rateLimit: requestRateLimit("chat", request),
  })

  return Response.json(result)
}
