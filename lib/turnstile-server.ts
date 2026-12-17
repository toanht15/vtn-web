import { CLIENT_IP_HEADER } from "@/lib/rate-limit"
import {
  CHAT_PASS_COOKIE,
  chatPassSetCookie,
  createChatPass,
  isValidChatPass,
  readCookie,
  turnstileConfig,
  verifyTurnstile,
  type TurnstileConfig,
} from "@/lib/turnstile"

// Nối Turnstile (lib/turnstile.ts) với env và request cho layout + Route Handler (#131). Chỉ dùng ở server.

let cached: { config: TurnstileConfig | null } | undefined

/** Đọc env một lần mỗi tiến trình (env đọc lúc chạy, không đổi giữa chừng) — lỗi cấu hình chỉ log một lần. */
export function serverTurnstileConfig(): TurnstileConfig | null {
  cached ??= { config: turnstileConfig(process.env, (message) => console.error(message)) }
  return cached.config
}

/** Sitekey cho client (layout → TurnstileProvider), hoặc `null` = tắt widget. */
export function turnstileSiteKey(): string | null {
  return serverTurnstileConfig()?.siteKey ?? null
}

/** Hàm kiểm token của request này, hoặc `undefined` khi Turnstile tắt. Dùng cho /api/lead. */
export function requestTurnstile(request: Request): ((token: unknown) => Promise<boolean>) | undefined {
  const config = serverTurnstileConfig()
  if (!config) return undefined
  return (token) => verifyTurnstile(token, { secret: config.secret, remoteIp: request.headers.get(CLIENT_IP_HEADER) })
}

export type ChatTurnstile = {
  /** Kiểm token — `undefined` khi Turnstile tắt hoặc phiên này đã qua kiểm. */
  verifyHuman?: () => Promise<boolean>
  /** Header Set-Cookie cần gắn vào response khi vừa kiểm qua lần đầu; `undefined` = không gắn. */
  setCookie: () => string | undefined
}

/** Turnstile cho /api/chat: kiểm một lần mỗi phiên, rồi cookie ký HMAC thay cho token. */
export function chatTurnstile(request: Request, token: unknown): ChatTurnstile {
  const config = serverTurnstileConfig()
  if (!config || isValidChatPass(readCookie(request.headers.get("cookie"), CHAT_PASS_COOKIE), config.secret)) {
    return { setCookie: () => undefined }
  }
  let passed = false
  const secure = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https"
  return {
    verifyHuman: async () => {
      passed = await verifyTurnstile(token, { secret: config.secret, remoteIp: request.headers.get(CLIENT_IP_HEADER) })
      return passed
    },
    setCookie: () => (passed ? chatPassSetCookie(createChatPass(config.secret), secure) : undefined),
  }
}
