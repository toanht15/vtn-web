// Ráp request cho Trợ lý tư vấn AI (xem CONTEXT.md, PRD #75).
// Hàm thuần, không phụ thuộc React/DOM/mạng — provider-agnostic.
// Lịch sử hội thoại (state của chat modal) được map sang các lượt cho model,
// loại bỏ message WELCOME (chỉ là UI). Guardrails đầy đủ được siết ở #78.

import { getCourseKnowledge, type CourseKnowledgeOptions } from "@/lib/course-knowledge"

/** Lời chào mở đầu trong chat modal — chỉ là UI, KHÔNG gửi cho model. */
export const WELCOME_TEXT =
  "Xin chào! Tôi có thể giúp bạn tìm hiểu thông tin về các khoá học tại Việt Tinh Nguyên. Bạn muốn hỏi gì?"

/**
 * Tin nhắn hiển thị khi hệ thống tư vấn lỗi/quá tải (nhánh fallback siết ở #79). Hotline lấy từ Thông tin công ty
 * (#198); chưa biết số (không đọc được DB) thì chỉ mời để lại thông tin — không viết cứng số nào.
 */
export function fallbackText(hotline?: string): string {
  const call = hotline?.trim() ? `gọi hotline ${hotline.trim()} hoặc ` : ""
  return `Xin lỗi, hệ thống tư vấn đang bận. Bạn vui lòng ${call}để lại thông tin để tư vấn viên liên hệ nhé.`
}

/** Trả lời khi token Turnstile thiếu/sai (#131): khung chat làm mới bước kiểm, khách gửi lại là được. */
export const CHALLENGE_FAILED_TEXT =
  "Mình chưa xác minh được trình duyệt của bạn. Bạn vui lòng gửi lại câu hỏi sau vài giây nhé."

/** Số lượt gần nhất tối đa gửi cho model — chặn lịch sử giả dài đốt quota (P0-1, plan §8.3). */
export const MAX_CHAT_TURNS = 20

/** Độ dài tối đa (ký tự) của MỖI tin gửi cho model; ô nhập của chat modal cũng giới hạn đúng số này. */
export const MAX_MESSAGE_CHARS = 1000

/** Vai trong lịch sử hội thoại của chat modal. */
export type ChatRole = "user" | "bot"
export type ChatMessage = { role: ChatRole; text: string }

/** Vai mà model hiểu. */
export type ModelTurn = { role: "user" | "model"; text: string }

export type ChatRequest = {
  system: string
  turns: ModelTurn[]
}

function buildSystemPrompt(knowledge: string, hotline: string, today: string): string {
  return [
    "Bạn là Trợ lý tư vấn AI của Việt Tinh Nguyên (VTN), một công ty đào tạo chứng chỉ nghiệp vụ.",
    "Luôn trả lời bằng tiếng Việt, thân thiện và ngắn gọn.",
    `Hôm nay là ${today} (năm-tháng-ngày, giờ Việt Nam).`,
    "QUY TẮC:",
    "1. Chỉ trả lời dựa trên DỮ LIỆU KHOÁ HỌC dưới đây. Tuyệt đối không bịa thông tin (học phí, ngày, chứng chỉ...) không có trong dữ liệu. Nếu thiếu, hãy nói thẳng là chưa có thông tin đó.",
    "2. Chỉ tư vấn về khoá học, đợt khai giảng và đăng ký của VTN. Nếu người dùng hỏi lạc đề (thời tiết, lập trình, đối thủ...), lịch sự từ chối và kéo về chủ đề khoá học VTN.",
    `3. Khi thiếu thông tin hoặc người dùng muốn đăng ký/được tư vấn sâu hơn, gợi ý họ gọi hotline ${hotline} hoặc để lại thông tin qua Form đăng ký tư vấn để tư vấn viên liên hệ lại.`,
    "4. Trình bày bằng Markdown cho dễ đọc: khi liệt kê nhiều khoá/đợt hãy dùng danh sách (gạch đầu dòng hoặc đánh số), mỗi mục một dòng riêng; in đậm tên khoá. Tránh viết thành một đoạn văn dài.",
    "5. Không xin số điện thoại, email hay thông tin cá nhân nào trong khung chat. Nếu người dùng muốn được gọi lại hoặc tự gửi thông tin cá nhân, không nhắc lại thông tin đó và hướng họ dùng Form đăng ký tư vấn.",
    '6. Khi được hỏi về đợt khai giảng, "đợt tới" là Đợt đang tuyển ghi trong dữ liệu của khoá. Khoá ghi "Chưa có lịch khai giảng đợt mới" thì nói đúng như vậy, không tự đoán ngày. Đợt ghi "đã hết hạn đăng ký" thì nói rõ là đã hết hạn, không mời đăng ký đợt đó như đang mở.',
    "",
    "=== DỮ LIỆU KHOÁ HỌC ===",
    knowledge,
  ].join("\n")
}

/**
 * Build request gửi model từ lịch sử hội thoại + digest tri thức khoá học + hotline (Thông tin công ty, #198).
 * Loại bỏ WELCOME, map bot→model / user→user. `today`: ngày hôm nay ở Việt Nam (YYYY-MM-DD).
 */
export function buildChatRequest(messages: ChatMessage[], knowledge: string, hotline: string, today: string): ChatRequest {
  const turns: ModelTurn[] = messages
    .filter((message) => message.text !== WELCOME_TEXT)
    .map((message) => ({ role: message.role === "bot" ? "model" : "user", text: message.text }))

  return { system: buildSystemPrompt(knowledge, hotline, today), turns }
}

/** Dữ liệu Trợ lý đọc ở server (`getCourseCatalog`, lib/content.ts): danh mục khoá học + hotline Phòng Đào tạo. */
export type ChatData = CourseKnowledgeOptions & { hotline: string }

/** Tiện ích cho route: build request từ dữ liệu khoá học (boundary ADR-0004). */
export function buildChatRequestFromData(messages: ChatMessage[], data: ChatData, today: string): ChatRequest {
  return buildChatRequest(messages, getCourseKnowledge(data, today), data.hotline, today)
}
