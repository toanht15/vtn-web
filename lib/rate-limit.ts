import { createHash } from "node:crypto"
import { isIP } from "node:net"

// Rate-limit theo IP cho /api/chat, /api/lead (#130, plan §8.3, D10) và đăng nhập Trang quản trị (#155).
// Hàm thuần: nơi lưu bộ đếm được tiêm vào (`hit`) — production dùng bảng Postgres `rate_limits`
// (lib/db/rate-limit.ts), test dùng bộ đếm trong bộ nhớ.
//
// Cửa sổ cố định: đếm số lượt trong khung [đầu cửa sổ, đầu cửa sổ + windowMs). Đơn giản, một câu upsert
// mỗi lượt; đổi lại khách có thể dồn tối đa 2×max lượt quanh ranh giới hai cửa sổ — đủ để chặn đốt quota
// Gemini và spam Lead, không cần chính xác tới từng giây.

export type RateLimitScope = "chat" | "lead" | "sign-in" | "password-reset"

export type RateLimitRule = { max: number; windowMs: number }

/**
 * Mức mặc định theo issue #130: chat 20 tin / 10 phút / IP, Lead 5 lần / giờ / IP. Đăng nhập Trang quản trị
 * (#155): 10 lần thử / 15 phút / IP — đủ cho người gõ nhầm vài lần, chặn dò mật khẩu. Quên mật khẩu (#160):
 * 5 lần / giờ / IP — chặn dùng form để dội email vào hộp thư người khác.
 */
export const DEFAULT_RATE_LIMITS: Record<RateLimitScope, RateLimitRule> = {
  chat: { max: 20, windowMs: 10 * 60_000 },
  lead: { max: 5, windowMs: 60 * 60_000 },
  "sign-in": { max: 10, windowMs: 15 * 60_000 },
  "password-reset": { max: 5, windowMs: 60 * 60_000 },
}

type Env = Record<string, string | undefined>

const ENV_PREFIX: Record<RateLimitScope, string> = {
  chat: "CHAT",
  lead: "LEAD",
  "sign-in": "SIGN_IN",
  "password-reset": "PASSWORD_RESET",
}

function readCount(env: Env, name: string, fallback: number, min: number): number {
  const raw = env[name]?.trim()
  if (!raw) return fallback
  const value = Number(raw)
  if (Number.isInteger(value) && value >= min) return value
  console.warn(`[rate-limit] ${name}="${raw}" không hợp lệ (cần số nguyên ≥ ${min}) — dùng mặc định ${fallback}`)
  return fallback
}

/**
 * Ngưỡng của một scope từ env (`CHAT_RATE_LIMIT_MAX`, `CHAT_RATE_LIMIT_WINDOW_SECONDS`, tương tự `LEAD_*`, `SIGN_IN_*`).
 * Không đặt hoặc sai dạng → mặc định. `*_MAX=0` → `null`: tắt rate-limit cho scope đó.
 */
export function rateLimitRuleFromEnv(scope: RateLimitScope, env: Env = process.env): RateLimitRule | null {
  const prefix = ENV_PREFIX[scope]
  const fallback = DEFAULT_RATE_LIMITS[scope]
  const max = readCount(env, `${prefix}_RATE_LIMIT_MAX`, fallback.max, 0)
  if (max === 0) return null
  const windowSeconds = readCount(env, `${prefix}_RATE_LIMIT_WINDOW_SECONDS`, fallback.windowMs / 1000, 1)
  return { max, windowMs: windowSeconds * 1000 }
}

/** Đầu cửa sổ cố định chứa thời điểm `nowMs` (tính từ epoch, nên mọi tiến trình cùng thấy một ranh giới). */
export function windowStart(nowMs: number, windowMs: number): number {
  return Math.floor(nowMs / windowMs) * windowMs
}

/**
 * Header chứa IP khách. Caddy (Caddyfile) LUÔN ghi đè header này bằng `{client_ip}`: IP trong
 * `CF-Connecting-IP` khi request đến từ dải IP của Cloudflare, còn lại là IP kết nối trực tiếp — nên khách
 * không giả được IP bằng cách tự gửi header. App không đọc thẳng `CF-Connecting-IP` hay `X-Forwarded-For`.
 */
export const CLIENT_IP_HEADER = "x-real-ip"

/** 8 nhóm hex của một IPv6 hợp lệ (đã qua `isIP`), mở rộng `::` và đuôi IPv4 nhúng. */
function ipv6Groups(ip: string): string[] {
  let address = ip.toLowerCase()
  const v4 = address.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/)
  if (v4) {
    const [a, b, c, d] = v4.slice(1).map(Number)
    address = `${address.slice(0, v4.index)}${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`
  }
  const [head, tail] = address.split("::")
  const left = head ? head.split(":") : []
  const right = tail === undefined ? [] : tail ? tail.split(":") : []
  const missing = tail === undefined ? 0 : 8 - left.length - right.length
  return [...left, ...Array<string>(missing).fill("0"), ...right].map((group) => group.replace(/^0+(?=.)/, ""))
}

/**
 * Khoá đếm của một khách: IPv4 giữ nguyên; IPv4 nhúng trong IPv6 (`::ffff:1.2.3.4`) quy về IPv4; IPv6 gộp
 * theo prefix /64 — một thuê bao thường được cấp cả /64 nên đổi địa chỉ trong đó không lách được giới hạn.
 * Không phải IP hợp lệ → `null`.
 */
export function clientKey(ip: string | null | undefined): string | null {
  const value = ip?.trim()
  if (!value) return null
  const version = isIP(value)
  if (version === 4) return value
  if (version !== 6) return null
  const groups = ipv6Groups(value)
  if (groups.slice(0, 6).join(":") === "0:0:0:0:0:ffff") {
    const [high, low] = groups.slice(6).map((group) => parseInt(group, 16))
    return [high >> 8, high & 255, low >> 8, low & 255].join(".")
  }
  return `${groups.slice(0, 4).join(":")}::/64`
}

/** Bảng chỉ lưu mã băm của khoá, không lưu IP thô. */
export function hashClientKey(key: string): string {
  return createHash("sha256").update(key).digest("hex").slice(0, 32)
}

export type RateLimitHit = {
  scope: RateLimitScope
  /** Mã băm của khoá khách. */
  key: string
  windowStart: Date
  /** Hết cửa sổ hiện tại (windowStart + windowMs). */
  expiresAt: Date
  /** Thời điểm của lượt này — nơi lưu xoá mọi dòng có expiresAt ≤ now (bảng không phình). */
  now: Date
}

/** Ghi thêm một lượt và trả về số lượt của khách trong cửa sổ hiện tại (đã tính lượt này). */
export type RateLimitStore = (hit: RateLimitHit) => Promise<number>

export type RateLimiterOptions = {
  scope: RateLimitScope
  rule: RateLimitRule
  store: RateLimitStore
  now?: () => number
}

/**
 * Trả về hàm kiểm tra một lượt của IP: `true` = cho qua, `false` = vượt ngưỡng.
 * Mở khi lỗi (fail-open): không biết IP hoặc nơi lưu lỗi thì cho qua và log — chặn nhầm khách thật
 * (mất Lead) tệ hơn để lọt vài request; Turnstile (#131) và honeypot vẫn còn.
 */
export function createRateLimiter({ scope, rule, store, now = Date.now }: RateLimiterOptions) {
  return async function allow(ip: string | null | undefined): Promise<boolean> {
    const key = clientKey(ip)
    if (!key) {
      console.warn(`[rate-limit] ${scope}: không đọc được IP khách (header ${CLIENT_IP_HEADER}) — bỏ qua giới hạn`)
      return true
    }
    const at = now()
    const start = windowStart(at, rule.windowMs)
    try {
      const hits = await store({
        scope,
        key: hashClientKey(key),
        windowStart: new Date(start),
        expiresAt: new Date(start + rule.windowMs),
        now: new Date(at),
      })
      if (hits > rule.max) {
        console.warn(`[rate-limit] ${scope}: vượt ${rule.max} lượt / ${rule.windowMs / 1000}s`)
        return false
      }
      return true
    } catch (error) {
      console.error(`[rate-limit] ${scope}: lỗi nơi lưu bộ đếm — cho qua`, error)
      return true
    }
  }
}
