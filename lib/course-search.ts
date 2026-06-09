import type { Course } from "@/lib/types"

// Tìm kiếm khoá học (Course Search) — xem CONTEXT.md.
// Hàm thuần, không phụ thuộc React/DOM. Tracer bullet (PRD #62, issue #63):
// giai đoạn này chỉ khớp theo Course.title, không phân biệt hoa/thường.
// Slice sau (#64) sẽ mở rộng sang summary/Category/University và bỏ dấu.

export type CourseSearchOptions = {
  courses: Course[]
}

export function searchCourses(query: string, { courses }: CourseSearchOptions): Course[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  return courses.filter((course) => course.title.toLowerCase().includes(needle))
}
