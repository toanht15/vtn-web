// Tiện ích cho các carousel/slider của site (Headbanner, HOME-05/06/08/09…).

/** Chỉ số slide sau khi tiến/lùi, có vòng lặp: -1 → slide cuối, count → slide đầu. */
export function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0
  return ((index % count) + count) % count
}
