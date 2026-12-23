import { currentCohort, registrationDeadline } from "@/lib/course-catalog"
import type { Category, Cohort, Course, University } from "@/lib/types"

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

function describeCohort(cohort: Cohort, today: string): string {
  const deadline = cohort.registrationDeadline
  // Cùng quy tắc "còn hạn" với đồng hồ đếm ngược: tính cả ngày hôm nay.
  const open = registrationDeadline({ cohorts: [cohort] }, today)
  const deadlineText = open ? `, hạn đăng ký ${deadline}` : deadline ? `, đã hết hạn đăng ký (hạn cũ ${deadline})` : ""
  return `${cohort.code}: khai giảng ${cohort.startDate}${deadlineText}, ${cohort.schedule}`
}

/**
 * Chỉ các đợt chưa khai giảng, Đợt đang tuyển đứng riêng (CONTEXT.md → Cohort). Đợt đã qua vẫn nằm trong dữ liệu
 * (mốc của Nhật ký lớp học) nhưng không đưa cho model, để không bị nhầm là "đợt tới".
 */
function cohortLines(course: Pick<Course, "cohorts">, today: string): string[] {
  const current = currentCohort(course, today)
  if (!current) return ["Chưa có lịch khai giảng đợt mới."]
  const later = course.cohorts
    .filter((cohort) => cohort !== current && cohort.startDate > today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
  return [
    `Đợt đang tuyển (đợt khai giảng gần nhất sắp tới): ${describeCohort(current, today)}`,
    ...(later.length ? ["Các đợt sau đó:", ...later.map((cohort) => `- ${describeCohort(cohort, today)}`)] : []),
  ]
}

/**
 * Build digest text đầy đủ cho toàn bộ khoá (PRD #75, #76 tối thiểu → #77 chi tiết):
 * title, nhãn Category, tên University (resolve từ id), summary, đối tượng học, chứng chỉ,
 * info + syllabus (nguyên văn, không suy diễn) và các đợt sắp khai giảng (`cohortLines`).
 * `today`: ngày hôm nay ở Việt Nam, ISO YYYY-MM-DD.
 */
export function getCourseKnowledge({ courses, categories, universities }: CourseKnowledgeOptions, today: string): string {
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
      lines.push(...cohortLines(course, today))
      return lines.join("\n")
    })
    .join("\n\n")
}
