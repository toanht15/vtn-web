import type { Category, Course, University } from "@/lib/types"

// Tìm kiếm khoá học (Course Search) — xem CONTEXT.md.
// Hàm thuần, không phụ thuộc React/DOM (PRD #62).
// Khớp không phân biệt dấu và hoa/thường trên title, summary, nhãn Category
// và tên University (shortName + fullName). Mỗi kết quả mang University đã giải
// để dropdown hiển thị "tên khoá + tên trường".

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
  if (!needle) return []

  return courses.flatMap((course) => {
    const category = categories.find((item) => item.id === course.categoryId)
    const university = universities.find((item) => item.id === course.universityId)
    const haystack = normalizeVietnamese(
      [
        course.title,
        course.summary,
        category?.label ?? "",
        university?.shortName ?? "",
        university?.fullName ?? "",
      ].join(" "),
    )
    return haystack.includes(needle) ? [{ course, university }] : []
  })
}
