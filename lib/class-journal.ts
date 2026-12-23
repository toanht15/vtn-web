import { cohortLabel } from "@/lib/course-catalog"
import { firstParagraphText } from "@/lib/markdown-text"
import type { ClassJournalEntry, CourseTitles, RecentClass, StudentReview } from "@/lib/types"

// Quy tắc Lớp học thực tế (CONTEXT.md → Nhật ký lớp học). Hàm thuần.

/** Trang riêng của một Nhật ký lớp học trên site (`app/(site)/lop-hoc-thuc-te/[slug]`). */
export const journalPath = (slug: string) => `/lop-hoc-thuc-te/${encodeURIComponent(slug)}`

/** Alt của ảnh thứ `index` (0-based): alt riêng nhập ở Trang quản trị (#197), không có thì "<tiêu đề> — ảnh N". */
export function journalPhotoAlt(entry: Pick<ClassJournalEntry, "title" | "photoAlts">, index: number): string {
  return entry.photoAlts?.[index] || `${entry.title} — ảnh ${index + 1}`
}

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

/** 2 bài liên quan: cùng khoá trước, rồi bài mới nhất. */
export function relatedJournal(entry: ClassJournalEntry, entries: ClassJournalEntry[], limit = 2): ClassJournalEntry[] {
  const others = journalFeed(entries).filter((item) => item.slug !== entry.slug)
  return [
    ...others.filter((item) => item.courseSlug === entry.courseSlug),
    ...others.filter((item) => item.courseSlug !== entry.courseSlug),
  ].slice(0, limit)
}

/** Dữ liệu schema.org Event (JSON-LD) cho trang riêng của một Nhật ký lớp học. */
export function journalEventSchema(entry: ClassJournalEntry, context: { courseTitle: string; siteUrl: string }) {
  const online = /trực tuyến|online/i.test(entry.mode)
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: entry.title,
    description: firstParagraphText(entry.body) || entry.title,
    startDate: entry.date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: online
      ? "https://schema.org/OnlineEventAttendanceMode"
      : "https://schema.org/OfflineEventAttendanceMode",
    location: online
      ? { "@type": "VirtualLocation", url: `${context.siteUrl}/lop-hoc-thuc-te/${entry.slug}` }
      : { "@type": "Place", name: entry.place, address: entry.place },
    image: entry.photos.map((src) => `${context.siteUrl}${src}`),
    organizer: { "@type": "Organization", name: "Việt Tinh Nguyên", url: context.siteUrl },
    about: context.courseTitle,
  }
}

export type PhotoAlbum = { key: string; photos: string[] }

/** Thư viện ảnh: nhóm ảnh của các nhật ký theo khoá (courseSlug) hoặc theo tháng (YYYY-MM). */
export function photoAlbums(entries: ClassJournalEntry[], by: "course" | "month"): PhotoAlbum[] {
  const albums = new Map<string, string[]>()
  for (const entry of journalFeed(entries)) {
    const key = by === "course" ? entry.courseSlug : entry.date.slice(0, 7)
    albums.set(key, [...(albums.get(key) ?? []), ...entry.photos])
  }
  return [...albums].map(([key, photos]) => ({ key, photos }))
}

/** Cảm nhận học viên được phép đăng (đã đồng ý), mới nhất trước. */
export function publishedReviews(reviews: StudentReview[]): StudentReview[] {
  return reviews.filter((item) => item.consent).sort((a, b) => b.date.localeCompare(a.date))
}

/**
 * Tên khoá của một slug, hoặc undefined nếu khoá không có trong danh mục.
 * Chỉ đọc thuộc tính riêng: slug có thể đến từ URL (?khoa=constructor) — không được trả về thuộc tính của Object.prototype.
 */
export function courseTitle(slug: string, courseTitles: CourseTitles): string | undefined {
  return Object.prototype.hasOwnProperty.call(courseTitles, slug) ? courseTitles[slug] : undefined
}

/** Tên khoá của một slug; khoá không còn trong danh mục → giữ slug. */
export function courseTitleOf(slug: string, courseTitles: CourseTitles): string {
  return courseTitle(slug, courseTitles) ?? slug
}

/** "Văn thư – Lưu trữ · Khóa 37" */
export function journalCourseLabel(entry: Pick<ClassJournalEntry, "courseSlug" | "cohortCode">, courseTitles: CourseTitles): string {
  return `${courseTitleOf(entry.courseSlug, courseTitles)} · ${cohortLabel(entry.cohortCode)}`
}

/** HOME-08 · "Lớp học gần đây": các Nhật ký lớp học mới nhất, chỉ giữ trường dải ảnh cần. */
export function recentClasses(entries: ClassJournalEntry[], courseTitles: CourseTitles, limit = 4): RecentClass[] {
  return journalFeed(entries)
    .slice(0, limit)
    .map((entry) => ({
      slug: entry.slug,
      title: entry.title,
      type: entry.type,
      date: entry.date,
      photo: entry.photos[0],
      courseLabel: journalCourseLabel(entry, courseTitles),
    }))
}
