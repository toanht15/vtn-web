import { type MediaPreset, mediaPreset } from "./media-presets"
import { ADMIN_SECTIONS } from "./paths"

// Bộ lọc của màn Thư viện ảnh, nằm trên query string (`?loc=&q=&co=&trang=`) nên mở lại hay phân trang đều giữ nguyên.
// Hàm thuần: thanh lọc (client) và trang (server) dùng chung.

/** Tab lọc. "Thiếu mô tả" = chưa có alt mặc định; "Chưa dùng" = không mục nào trên site dùng (nháp không tính). */
export const MEDIA_FILTERS = [
  { slug: "tat-ca", label: "Tất cả" },
  { slug: "thieu-mo-ta", label: "Thiếu mô tả" },
  { slug: "chua-dung", label: "Chưa dùng" },
] as const

export type MediaFilterSlug = (typeof MEDIA_FILTERS)[number]["slug"]

export type MediaFilters = { filter: MediaFilterSlug; query: string; preset: MediaPreset | null }

type Params = Record<string, string | string[] | undefined>

/** Đọc bộ lọc + trang từ query string; giá trị lạ bị bỏ qua. */
export function parseMediaParams(params: Params): { filters: MediaFilters; page: number } {
  const read = (key: string) => (typeof params[key] === "string" ? params[key].trim() : "")
  const page = Number.parseInt(read("trang"), 10)
  return {
    filters: {
      filter: MEDIA_FILTERS.find((f) => f.slug === read("loc"))?.slug ?? "tat-ca",
      query: read("q"),
      preset: mediaPreset(read("co")),
    },
    page: page > 0 ? page : 1,
  }
}

/** Link tới Thư viện ảnh với bộ lọc + trang (bỏ giá trị mặc định). */
export function mediaListHref({ filter, query, preset }: MediaFilters, page = 1): string {
  const params = new URLSearchParams()
  if (filter !== "tat-ca") params.set("loc", filter)
  if (query) params.set("q", query)
  if (preset) params.set("co", preset.slug)
  if (page > 1) params.set("trang", String(page))
  const qs = params.toString()
  return qs ? `${ADMIN_SECTIONS.media}?${qs}` : ADMIN_SECTIONS.media
}
