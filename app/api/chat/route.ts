import { categories, courses, universities } from "@/lib/site-data"
import { FALLBACK_TEXT, type ChatMessage } from "@/lib/chat-prompt"
import { handleChatMessages } from "@/lib/chat-service"
import { generateReply } from "@/lib/gemini"

// Route Handler cho Trợ lý tư vấn AI (PRD #75, ADR-0003).
// Endpoint động DUY NHẤT của site; giữ GEMINI_API_KEY ở server.
// Contract: POST { messages: ChatMessage[] } -> { reply: string; error?: boolean }.
// Logic lỗi→fallback nằm ở handleChatMessages (lib/chat-service) để test được.

export const runtime = "nodejs"

async function readMessages(request: Request): Promise<ChatMessage[]> {
  try {
    const body = (await request.json()) as { messages?: ChatMessage[] }
    return Array.isArray(body.messages) ? body.messages : []
  } catch {
    return []
  }
}

export async function POST(request: Request): Promise<Response> {
  const messages = await readMessages(request)

  // Bad request (không có tin nhắn người dùng) → fallback luôn, khỏi tốn 1 lần gọi model.
  if (messages.length === 0) {
    return Response.json({ reply: FALLBACK_TEXT, error: true })
  }

  const result = await handleChatMessages(messages, {
    data: { courses, categories, universities },
    generateReply,
  })

  return Response.json(result)
}
