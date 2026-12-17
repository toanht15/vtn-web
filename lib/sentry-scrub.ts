// Lọc dữ liệu cá nhân khỏi sự kiện lỗi TRƯỚC khi gửi lên Sentry (#132, D21).
// Dùng làm `beforeSend` ở cả server lẫn client. Hàm thuần, không import Sentry để test được.
// Phía client, module này chỉ tải cùng SDK (khi có DSN) — đừng import nó từ code chạy sẵn trên trang.
//
// Lead (họ tên, SĐT, email) và nội dung chat là dữ liệu cá nhân: không được rời hệ thống qua Sentry.
// Quy tắc:
// - Bỏ hẳn: `user`, body request (`request.data`), cookie, biến môi trường của request.
// - Header request: chỉ giữ vài header kỹ thuật vô hại (allowlist).
// - Object có dáng Lead (có khoá `phone`/`email`) hoặc tin nhắn chat (`role` + `text`/`content`)
//   bị thay cả object; khoá nhạy cảm (`messages`, `body`, `cookie`, `authorization`…) bị thay giá trị.
// - Mọi chuỗi còn lại (message, exception, breadcrumb, URL…): che email và số điện thoại.
// - Stack trace giữ nguyên tên file/dòng, chỉ lọc biến cục bộ (`vars`) nếu có.

export const FILTERED = "[Filtered]"

import { SAFE_HEADER_NAMES } from "@/lib/sentry-config"

const SAFE_HEADERS = new Set(SAFE_HEADER_NAMES)

/** Khoá mà giá trị luôn bị thay, ở bất kỳ độ sâu nào. */
const SENSITIVE_KEY =
  /^(phone|phone_?number|so_?dien_?thoai|sdt|e_?mail|name|full_?name|ho_?ten|note|ghi_?chu|messages?|text|content|body|data|cookies?|set-cookie|authorization|password|secret|token|api_?key|ip_?address)$/i

/** Khoá có mặt thì cả object được coi là Lead / tin nhắn chat → thay toàn bộ. */
function isPersonalRecord(value: Record<string, unknown>): boolean {
  if ("phone" in value || "email" in value) return true // Lead (lib/lead.ts)
  return "role" in value && ("text" in value || "content" in value) // tin nhắn chat (lib/chat-service.ts)
}

const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu
// SĐT Việt Nam: 0xxxxxxxxx hoặc +84/84 xxxxxxxxx, cho phép khoảng trắng / dấu chấm / gạch giữa các số.
const PHONE = /(?<![\p{L}\p{N}])(?:\+?84|0)[ .-]?[1-9](?:[ .-]?\d){7,9}(?!\d)/gu
// Form Lead nhận SĐT là 9–11 chữ số bất kỳ (lib/lead.ts), kể cả không có số 0 đầu: che mọi dãy 9–11 số liền.
// Chấp nhận che nhầm mã số dài; không đụng số dòng:cột (sau ":") hay số thập phân (sau ".").
const BARE_DIGITS = /(?<![\p{L}\p{N}.:])\d{9,11}(?!\d)/gu

/**
 * Tham số ô tìm trên URL: màn Lead của Trang quản trị (#171) tìm theo họ tên / SĐT bằng `?q=`, nên giá trị của
 * `q` luôn bị thay (họ tên không che được bằng mẫu như SĐT hay email).
 */
const SEARCH_PARAM = /((?:^|[?&])q=)[^&#\s]*/g

/** Che email, số điện thoại và giá trị ô tìm `q=` trong một chuỗi. */
export function scrubString(text: string): string {
  return text.replace(SEARCH_PARAM, `$1${FILTERED}`).replace(EMAIL, "[email]").replace(PHONE, "[phone]").replace(BARE_DIGITS, "[phone]")
}

/** `request.query_string` của Sentry: chuỗi, mảng cặp [khoá, giá trị] hoặc object. */
function scrubQuery(query: unknown): unknown {
  if (Array.isArray(query))
    return query.map((pair) => (Array.isArray(pair) && pair[0] === "q" ? [pair[0], FILTERED] : scrubValue(pair)))
  if (query && typeof query === "object" && "q" in query) return scrubValue({ ...query, q: FILTERED })
  return scrubValue(query)
}

const MAX_DEPTH = 8

/**
 * Lọc một giá trị bất kỳ (extra, contexts, breadcrumb data…).
 * `redactKeys = false` cho các vùng do SDK điền (contexts) — ở đó `name` là tên trình duyệt/hệ điều hành.
 */
export function scrubValue(value: unknown, redactKeys = true, depth = 0): unknown {
  if (typeof value === "string") return scrubString(value)
  if (value === null || typeof value !== "object") return value
  if (depth >= MAX_DEPTH) return FILTERED
  if (Array.isArray(value)) return value.map((item) => scrubValue(item, redactKeys, depth + 1))

  const record = value as Record<string, unknown>
  if (isPersonalRecord(record)) return FILTERED
  const result: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(record)) {
    result[key] = redactKeys && SENSITIVE_KEY.test(key) ? FILTERED : scrubValue(item, redactKeys, depth + 1)
  }
  return result
}

/** Phần của sự kiện Sentry mà hàm lọc chạm tới — các trường khác giữ nguyên. */
type ScrubbableEvent = {
  message?: string
  logentry?: { message?: string; params?: unknown[] }
  user?: unknown
  request?: {
    url?: string
    query_string?: unknown
    headers?: Record<string, string>
    data?: unknown
    cookies?: unknown
    env?: unknown
  }
  exception?: {
    values?: Array<{
      value?: string
      stacktrace?: { frames?: Array<{ vars?: Record<string, unknown> }> }
    }>
  }
  breadcrumbs?: Array<{ message?: string; data?: Record<string, unknown> }>
  extra?: Record<string, unknown>
  contexts?: Record<string, unknown>
  tags?: Record<string, unknown>
}

/** `beforeSend` của Sentry: trả về bản sự kiện đã lọc (không sửa object gốc ở cấp trên cùng). */
export function scrubEvent<T extends ScrubbableEvent>(event: T): T {
  const scrubbed: T = { ...event }
  delete scrubbed.user

  if (event.message) scrubbed.message = scrubString(event.message)
  if (event.logentry) {
    scrubbed.logentry = {
      ...event.logentry,
      message: event.logentry.message === undefined ? undefined : scrubString(event.logentry.message),
      params: event.logentry.params && (scrubValue(event.logentry.params) as unknown[]),
    }
  }

  if (event.request) {
    const { url, query_string, headers } = event.request
    scrubbed.request = {
      ...event.request,
      url: url === undefined ? undefined : scrubString(url),
      query_string: query_string === undefined ? undefined : scrubQuery(query_string),
      headers: headers && safeHeaders(headers),
    }
    delete scrubbed.request.data
    delete scrubbed.request.cookies
    delete scrubbed.request.env
  }

  if (event.exception?.values) {
    scrubbed.exception = {
      ...event.exception,
      values: event.exception.values.map((exception) => ({
        ...exception,
        value: exception.value === undefined ? undefined : scrubString(exception.value),
        stacktrace: exception.stacktrace && {
          ...exception.stacktrace,
          frames: exception.stacktrace.frames?.map((frame) =>
            frame.vars ? { ...frame, vars: scrubValue(frame.vars) as Record<string, unknown> } : frame,
          ),
        },
      })),
    }
  }

  if (event.breadcrumbs) {
    scrubbed.breadcrumbs = event.breadcrumbs.map((crumb) => ({
      ...crumb,
      message: crumb.message === undefined ? undefined : scrubString(crumb.message),
      data: crumb.data && (scrubValue(crumb.data) as Record<string, unknown>),
    }))
  }

  if (event.extra) scrubbed.extra = scrubValue(event.extra) as Record<string, unknown>
  if (event.tags) scrubbed.tags = scrubValue(event.tags) as Record<string, unknown>
  if (event.contexts) scrubbed.contexts = scrubValue(event.contexts, false) as Record<string, unknown>

  return scrubbed
}

function safeHeaders(headers: Record<string, string>): Record<string, string> {
  const kept: Record<string, string> = {}
  for (const [key, value] of Object.entries(headers)) {
    if (SAFE_HEADERS.has(key.toLowerCase())) kept[key] = scrubString(value)
  }
  return kept
}
