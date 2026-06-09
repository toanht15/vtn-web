import type { CourseKnowledgeOptions } from "@/lib/course-knowledge"
import { FALLBACK_TEXT, buildChatRequestFromData, type ChatMessage, type ChatRequest } from "@/lib/chat-prompt"

// Orchestration cho Trợ lý tư vấn AI (PRD #75, #79).
// Tách khỏi Route Handler để test được nhánh lỗi→fallback mà không gọi mạng:
// provider được tiêm qua deps. Mọi lỗi (429 quota, timeout, key sai, network)
// đều map sang CÙNG một thông báo fallback thân thiện; lỗi thật log ở server.

export type ChatResponse = { reply: string; error?: boolean }

export type ChatDeps = {
  data: CourseKnowledgeOptions
  generateReply: (request: ChatRequest) => Promise<string>
}

export async function handleChatMessages(messages: ChatMessage[], deps: ChatDeps): Promise<ChatResponse> {
  try {
    const request = buildChatRequestFromData(messages, deps.data)
    const reply = await deps.generateReply(request)
    return { reply }
  } catch (error) {
    // Log lỗi thật để debug — KHÔNG lộ ra người dùng.
    console.error("[chat]", error)
    return { reply: FALLBACK_TEXT, error: true }
  }
}
