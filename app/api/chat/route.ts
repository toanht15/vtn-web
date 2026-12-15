import { categories, courses, universities } from "@/lib/site-data"
import { handleChatMessages } from "@/lib/chat-service"
import { generateReply } from "@/lib/gemini"

// Route Handler cho Trợ lý tư vấn AI (PRD #75, ADR-0003).
// Endpoint động DUY NHẤT của site; giữ GEMINI_API_KEY ở server.
// Contract: POST { messages: ChatMessage[] } -> { reply: string; error?: boolean }.
// Route chỉ đọc body; lọc đầu vào, timeout và lỗi→fallback nằm ở handleChatMessages
// (lib/chat-service) để test được.

export const runtime = "nodejs"

// Phải lớn hơn CHAT_TIMEOUT_MS (15 s) để timeout của orchestration chạy trước giới hạn của nền tảng.
export const maxDuration = 30

/** `messages` thô từ body — chưa kiểm tra kiểu; JSON hỏng → undefined (orchestration trả fallback). */
async function readMessages(request: Request): Promise<unknown> {
  try {
    const body: unknown = await request.json()
    return typeof body === "object" && body !== null ? (body as { messages?: unknown }).messages : undefined
  } catch {
    return undefined
  }
}

export async function POST(request: Request): Promise<Response> {
  const result = await handleChatMessages(await readMessages(request), {
    data: { courses, categories, universities },
    generateReply,
  })

  return Response.json(result)
}
