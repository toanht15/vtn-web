import type { Category, Course, University } from "@/lib/types"

// Tìm kiếm khoá học (Course Search) — xem CONTEXT.md.
// Hàm thuần, không phụ thuộc React/DOM (PRD #62).
// Khớp không phân biệt dấu và hoa/thường trên title, summary, nhãn Category
// và tên University (shortName + fullName). Mỗi kết quả mang University đã giải
// để dropdown hiển thị "tên khoá + tên trường".

/** Dropdown chỉ bật từ 2 ký tự trở lên (HOME-02 / COURSE-02). */
export const MIN_QUERY_LENGTH = 2

/** Dropdown hiển thị tối đa 8 kết quả (HOME-02 / COURSE-02). */
export const MAX_RESULTS = 8

export type CourseSearchResult = {
  course: Course
  university: University | undefined
}

export type CourseSearchOptions = {
  courses: Course[]
  categories: Category[]
  universities: University[]
}

/** Chuẩn hóa chuỗi tiếng Việt: bỏ dấu → đ/Đ thành d → lowercase → trim. */
export function normalizeVietnamese(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
}

export type CourseSelection = {
  categoryId: string
  universityId: string
  cohortCode: string
}

/**
 * Suy ra lựa chọn để pre-select một khoá trên /khoa-hoc từ deep-link
 * `?course=<slug>` (xem ADR-0002). cohortCode = đợt đầu của khoá.
 * Trả về null nếu slug rỗng hoặc không khớp khoá nào (giữ lựa chọn mặc định).
 */
export function resolveCourseSelection(slug: string, courses: Course[]): CourseSelection | null {
  if (!slug) return null
  const course = courses.find((item) => item.slug === slug)
  if (!course) return null
  return {
    categoryId: course.categoryId,
    universityId: course.universityId,
    cohortCode: course.cohorts[0]?.code ?? "",
  }
}

export function searchCourses(
  query: string,
  { courses, categories, universities }: CourseSearchOptions,
): CourseSearchResult[] {
  const needle = normalizeVietnamese(query)
  if (needle.length < MIN_QUERY_LENGTH) return []

  const matches = courses.flatMap((course, order) => {
    const category = categories.find((item) => item.id === course.categoryId)
    const university = universities.find((item) => item.id === course.universityId)
    const titleAt = normalizeVietnamese(course.title).indexOf(needle)
    const haystack = normalizeVietnamese(
      [
        course.title,
        course.summary,
        category?.label ?? "",
        university?.shortName ?? "",
        university?.fullName ?? "",
      ].join(" "),
    )
    if (!haystack.includes(needle)) return []
    // Khớp ở title xếp trước; cùng nhóm thì khớp càng sớm trong title càng ưu tiên,
    // cuối cùng mới đến thứ tự dữ liệu gốc.
    return [{ course, university, titleAt, order }]
  })

  return matches
    .sort((a, b) => {
      const aTitle = a.titleAt >= 0
      const bTitle = b.titleAt >= 0
      if (aTitle !== bTitle) return aTitle ? -1 : 1
      if (aTitle && a.titleAt !== b.titleAt) return a.titleAt - b.titleAt
      return a.order - b.order
    })
    .slice(0, MAX_RESULTS)
    .map(({ course, university }) => ({ course, university }))
}

/**
 * Submit search (Enter hoặc bấm icon kính lúp) → slug của khoá khớp nhất.
 * Trả null khi không khớp khoá nào; caller mở Trợ lý tư vấn AI với đúng chuỗi
 * đã gõ (xem CONTEXT.md → Tìm kiếm khoá học). Không có trang danh sách kết quả
 * riêng vì Course không có route detail (ADR-0001/0002).
 */
export function resolveSubmitTarget(query: string, options: CourseSearchOptions): string | null {
  return searchCourses(query, options)[0]?.course.slug ?? null
}
