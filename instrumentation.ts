import type { Instrumentation } from "next"

import { SENTRY_DATA_COLLECTION, sentryServerOptions } from "@/lib/sentry-config"

// Theo dõi lỗi server bằng Sentry (#132, D21). Không có DSN → không import SDK, không gửi gì.
// Lọc dữ liệu cá nhân: lib/sentry-scrub.ts. Biến môi trường: .env.example.

// NEXT_PUBLIC_* đọc nguyên dạng để Next gắn giá trị lúc build (vd commit) vào cả bundle server.
const options = sentryServerOptions({
  ...process.env,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_SENTRY_RELEASE: process.env.NEXT_PUBLIC_SENTRY_RELEASE,
})

export async function register(): Promise<void> {
  // Site không có middleware/edge route; chỉ runtime Node cần Sentry.
  if (!options || process.env.NEXT_RUNTIME !== "nodejs") return
  const [Sentry, { scrubEvent }] = await Promise.all([import("@sentry/nextjs"), import("@/lib/sentry-scrub")])
  Sentry.init({
    ...options,
    // Không thu body request (Lead, chat), cookie, IP… ngay từ SDK; scrubEvent vẫn lọc lần nữa.
    dataCollection: SENTRY_DATA_COLLECTION,
    beforeSend: scrubEvent,
  })
}

// Lỗi ném trong Server Component, Route Handler, Server Action — Next gọi hook này.
export const onRequestError: Instrumentation.onRequestError = async (...args) => {
  if (!options || process.env.NEXT_RUNTIME !== "nodejs") return
  const Sentry = await import("@sentry/nextjs")
  Sentry.captureRequestError(...args)
}
