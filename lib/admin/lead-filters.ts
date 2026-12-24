import { type LeadStatus, leadStatusBySlug, leadStatusSlug } from "@/lib/lead-status"

// Bộ lọc của màn Lead (#171) dưới dạng query string — dùng chung cho danh sách, link phân trang và Xuất CSV,
// để file CSV luôn đúng những gì đang lọc trên màn. Hàm thuần, import được ở cả server lẫn client.

export type LeadFilters = {
  /** `null` = tab Tất cả (hoặc tab Hẹn gọi lại). */
  status: LeadStatus | null
  /** Tab Hẹn gọi lại: mọi Lead đang có lịch hẹn, bất kể trạng thái. Không đi cùng `status`. */
  callback: boolean
  /** Khoá quan tâm, đúng nguyên văn trong `leads.course`. */
  course: string | null
  /** Nguồn, đúng nguyên văn trong `leads.source`. */
  source: string | null
  /** Ngày nhận từ / đến (YYYY-MM-DD, giờ Việt Nam, tính cả hai đầu). */
  from: string | null
  to: string | null
  /** Tìm theo họ tên (không phân biệt dấu, hoa thường) hoặc SĐT (một phần dãy số). */
  q: string
}

export const EMPTY_LEAD_FILTERS: LeadFilters = { status: null, callback: false, course: null, source: null, from: null, to: null, q: "" }

/** Tên tham số trên URL (tiếng Việt không dấu, như `?trang-thai=` của các màn khác). */
export const LEAD_PARAMS = {
  status: "trang-thai",
  course: "khoa",
  source: "nguon",
  from: "tu",
  to: "den",
  q: "q",
  page: "trang",
} as const

/** Giá trị của `?trang-thai=` cho tab Hẹn gọi lại; không trùng slug của trạng thái nào. */
const CALLBACK_TAB = "hen-goi-lai"

export const LEAD_PAGE_SIZE = 50

const MAX_TEXT = 200
const DATE = /^\d{4}-\d{2}-\d{2}$/

type Params = Record<string, string | string[] | undefined> | URLSearchParams

function read(params: Params, key: string): string {
  const value = params instanceof URLSearchParams ? params.get(key) : params[key]
  const first = Array.isArray(value) ? value[0] : value
  return (first ?? "").trim().slice(0, MAX_TEXT)
}

function validDate(value: string): string | null {
  if (!DATE.test(value)) return null
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : null
}

/** Đọc bộ lọc từ query string; giá trị lạ bị bỏ qua (không lỗi). */
export function parseLeadFilters(params: Params): LeadFilters {
  let from = validDate(read(params, LEAD_PARAMS.from))
  let to = validDate(read(params, LEAD_PARAMS.to))
  if (from && to && from > to) [from, to] = [to, from]
  return {
    status: leadStatusBySlug(read(params, LEAD_PARAMS.status)),
    callback: read(params, LEAD_PARAMS.status) === CALLBACK_TAB,
    course: read(params, LEAD_PARAMS.course) || null,
    source: read(params, LEAD_PARAMS.source) || null,
    from,
    to,
    q: read(params, LEAD_PARAMS.q),
  }
}

/** Trang hiện tại (từ 1); giá trị lạ → 1. */
export function parseLeadPage(params: Params): number {
  const page = Number.parseInt(read(params, LEAD_PARAMS.page), 10)
  return Number.isFinite(page) && page > 0 ? page : 1
}

/** Giá trị `?trang-thai=` của tab đang mở; tab Tất cả → `null`. */
export function leadTabSlug(filters: LeadFilters): string | null {
  if (filters.callback) return CALLBACK_TAB
  return filters.status && leadStatusSlug(filters.status)
}

/** Query string cho bộ lọc (bỏ ô trống), kèm số trang nếu > 1. */
export function leadFiltersToParams(filters: LeadFilters, page = 1): URLSearchParams {
  const params = new URLSearchParams()
  const tab = leadTabSlug(filters)
  if (tab) params.set(LEAD_PARAMS.status, tab)
  if (filters.course) params.set(LEAD_PARAMS.course, filters.course)
  if (filters.source) params.set(LEAD_PARAMS.source, filters.source)
  if (filters.from) params.set(LEAD_PARAMS.from, filters.from)
  if (filters.to) params.set(LEAD_PARAMS.to, filters.to)
  if (filters.q) params.set(LEAD_PARAMS.q, filters.q)
  if (page > 1) params.set(LEAD_PARAMS.page, String(page))
  return params
}

export function leadListHref(basePath: string, filters: LeadFilters, page = 1): string {
  const qs = leadFiltersToParams(filters, page).toString()
  return qs ? `${basePath}?${qs}` : basePath
}

/** Có bộ lọc nào ngoài tab trạng thái không (để hiện "Xoá bộ lọc" và câu giải thích khi rỗng). */
export function hasExtraFilters(filters: LeadFilters): boolean {
  return Boolean(filters.course || filters.source || filters.from || filters.to || filters.q)
}

/** Đang dùng bộ lọc nằm trong "Thêm bộ lọc" (nguồn, khoảng ngày) → phần đó phải mở sẵn, không lọc ngầm. */
export function hasFoldedFilters(filters: LeadFilters): boolean {
  return Boolean(filters.source || filters.from || filters.to)
}

/** Ô tìm là SĐT khi chỉ có chữ số (cho phép khoảng trắng, chấm, gạch, +84 đầu): trả dãy số để so một phần. */
export function phoneQuery(q: string): string | null {
  const compact = q.replace(/[\s.\-()]/g, "")
  if (!/^\+?\d{3,}$/.test(compact)) return null
  return compact.startsWith("+84") ? `0${compact.slice(3)}` : compact.replace(/^\+/, "")
}
