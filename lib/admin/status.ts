import type { ContentStatus } from "@/lib/admin-kit/publishing/status"

// Trạng thái nội dung trong Trang quản trị (docs/admin-ui.md §2): nhãn badge và tab lọc của màn danh sách.

/** Trạng thái chung (lib/admin-kit) + trạng thái riêng của VTN: Ngừng tuyển (Khoá học), Gỡ xuống (bài, nhật ký). */
export type AdminStatus = ContentStatus | "stopped" | "unpublished"

export const STATUS_LABELS: Record<AdminStatus, { full: string; short: string }> = {
  published: { full: "Đã xuất bản", short: "Đã xuất bản" },
  draft: { full: "Nháp", short: "Nháp" },
  changed: { full: "Có thay đổi chưa xuất bản", short: "Có thay đổi" },
  stopped: { full: "Ngừng tuyển", short: "Ngừng tuyển" },
  unpublished: { full: "Gỡ xuống", short: "Gỡ xuống" },
}

/** Tab lọc theo trạng thái (`?trang-thai=`). "Có thay đổi" đứng thứ hai: việc đang dở. */
export const STATUS_FILTERS = [
  { slug: "tat-ca", label: "Tất cả", status: null },
  { slug: "co-thay-doi", label: "Có thay đổi", status: "changed" },
  { slug: "nhap", label: "Nháp", status: "draft" },
  { slug: "da-xuat-ban", label: "Đã xuất bản", status: "published" },
] as const satisfies readonly { slug: string; label: string; status: AdminStatus | null }[]

export type StatusFilter = { slug: string; label: string; status: AdminStatus | null }

/** Khoá học thêm tab Ngừng tuyển (docs/admin-ui.md §3). */
export const COURSE_STATUS_FILTERS: readonly StatusFilter[] = [...STATUS_FILTERS, { slug: "ngung-tuyen", label: "Ngừng tuyển", status: "stopped" }]

/** Bài viết thêm tab Gỡ xuống (#166). */
export const BLOG_POST_STATUS_FILTERS: readonly StatusFilter[] = [...STATUS_FILTERS, { slug: "go-xuong", label: "Gỡ xuống", status: "unpublished" }]

/** Nhật ký lớp học cũng Gỡ xuống được (#197): cùng các tab với Bài viết. */
export const JOURNAL_STATUS_FILTERS = BLOG_POST_STATUS_FILTERS

export function statusFilter(slug: unknown, filters: readonly StatusFilter[] = STATUS_FILTERS): StatusFilter {
  return filters.find((f) => f.slug === slug) ?? filters[0]
}

/** So tên không phân biệt hoa thường và dấu ("van thu" khớp "Văn thư"). */
export function matchesQuery(text: string, query: string): boolean {
  const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase()
  const q = fold(query.trim())
  return !q || fold(text).includes(q)
}

/** Đếm theo tab (đã áp ô tìm) và lọc theo tab đang mở + ô tìm, cho màn danh sách. */
export function filterList<Row extends { status: AdminStatus }>(
  rows: readonly Row[],
  {
    filter,
    query,
    name,
    filters = STATUS_FILTERS,
  }: { filter: StatusFilter; query: string; name: (row: Row) => string; filters?: readonly StatusFilter[] },
): { rows: Row[]; counts: Record<string, number> } {
  const found = rows.filter((row) => matchesQuery(name(row), query))
  const counts = Object.fromEntries(
    filters.map((f) => [f.slug, f.status ? found.filter((row) => row.status === f.status).length : found.length]),
  )
  return { rows: filter.status ? found.filter((row) => row.status === filter.status) : found, counts }
}
