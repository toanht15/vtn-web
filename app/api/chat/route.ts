import { categories, courses, universities } from "@/lib/site-data"
import { FALLBACK_TEXT, buildChatRequestFromData, type ChatMessage } from "@/lib/chat-prompt"
import { generateReply } from "@/lib/gemini"

// Route Handler cho Trợ lý tư vấn AI (PRD #75, ADR-0003).
// Endpoint động DUY NHẤT của site; giữ GEMINI_API_KEY ở server.
// Contract: POST { messages: ChatMessage[] } -> { reply: string }.
// Nguồn dữ liệu khoá học hiện đọc từ lib/site-data (boundary ADR-0004).
// Nhánh fallback ở đây ở mức tối thiểu cho tracer bullet — siết đầy đủ ở #79.

export const runtime = "nodejs"

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { messages?: ChatMessage[] }
    const messages = Array.isArray(body.messages) ? body.messages : []

    const chatRequest = buildChatRequestFromData(messages, { courses, categories, universities })
    const reply = await generateReply(chatRequest)

    return Response.json({ reply })
  } catch (error) {
    // Log lỗi thật ở server (không lộ cho người dùng).
    console.error("[api/chat]", error)
    return Response.json({ reply: FALLBACK_TEXT, error: true })
  }
}
