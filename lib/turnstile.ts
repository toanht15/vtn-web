import { createHmac, timingSafeEqual } from "node:crypto"

// Cloudflare Turnstile cho form Lead và Trợ lý tư vấn AI (#131) — hàm thuần, chỉ dùng ở server.
// - Bật khi có ĐỦ cặp khoá TURNSTILE_SITE_KEY + TURNSTILE_SECRET_KEY (đọc lúc CHẠY, như APP_ENV). Thiếu cả
//   hai = tắt hẳn (local, test): không tải script, server không kiểm. Chỉ có một trong hai = cấu hình sai →
//   coi như tắt và log lỗi, để site vẫn nhận Lead thay vì chặn hết khách.
// - Sitekey là giá trị công khai nhưng KHÔNG dùng NEXT_PUBLIC_*: layout render theo request (ADR-0012) nên
//   truyền xuống client qua context, và cùng một image chạy được cho staging lẫn production (ADR-0008).
// - Trợ lý: kiểm Turnstile một lần mỗi phiên — qua lần đầu thì server cấp cookie ký HMAC (CHAT_PASS_COOKIE).
// Biến môi trường: xem .env.example. Khoá test chính thức: docs/ops/turnstile.md.

export const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

/** Token Turnstile dài tối đa 2048 ký tự (tài liệu Cloudflare); dài hơn là rác, không gửi đi kiểm. */
export const MAX_TOKEN_LENGTH = 2048

export type TurnstileConfig = { siteKey: string; secret: string }

type TurnstileEnv = Record<string, string | undefined> & { TURNSTILE_SITE_KEY?: string; TURNSTILE_SECRET_KEY?: string }

/** Giá trị rỗng / chỉ khoảng trắng coi như không đặt (.env.example để trống). */
function value(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim()
  return trimmed ? trimmed : undefined
}

/**
 * Cặp khoá Turnstile, hoặc `null` = tắt. `onMisconfigured` được gọi khi chỉ đặt một trong hai biến
 * (server truyền console.error).
 */
export function turnstileConfig(env: TurnstileEnv, onMisconfigured?: (message: string) => void): TurnstileConfig | null {
  const siteKey = value(env.TURNSTILE_SITE_KEY)
  const secret = value(env.TURNSTILE_SECRET_KEY)
  if (siteKey && secret) return { siteKey, secret }
  if (siteKey || secret) {
    onMisconfigured?.(
      `[turnstile] Thiếu ${siteKey ? "TURNSTILE_SECRET_KEY" : "TURNSTILE_SITE_KEY"} — Turnstile đang TẮT. Đặt đủ cả hai biến để bật.`,
    )
  }
  return null
}

export type VerifyDeps = {
  secret: string
  /** IP khách (X-Real-IP, lib/rate-limit.ts) — Cloudflare dùng thêm để chấm điểm; không bắt buộc. */
  remoteIp?: string | null
  fetch?: typeof fetch
  timeoutMs?: number
}

/**
 * Kiểm token với siteverify của Cloudflare. Thiếu token / sai kiểu / quá dài → `false`, không gọi mạng.
 * Cloudflare không trả lời được (mạng, timeout, 5xx) → `true` kèm log lỗi: khách thật không bị chặn vì sự
 * cố phía Cloudflare (cùng tinh thần fail-open của rate-limit, #130); bot không tự gây ra được trường hợp này.
 */
export async function verifyTurnstile(token: unknown, deps: VerifyDeps): Promise<boolean> {
  if (typeof token !== "string" || token === "" || token.length > MAX_TOKEN_LENGTH) return false
  const form = new URLSearchParams({ secret: deps.secret, response: token })
  if (deps.remoteIp) form.set("remoteip", deps.remoteIp)
  try {
    const response = await (deps.fetch ?? fetch)(SITEVERIFY_URL, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(deps.timeoutMs ?? 5_000),
    })
    if (!response.ok) throw new Error(`siteverify trả HTTP ${response.status}`)
    const data = (await response.json()) as { success?: boolean; "error-codes"?: string[] }
    if (data.success === true) return true
    console.warn("[turnstile] Token không hợp lệ:", (data["error-codes"] ?? []).join(", ") || "(không rõ)")
    return false
  } catch (error) {
    console.error("[turnstile] Không kiểm được token, cho qua:", error)
    return true
  }
}

// ── Cookie "đã kiểm" của Trợ lý: một lần mỗi phiên ──

export const CHAT_PASS_COOKIE = "vtn_chat_pass"

/** Thời hạn ghi trong giá trị cookie. Cookie là cookie phiên (đóng trình duyệt là mất), hạn này chặn dùng lại quá lâu. */
export const CHAT_PASS_TTL_MS = 12 * 60 * 60 * 1000

function sign(expiresAt: string, secret: string): string {
  // Tách khoá ký khỏi secret gốc để giá trị cookie không bao giờ là HMAC trực tiếp bằng secret Cloudflare.
  const key = createHmac("sha256", secret).update("vtn-chat-pass-v1").digest()
  return createHmac("sha256", key).update(expiresAt).digest("base64url")
}

/** Giá trị cookie: `<hết hạn, ms>.<chữ ký>`. */
export function createChatPass(secret: string, now = Date.now()): string {
  const expiresAt = String(now + CHAT_PASS_TTL_MS)
  return `${expiresAt}.${sign(expiresAt, secret)}`
}

export function isValidChatPass(raw: string | undefined, secret: string, now = Date.now()): boolean {
  if (!raw) return false
  const [expiresAt, signature, ...rest] = raw.split(".")
  if (rest.length > 0 || !expiresAt || !signature || !/^\d{1,16}$/.test(expiresAt)) return false
  if (Number(expiresAt) <= now) return false
  const expected = Buffer.from(sign(expiresAt, secret))
  const actual = Buffer.from(signature)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

/** Header Set-Cookie cho cookie "đã kiểm": HttpOnly, chỉ gửi kèm /api/chat. */
export function chatPassSetCookie(value: string, secure: boolean): string {
  return [`${CHAT_PASS_COOKIE}=${value}`, "Path=/api/chat", "HttpOnly", "SameSite=Lax", ...(secure ? ["Secure"] : [])].join("; ")
}

/** Đọc một cookie từ header Cookie của request. */
export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=")
    if (key === name) return rest.join("=")
  }
  return undefined
}
