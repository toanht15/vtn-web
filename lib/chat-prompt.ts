// Ráp request cho Trợ lý tư vấn AI (xem CONTEXT.md, PRD #75).
// Hàm thuần, không phụ thuộc React/DOM/mạng — provider-agnostic.
// Lịch sử hội thoại (state của chat modal) được map sang các lượt cho model,
// loại bỏ message WELCOME (chỉ là UI). Guardrails đầy đủ được siết ở #78.

import type { Category, Course, University } from "@/lib/types"

import { getCourseKnowledge } from "@/lib/course-knowledge"

/** Lời chào mở đầu trong chat modal — chỉ là UI, KHÔNG gửi cho model. */
export const WELCOME_TEXT =
  "Xin chào! Tôi có thể giúp bạn tìm hiểu thông tin về các khoá học tại Việt Tinh Nguyên. Bạn muốn hỏi gì?"

/** Tin nhắn hiển thị khi hệ thống tư vấn lỗi/quá tải (nhánh fallback siết ở #79). */
export const FALLBACK_TEXT =
  "Xin lỗi, hệ thống tư vấn đang bận. Bạn vui lòng gọi hotline 038.260.2840 hoặc để lại thông tin để tư vấn viên liên hệ nhé."

/** Vai trong lịch sử hội thoại của chat modal. */
export type ChatRole = "user" | "bot"
export type ChatMessage = { role: ChatRole; text: string }

/** Vai mà model hiểu. */
export type ModelTurn = { role: "user" | "model"; text: string }

export type ChatRequest = {
  system: string
  turns: ModelTurn[]
}

function buildSystemPrompt(knowledge: string): string {
  return [
    "Bạn là Trợ lý tư vấn AI của Việt Tinh Nguyên (VTN), một công ty đào tạo chứng chỉ nghiệp vụ.",
    "Luôn trả lời bằng tiếng Việt, thân thiện và ngắn gọn.",
    "Chỉ tư vấn dựa trên dữ liệu khoá học dưới đây; nếu không có thông tin, hãy nói rõ là chưa có và mời người dùng gọi hotline 038.260.2840 hoặc để lại thông tin tư vấn.",
    "",
    "=== DỮ LIỆU KHOÁ HỌC ===",
    knowledge,
  ].join("\n")
}

/**
 * Build request gửi model từ lịch sử hội thoại + digest tri thức khoá học.
 * Loại bỏ WELCOME, map bot→model / user→user.
 */
export function buildChatRequest(messages: ChatMessage[], knowledge: string): ChatRequest {
  const turns: ModelTurn[] = messages
    .filter((message) => message.text !== WELCOME_TEXT)
    .map((message) => ({ role: message.role === "bot" ? "model" : "user", text: message.text }))

  return { system: buildSystemPrompt(knowledge), turns }
}

/** Tiện ích cho route: build request từ dữ liệu khoá học (boundary ADR-0004). */
export function buildChatRequestFromData(
  messages: ChatMessage[],
  data: { courses: Course[]; categories: Category[]; universities: University[] },
): ChatRequest {
  return buildChatRequest(messages, getCourseKnowledge(data))
}
