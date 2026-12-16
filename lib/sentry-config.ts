// Cấu hình Sentry dạng hàm thuần (#132, D21): đọc biến môi trường → tuỳ chọn init, hoặc `null` = tắt.
// Không có DSN thì trả `null`: không init, không tải SDK phía client, không gửi gì.
// Biến môi trường: xem .env.example.

import type { ExhaustiveDataCollection } from "@sentry/nextjs"

/** Header request duy nhất được gửi lên Sentry (so sánh không phân biệt hoa thường). Không cookie, auth hay IP. */
export const SAFE_HEADER_NAMES = ["accept", "accept-language", "content-type", "content-length", "user-agent", "referer"]

/**
 * SDK Sentry v11 mặc định thu thập cookie, header, query, body request/response, biến cục bộ…
 * Tắt hết, chỉ giữ vài header kỹ thuật. `satisfies Exhaustive…` buộc khai báo mọi mục, kể cả mục SDK
 * thêm sau này (nâng phiên bản mà quên khai là typecheck đỏ). Lớp lọc thứ hai: lib/sentry-scrub.ts.
 */
export const SENTRY_DATA_COLLECTION = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: { allow: SAFE_HEADER_NAMES }, response: false },
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
  frameContextLines: 5,
} satisfies ExhaustiveDataCollection

export type SentryOptions = {
  dsn: string
  /** "production" | "staging" | "development"… — để lọc lỗi theo môi trường trên Sentry. */
  environment: string
  /** Commit đã build ra bản này; `undefined` khi lúc build không có NEXT_PUBLIC_SENTRY_RELEASE. */
  release?: string
}

/** Giá trị rỗng / chỉ khoảng trắng coi như không đặt (.env.example để trống). */
function value(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim()
  return trimmed ? trimmed : undefined
}

type ServerEnv = {
  SENTRY_DSN?: string
  NEXT_PUBLIC_SENTRY_DSN?: string
  SENTRY_ENVIRONMENT?: string
  SENTRY_RELEASE?: string
  NEXT_PUBLIC_SENTRY_RELEASE?: string
  NODE_ENV?: string
}

/**
 * Server đọc biến lúc chạy: SENTRY_DSN (hoặc dùng chung NEXT_PUBLIC_SENTRY_DSN),
 * SENTRY_ENVIRONMENT (mặc định theo NODE_ENV), SENTRY_RELEASE (mặc định NEXT_PUBLIC_SENTRY_RELEASE lúc build).
 */
export function sentryServerOptions(env: ServerEnv): SentryOptions | null {
  const dsn = value(env.SENTRY_DSN) ?? value(env.NEXT_PUBLIC_SENTRY_DSN)
  if (!dsn) return null
  return {
    dsn,
    environment: value(env.SENTRY_ENVIRONMENT) ?? (env.NODE_ENV === "production" ? "production" : "development"),
    release: value(env.SENTRY_RELEASE) ?? value(env.NEXT_PUBLIC_SENTRY_RELEASE),
  }
}

/**
 * Client chỉ thấy biến NEXT_PUBLIC_* — được Next gắn cứng lúc build. Một image chạy cho cả staging lẫn
 * production nên môi trường suy ra từ hostname lúc chạy, không đọc từ biến build.
 */
export function sentryClientOptions(
  env: { dsn?: string; release?: string },
  hostname: string,
): SentryOptions | null {
  const dsn = value(env.dsn)
  if (!dsn) return null
  return { dsn, environment: environmentForHost(hostname), release: value(env.release) }
}

/** localhost / 127.0.0.1 / *.localhost → development; staging.<domain> → staging; còn lại → production. */
export function environmentForHost(hostname: string): string {
  const host = hostname.toLowerCase()
  if (host === "localhost" || host === "[::1]" || host.startsWith("127.") || host.endsWith(".localhost")) {
    return "development"
  }
  if (host.split(".")[0] === "staging") return "staging"
  return "production"
}
