import type { Category, Cohort, Course } from "@/lib/types"

// Danh mục khoá học — các quy tắc chọn khoá/đợt (xem CONTEXT.md, ADR-0006).
// Hàm thuần: `today` là ISO YYYY-MM-DD để test được, trang truyền ngày hiện tại.

/** Đợt đang tuyển: đợt có ngày khai giảng gần nhất ở tương lai. */
export function currentCohort(course: Pick<Course, "cohorts">, today: string): Cohort | null {
  if (!today) return null
  const upcoming = course.cohorts
    .filter((item) => item.startDate > today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
  return upcoming[0] ?? null
}

/** Nhãn số đợt: "K39" → "Khóa 39"; mã khác (vd "T18") giữ nguyên sau chữ "Khóa". */
export function cohortLabel(code: string): string {
  const match = /^K(\d+)$/i.exec(code)
  return `Khóa ${match ? match[1] : code}`
}

/** Tên khoá kèm số đợt đang tuyển, vd "Nghiệp vụ Văn thư – Lưu trữ (Khóa 39)". */
export function courseDisplayTitle(course: Pick<Course, "title" | "cohorts">, today: string): string {
  const cohort = currentCohort(course, today)
  return cohort ? `${course.title} (${cohortLabel(cohort.code)})` : course.title
}

/**
 * Hạn đăng ký đồng hồ đếm ngược tới (xem CONTEXT.md → Countdown): hạn của đợt đang tuyển,
 * chỉ khi còn hạn (tính cả ngày hôm nay). Không có → null (không hiện đồng hồ).
 */
export function registrationDeadline(course: Pick<Course, "cohorts">, today: string): string | null {
  const deadline = currentCohort(course, today)?.registrationDeadline
  return deadline && deadline >= today ? deadline : null
}

/** Khoá đại diện của danh mục (xem CONTEXT.md → Khoá đại diện). Chưa đánh dấu → khoá đầu tiên. */
export function featuredCourse<C extends Pick<Course, "categoryId" | "featured">>(categoryId: string, courses: C[]): C | null {
  const inCategory = courses.filter((item) => item.categoryId === categoryId)
  return inCategory.find((item) => item.featured) ?? inCategory[0] ?? null
}

/**
 * Danh mục mở sẵn khi vào trang: danh mục có khoá đại diện sắp hết hạn đăng ký nhất.
 * Không khoá đại diện nào còn hạn → danh mục đầu tiên.
 */
export function defaultCategoryId(
  categories: Category[],
  courses: Pick<Course, "categoryId" | "featured" | "cohorts">[],
  today: string,
): string {
  const withDeadline = categories.flatMap((category) => {
    const course = featuredCourse(category.id, courses)
    const deadline = course ? registrationDeadline(course, today) : null
    return deadline ? [{ id: category.id, deadline }] : []
  })
  withDeadline.sort((a, b) => a.deadline.localeCompare(b.deadline))
  return withDeadline[0]?.id ?? categories[0]?.id ?? ""
}

/** Trang riêng của một Course (ADR-0011): `/khoa-hoc/<slug>`. Mọi link tới khoá đi qua hàm này. */
export function coursePath(slug: string): string {
  return `/khoa-hoc/${encodeURIComponent(slug)}`
}

/**
 * JSON-LD schema.org `Course` cho trang `/khoa-hoc/<slug>` (ADR-0011). Khoá đang tuyển có Đợt đang tuyển
 * thì kèm `hasCourseInstance` (ngày khai giảng dự kiến); khoá Ngừng tuyển thì không có đợt nào.
 */
export function courseSchema(
  course: Pick<Course, "slug" | "title" | "summary" | "image" | "certificate" | "cohorts">,
  context: { siteUrl: string; providerName: string; today: string; stopped?: boolean },
) {
  const url = `${context.siteUrl}${coursePath(course.slug)}`
  const cohort = context.stopped ? null : currentCohort(course, context.today)
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.summary || course.title,
    url,
    ...(course.image ? { image: course.image.startsWith("/") ? `${context.siteUrl}${course.image}` : course.image } : {}),
    provider: { "@type": "Organization", name: context.providerName, url: context.siteUrl },
    ...(course.certificate ? { educationalCredentialAwarded: course.certificate } : {}),
    ...(cohort
      ? { hasCourseInstance: [{ "@type": "CourseInstance", name: cohortLabel(cohort.code), startDate: cohort.startDate, url }] }
      : {}),
  }
}

/** Khoá theo slug — định danh duy nhất của Course (ADR-0006). Không có → null. */
export function courseBySlug(slug: string, courses: Course[]): Course | null {
  if (!slug) return null
  return courses.find((item) => item.slug === slug) ?? null
}

/** Danh mục hiện trên thanh danh mục (bỏ các danh mục `listed: false`). */
export function listedCategories(categories: Category[]): Category[] {
  return categories.filter((item) => item.listed !== false)
}

/** Khoá học liên quan: mọi khoá khác, khoá cùng danh mục xếp trước. */
export function relatedCourses(slug: string, courses: Course[]): Course[] {
  const current = courseBySlug(slug, courses)
  const others = courses.filter((item) => item.slug !== slug)
  if (!current) return others
  return [
    ...others.filter((item) => item.categoryId === current.categoryId),
    ...others.filter((item) => item.categoryId !== current.categoryId),
  ]
}

/** Thời gian còn lại dạng "5 ngày 04:59:55" (dưới 1 ngày: "04:59:55"). */
export function formatCountdown(remainingMs: number): string {
  const total = Math.max(0, Math.floor(remainingMs / 1000))
  const days = Math.floor(total / 86_400)
  const pad = (value: number) => String(value).padStart(2, "0")
  const clock = `${pad(Math.floor((total % 86_400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`
  return days > 0 ? `${days} ngày ${clock}` : clock
}
