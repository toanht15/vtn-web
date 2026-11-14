// Tiện ích cho các carousel/slider của site (Headbanner, HOME-05/06/08/09…).

/** Chỉ số slide sau khi tiến/lùi, có vòng lặp: -1 → slide cuối, count → slide đầu. */
export function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0
  return ((index % count) + count) % count
}

export type PageInfo = { from: number; to: number; total: number; pageCount: number; isLast: boolean }

/** Trang thứ `page` (từ 0) khi mỗi trang có `size` mục — cho nhãn "1–3 / 27 khoá". */
export function pageInfo(page: number, size: number, total: number): PageInfo {
  const pageCount = Math.max(1, Math.ceil(total / size))
  const current = Math.min(Math.max(0, page), pageCount - 1)
  const from = total === 0 ? 0 : current * size + 1
  const to = Math.min(total, (current + 1) * size)
  return { from, to, total, pageCount, isLast: current === pageCount - 1 }
}
