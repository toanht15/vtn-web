// Sentry phía trình duyệt (#132, D21), tải lười: SDK là chunk riêng, chỉ tải khi lúc build có
// NEXT_PUBLIC_SENTRY_DSN. Không có DSN → hai hàm dưới đây là no-op, trang không tải thêm byte nào.

import { sentryClientOptions } from "@/lib/sentry-config"

type SentryModule = typeof import("@/lib/sentry-browser")

let loading: Promise<SentryModule | null> | undefined

function loadSentry(): Promise<SentryModule | null> {
  loading ??= (async () => {
    // Next chỉ gắn cứng biến NEXT_PUBLIC_* khi đọc nguyên dạng process.env.TÊN.
    const options = sentryClientOptions(
      { dsn: process.env.NEXT_PUBLIC_SENTRY_DSN, release: process.env.NEXT_PUBLIC_SENTRY_RELEASE },
      window.location.hostname,
    )
    if (!options) return null
    const Sentry = await import("@/lib/sentry-browser")
    // Chỉ bắt lỗi: không tracing, không session replay, không gửi IP/cookie.
    Sentry.initBrowserSentry(options)
    return Sentry
  })().catch(() => null) // Không tải được SDK (chặn quảng cáo, mất mạng) thì thôi, không làm hỏng trang.
  return loading
}

/**
 * Bật bắt lỗi toàn cục (window.onerror, unhandledrejection). Gọi một lần từ instrumentation-client.ts.
 * SDK tải lười nên chỉ gắn handler sau khi chunk về; lỗi xảy ra trong lúc chờ được giữ lại rồi gửi bù.
 */
export function startClientMonitoring(): void {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return // build không có DSN: không gắn gì cả
  const early: unknown[] = []
  const onError = (event: ErrorEvent) => early.push(event.error ?? event.message)
  const onRejection = (event: PromiseRejectionEvent) => early.push(event.reason)
  window.addEventListener("error", onError)
  window.addEventListener("unhandledrejection", onRejection)
  void loadSentry().then((Sentry) => {
    window.removeEventListener("error", onError)
    window.removeEventListener("unhandledrejection", onRejection)
    for (const error of early) Sentry?.captureException(error)
  })
}

/** Gửi lỗi mà error boundary của React đã bắt (không tới được window.onerror). */
export function reportClientError(error: unknown): void {
  void loadSentry().then((Sentry) => Sentry?.captureException(error))
}
