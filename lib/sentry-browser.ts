// SDK Sentry phía trình duyệt, chỉ được tải lười từ lib/sentry-client.ts (#132).
//
// Không dùng `Sentry.init` của @sentry/nextjs: hàm đó luôn kéo theo tracing, web vitals… (~82 KB gzip
// kể cả khi không bật). Site chỉ cần bắt lỗi nên dựng client với đúng các integration bắt lỗi —
// cách "shared environment" trong tài liệu Sentry — chunk còn khoảng một phần ba.
import {
  BrowserClient,
  breadcrumbsIntegration,
  browserApiErrorsIntegration,
  captureException,
  dedupeIntegration,
  defaultStackParser,
  eventFiltersIntegration,
  functionToStringIntegration,
  getCurrentScope,
  globalHandlersIntegration,
  httpContextIntegration,
  linkedErrorsIntegration,
  makeFetchTransport,
} from "@sentry/nextjs"

import { SENTRY_DATA_COLLECTION, type SentryOptions } from "@/lib/sentry-config"
import { scrubEvent } from "@/lib/sentry-scrub"

export { captureException }

export function initBrowserSentry(options: SentryOptions): void {
  const client = new BrowserClient({
    ...options,
    transport: makeFetchTransport,
    stackParser: defaultStackParser,
    integrations: [
      eventFiltersIntegration(),
      functionToStringIntegration(),
      browserApiErrorsIntegration(),
      // Không thêm consoleIntegration: log trên trình duyệt có thể chứa nội dung người dùng gõ.
      breadcrumbsIntegration(), // điều hướng, click, fetch (URL + mã trạng thái, không có body)
      globalHandlersIntegration(), // window.onerror + unhandledrejection
      linkedErrorsIntegration(),
      dedupeIntegration(),
      httpContextIntegration(), // URL trang, user-agent — đã qua scrubEvent
    ],
    dataCollection: SENTRY_DATA_COLLECTION,
    beforeSend: scrubEvent,
  })
  getCurrentScope().setClient(client)
  client.init()
}
