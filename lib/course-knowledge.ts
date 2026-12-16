import type { Category, Course, University } from "@/lib/types"

// Tri thức khoá học cho Trợ lý tư vấn AI (xem CONTEXT.md, PRD #75).
// ADR-0004: nguồn dữ liệu nằm sau MỘT boundary. Caller truyền vào danh mục
// khoá học đọc từ Postgres (lib/content.ts → getCourseCatalog, #128); đổi nguồn
// chỉ đổi ở caller, hàm thuần này (shaping logic) giữ nguyên. Không phụ thuộc React/DOM/mạng.

export type CourseKnowledgeOptions = {
  courses: Course[]
  categories: Category[]
  universities: University[]
}

/** shortName có thể chứa "\n" (dùng cho tab UI) — làm phẳng cho văn bản. */
function flatten(value: string): string {
  return value.replace(/\s*\n\s*/g, " ").trim()
}

/**
 * Build digest text đầy đủ cho toàn bộ khoá (PRD #75, #76 tối thiểu → #77 chi tiết):
 * title, nhãn Category, tên University (resolve từ id), summary, đối tượng học, chứng chỉ,
 * info + syllabus (nguyên văn, không suy diễn) và danh sách Cohort kèm hạn đăng ký từng đợt.
 */
export function getCourseKnowledge({ courses, categories, universities }: CourseKnowledgeOptions): string {
  return courses
    .map((course) => {
      const category = categories.find((item) => item.id === course.categoryId)
      const university = universities.find((item) => item.id === course.universityId)

      const lines = [`Khoá học: ${course.title}`]
      if (category) lines.push(`Danh mục: ${category.label}`)
      if (university) lines.push(`Trường cấp chứng chỉ: ${university.fullName} (${flatten(university.shortName)})`)
      if (course.summary) lines.push(`Tóm tắt: ${course.summary}`)
      if (course.audience) lines.push(`Đối tượng học: ${course.audience}`)
      if (course.certificate) lines.push(`Chứng chỉ: ${course.certificate}`)
      if (course.info) lines.push(`Thông tin khoá học:\n${course.info}`)
      if (course.syllabus) lines.push(`Chương trình giảng dạy:\n${course.syllabus}`)
      if (course.cohorts.length > 0) {
        const cohortLines = course.cohorts.map(
          (cohort) =>
            `- ${cohort.code}: khai giảng ${cohort.startDate}` +
            (cohort.registrationDeadline ? `, hạn đăng ký ${cohort.registrationDeadline}` : "") +
            `, ${cohort.schedule}`,
        )
        lines.push(["Các đợt khai giảng:", ...cohortLines].join("\n"))
      }
      return lines.join("\n")
    })
    .join("\n\n")
}
