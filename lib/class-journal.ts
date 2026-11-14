import type { ClassJournalEntry } from "@/lib/types"

// Quy tắc Lớp học thực tế (CONTEXT.md → Nhật ký lớp học). Hàm thuần.

const byNewest = (a: ClassJournalEntry, b: ClassJournalEntry) => b.date.localeCompare(a.date)

/** Bảng tin: mới nhất trước; có `courseSlug` thì chỉ bài của khoá đó. */
export function journalFeed(entries: ClassJournalEntry[], courseSlug?: string): ClassJournalEntry[] {
  return entries.filter((item) => !courseSlug || item.courseSlug === courseSlug).sort(byNewest)
}

/** Nút lọc theo khoá: mỗi khoá có nhật ký một nút, kèm số bài. */
export function journalCourseFilters(entries: ClassJournalEntry[]): { courseSlug: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const item of journalFeed(entries)) counts.set(item.courseSlug, (counts.get(item.courseSlug) ?? 0) + 1)
  return [...counts].map(([courseSlug, count]) => ({ courseSlug, count }))
}
