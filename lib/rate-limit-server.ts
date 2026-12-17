import { getServerDb } from "@/lib/db/server"
import { hitRateLimit } from "@/lib/db/rate-limit"
import { CLIENT_IP_HEADER, createRateLimiter, rateLimitRuleFromEnv, type RateLimitRule, type RateLimitScope } from "@/lib/rate-limit"

// Nối rate-limit (lib/rate-limit.ts) với Postgres và env cho Route Handler (#130). Chỉ dùng ở server.

/**
 * Hàm kiểm tra lượt của request này (`true` = cho qua), hoặc `undefined` khi rate-limit tắt: scope đặt
 * `*_RATE_LIMIT_MAX=0`, hoặc không có `DATABASE_URL` (dev không chạy Postgres, E2E). Staging/production
 * luôn có DATABASE_URL do compose.yaml ghép.
 */
const rules = new Map<RateLimitScope, RateLimitRule | null>()

/** Đọc env một lần mỗi tiến trình (env đọc lúc chạy, không đổi giữa chừng) — cảnh báo env sai chỉ in một lần. */
function ruleFor(scope: RateLimitScope): RateLimitRule | null {
  if (!rules.has(scope)) rules.set(scope, rateLimitRuleFromEnv(scope))
  return rules.get(scope) ?? null
}

export function requestRateLimit(scope: RateLimitScope, request: Request): (() => Promise<boolean>) | undefined {
  return headersRateLimit(scope, request.headers)
}

/** Như `requestRateLimit`, cho Server Action (chỉ có `headers()` của Next, không có `Request`). */
export function headersRateLimit(scope: RateLimitScope, headers: Headers): (() => Promise<boolean>) | undefined {
  const rule = ruleFor(scope)
  const db = getServerDb()
  if (!rule || !db) return undefined
  const allow = createRateLimiter({ scope, rule, store: (hit) => hitRateLimit(db, hit) })
  return () => allow(headers.get(CLIENT_IP_HEADER))
}
