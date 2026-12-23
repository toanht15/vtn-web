import {
  CHALLENGE_FAILED_TEXT,
  MAX_CHAT_TURNS,
  MAX_MESSAGE_CHARS,
  buildChatRequestFromData,
  fallbackText,
  type ChatData,
  type ChatMessage,
  type ChatRequest,
} from "@/lib/chat-prompt"
import { todayInVietnam } from "@/lib/vietnam-date"

// Orchestration cho Trợ lý tư vấn AI (PRD #75, #79, #122).
// Tách khỏi Route Handler để test được mà không gọi mạng: provider được tiêm qua deps.
// - Lịch sử hội thoại đến từ client nên KHÔNG tin: lọc kiểu, giới hạn số lượt và độ dài
//   trước khi gọi model (P0-1 trong báo cáo review 15/12).
// - Mọi lỗi (429 quota, timeout, key sai, network) đều map sang CÙNG một thông báo
//   fallback thân thiện; lỗi thật log ở server.

/** `challenge`: token Turnstile thiếu/sai (#131) — client làm mới widget, route trả 403. */
export type ChatResponse = { reply: string; error?: boolean; challenge?: true }

/** Thời gian chờ model tối đa trước khi trả fallback. */
export const CHAT_TIMEOUT_MS = 15_000

export type ChatDeps = {
  data: ChatData
  /** Gọi model. Phải huỷ lời gọi mạng khi `signal` bị abort (hết giờ). */
  generateReply: (request: ChatRequest, signal: AbortSignal) => Promise<string>
  /** Mặc định CHAT_TIMEOUT_MS; test truyền số nhỏ. */
  timeoutMs?: number
  /**
   * Rate-limit theo IP (#130): `false` = khách đã vượt ngưỡng. Không truyền = không giới hạn.
   * Production: `requestRateLimit("chat", request)` (lib/rate-limit-server.ts).
   */
  rateLimit?: () => Promise<boolean>
  /**
   * Kiểm Cloudflare Turnstile (#131): `false` = token thiếu/sai. Không truyền = tắt hoặc phiên đã qua kiểm.
   * Production: `chatTurnstile(request, token).verifyHuman` (lib/turnstile-server.ts).
   */
  verifyHuman?: () => Promise<boolean>
  /** Đồng hồ, để biết hôm nay là ngày nào ở Việt Nam. Mặc định giờ thật; test truyền giờ cố định. */
  now?: () => Date
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false
  const { role, text } = value as Record<string, unknown>
  return (role === "user" || role === "bot") && typeof text === "string" && text.trim() !== ""
}

/**
 * Cắt theo code point để không để lại nửa cặp surrogate (emoji) ở cuối.
 * Cắt thô theo code unit trước (1 code point ≤ 2 code unit) để chuỗi khổng lồ không bị tách hết thành mảng.
 */
function truncate(text: string): string {
  if (text.length <= MAX_MESSAGE_CHARS) return text
  return Array.from(text.slice(0, MAX_MESSAGE_CHARS * 2))
    .slice(0, MAX_MESSAGE_CHARS)
    .join("")
}

/**
 * Lịch sử an toàn để gửi model, hoặc `[]` nếu không có gì để trả lời.
 * Bỏ phần tử sai kiểu → lượt cuối phải là người dùng → giữ MAX_CHAT_TURNS lượt gần nhất →
 * bỏ các lượt bot ở đầu cửa sổ (lịch sử luôn mở đầu bằng người dùng, nên client không thể
 * nhồi một chuỗi lượt bot giả) → cắt mỗi tin còn MAX_MESSAGE_CHARS ký tự.
 */
function sanitizeHistory(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return []
  const valid = raw.filter(isChatMessage)
  if (valid.at(-1)?.role !== "user") return []

  const recent = valid.slice(-MAX_CHAT_TURNS)
  const firstUser = recent.findIndex((message) => message.role === "user")
  return recent.slice(firstUser).map((message) => ({ role: message.role, text: truncate(message.text) }))
}

/**
 * Trần byte của body `/api/chat`. Client chỉ gửi MAX_CHAT_TURNS lượt × MAX_MESSAGE_CHARS ký tự
 * (≤ ~60 KB UTF-8), nên 128 KB dư cho hội thoại thật mà vẫn chặn body khổng lồ trước khi parse.
 */
export const MAX_BODY_BYTES = 128 * 1024

/** Body JSON của /api/chat: `messages` và token Turnstile (TURNSTILE_FIELD), đều chưa kiểm kiểu. */
export type ChatBody = Record<string, unknown>

/**
 * Đọc body với trần byte — dừng đọc ngay khi vượt trần, không parse JSON.
 * Quá trần, JSON hỏng hoặc body không phải object → `undefined` (handleChatMessages trả fallback).
 */
export async function readChatBody(request: Request, maxBytes = MAX_BODY_BYTES): Promise<ChatBody | undefined> {
  if (Number(request.headers.get("content-length")) > maxBytes || !request.body) return undefined

  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let text = ""
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) {
        await reader.cancel()
        return undefined
      }
      text += decoder.decode(value, { stream: true })
    }
    const body: unknown = JSON.parse(text + decoder.decode())
    return typeof body === "object" && body !== null && !Array.isArray(body) ? (body as ChatBody) : undefined
  } catch {
    return undefined
  }
}

/** Chạy `run` với hạn chót: quá `ms` thì abort signal và ném lỗi, không chờ provider. */
async function withTimeout<T>(run: (signal: AbortSignal) => Promise<T>, ms: number): Promise<T> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`Model không trả lời sau ${ms}ms`)
      controller.abort(error)
      reject(error)
    }, ms)
  })

  try {
    return await Promise.race([run(controller.signal), deadline])
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Nhận body `messages` thô từ client (chưa kiểm tra kiểu) và trả lời.
 * Đầu vào không hợp lệ → fallback ngay, không tốn một lần gọi model (cũng không tính vào rate-limit).
 * Token Turnstile thiếu/sai → `challenge`, không gọi model, không trừ lượt.
 * Vượt rate-limit → cùng fallback thân thiện, không gọi model.
 */
export async function handleChatMessages(rawMessages: unknown, deps: ChatDeps): Promise<ChatResponse> {
  const FALLBACK_TEXT = fallbackText(deps.data.hotline)
  const messages = sanitizeHistory(rawMessages)
  if (messages.length === 0) return { reply: FALLBACK_TEXT, error: true }
  if (deps.verifyHuman && !(await deps.verifyHuman())) return { reply: CHALLENGE_FAILED_TEXT, error: true, challenge: true }
  if (deps.rateLimit && !(await deps.rateLimit())) return { reply: FALLBACK_TEXT, error: true }

  try {
    const request = buildChatRequestFromData(messages, deps.data, todayInVietnam(deps.now?.()))
    const reply = await withTimeout((signal) => deps.generateReply(request, signal), deps.timeoutMs ?? CHAT_TIMEOUT_MS)
    return { reply }
  } catch (error) {
    // Log lỗi thật để debug — KHÔNG lộ ra người dùng.
    console.error("[chat]", error)
    return { reply: FALLBACK_TEXT, error: true }
  }
}
