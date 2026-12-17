import { z } from "zod"

import { currentCohort } from "@/lib/course-catalog"
import { COURSE_ENTITY, type CohortValues, type CourseValues } from "@/lib/db/course-entity"

import { draftText, requiredText, slugText } from "./fields"
import { mediaRefDraft, mediaRefOptional } from "./media-ref"

// Khoá học (Course + các Đợt, bảng `courses` / `cohorts`) — phần dùng được ở client: schema zod của form và
// của Xuất bản, nhãn trường, kiểm tra Đợt. Đọc/ghi DB: ./course.ts. Thuật ngữ: CONTEXT.md (Khoá học, Đợt,
// Đợt đang tuyển, Ngừng tuyển, Khoá đại diện).

export const COURSE_TYPE = COURSE_ENTITY

export type CourseData = CourseValues
export type CohortData = CohortValues

export const COURSE_STATUSES = ["dang_tuyen", "ngung_tuyen"] as const

/** Giới hạn độ dài một trường Markdown (Giảng viên, Thông tin, Chương trình). */
const MARKDOWN_MAX = 20_000

export const EMPTY_COURSE: CourseData = {
  slug: "",
  title: "",
  categoryId: "",
  universityId: "",
  status: "dang_tuyen",
  featured: false,
  summary: "",
  audience: "",
  certificate: "",
  instructors: "",
  info: "",
  syllabus: "",
  image: null,
  imagePath: "",
  cohorts: [],
}

/** Đợt mới trên form: id cấp ngay (Xuất bản dùng lại id này). */
export const emptyCohort = (id: string): CohortData => ({ id, code: "", startDate: "", registrationDeadline: "", sessionCount: 1, schedule: "" })

const uuidOrEmpty = z.union([z.uuid(), z.literal("")])

const cohortDraftSchema = z.object({
  id: z.uuid(),
  code: draftText(20),
  startDate: draftText(10),
  registrationDeadline: draftText(10),
  sessionCount: z.number().int().min(0).max(1000),
  schedule: draftText(300),
})

export const courseDraftSchema = z.object({
  slug: draftText(80),
  title: draftText(200),
  categoryId: uuidOrEmpty,
  universityId: uuidOrEmpty,
  status: z.enum(COURSE_STATUSES),
  featured: z.boolean(),
  summary: draftText(600),
  audience: draftText(2000),
  certificate: draftText(1000),
  instructors: draftText(MARKDOWN_MAX),
  info: draftText(MARKDOWN_MAX),
  syllabus: draftText(MARKDOWN_MAX),
  image: mediaRefDraft(),
  imagePath: draftText(300),
  cohorts: z.array(cohortDraftSchema).max(100, "Tối đa 100 đợt."),
})

// ── Đợt ─────────────────────────────────────────────────────────────────

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Ngày `YYYY-MM-DD` có thật (không nhận 2026-02-30). */
export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export type CohortField = "code" | "startDate" | "registrationDeadline" | "sessionCount" | "schedule"

/** Tên gọi một Đợt trong câu báo lỗi: mã đợt, hoặc "thứ N" khi chưa có mã. */
export const cohortName = (cohort: Pick<CohortData, "code">, index: number) => (cohort.code.trim() ? `Đợt ${cohort.code.trim()}` : `Đợt thứ ${index + 1}`)

/**
 * Lỗi từng ô của bảng Đợt khi Xuất bản: id đợt → trường → câu. Form dùng để tô đỏ ô; schema Xuất bản lấy câu
 * đầu tiên (kèm tên đợt) làm lỗi của trường `cohorts`.
 */
export function cohortIssues(cohorts: readonly CohortData[]): Map<string, Partial<Record<CohortField, string>>> {
  const issues = new Map<string, Partial<Record<CohortField, string>>>()
  const seen = new Map<string, number>()
  cohorts.forEach((cohort, index) => {
    const row: Partial<Record<CohortField, string>> = {}
    const code = cohort.code.trim()
    if (!code) row.code = "Nhập mã đợt, ví dụ K39."
    else if (code.length > 20) row.code = "Mã đợt tối đa 20 ký tự."
    else if (seen.has(code)) row.code = `Mã đợt trùng với đợt thứ ${seen.get(code)! + 1}.`
    else seen.set(code, index)
    if (!cohort.startDate) row.startDate = "Nhập ngày khai giảng."
    else if (!isIsoDate(cohort.startDate)) row.startDate = "Ngày khai giảng không hợp lệ."
    if (cohort.registrationDeadline && !isIsoDate(cohort.registrationDeadline)) row.registrationDeadline = "Hạn đăng ký không hợp lệ."
    if (!Number.isInteger(cohort.sessionCount) || cohort.sessionCount < 1) row.sessionCount = "Số buổi phải từ 1 trở lên."
    if (!cohort.schedule.trim()) row.schedule = "Nhập lịch học."
    if (Object.keys(row).length) issues.set(cohort.id, row)
  })
  return issues
}

const cohortsPublishSchema = z
  .array(cohortDraftSchema)
  .max(100, "Tối đa 100 đợt.")
  .superRefine((cohorts, ctx) => {
    const issues = cohortIssues(cohorts)
    const index = cohorts.findIndex((cohort) => issues.has(cohort.id))
    if (index < 0) return
    const first = Object.values(issues.get(cohorts[index].id)!)[0]
    ctx.addIssue({ code: "custom", message: `${cohortName(cohorts[index], index)}: ${first}` })
  })
  .transform((cohorts) => cohorts.map((cohort) => ({ ...cohort, code: cohort.code.trim(), schedule: cohort.schedule.trim() })))

// ── Xuất bản ────────────────────────────────────────────────────────────

export const coursePublishSchema = z
  .object({
    slug: slugText(),
    title: requiredText(200, "Nhập tên khoá học."),
    categoryId: z.uuid("Chọn danh mục."),
    universityId: z.uuid("Chọn trường cấp chứng chỉ."),
    status: z.enum(COURSE_STATUSES),
    featured: z.boolean(),
    summary: requiredText(600, "Nhập mô tả ngắn."),
    audience: requiredText(2000, "Nhập đối tượng học."),
    certificate: requiredText(1000, "Nhập chứng chỉ."),
    instructors: z.string().max(MARKDOWN_MAX, `Tối đa ${MARKDOWN_MAX} ký tự.`),
    info: z.string().max(MARKDOWN_MAX, `Tối đa ${MARKDOWN_MAX} ký tự.`),
    syllabus: z.string().max(MARKDOWN_MAX, `Tối đa ${MARKDOWN_MAX} ký tự.`),
    image: mediaRefOptional(),
    imagePath: z.string().max(300),
    cohorts: cohortsPublishSchema,
  })
  .superRefine((data, ctx) => {
    if (!data.image && !data.imagePath) ctx.addIssue({ code: "custom", path: ["image"], message: "Chọn ảnh từ Thư viện ảnh." })
    if (data.featured && data.status === "ngung_tuyen") {
      ctx.addIssue({ code: "custom", path: ["featured"], message: "Khoá Ngừng tuyển không làm khoá đại diện được. Bỏ chọn khoá đại diện." })
    }
  })
  .transform((data) => ({ ...data, imagePath: data.image ? "" : data.imagePath })) satisfies z.ZodType<CourseData>

/** Nhãn trường (hộp xác nhận Xuất bản, tab Lịch sử). */
export const COURSE_FIELDS: Record<keyof CourseData, string> = {
  title: "Tên khoá học",
  slug: "Đường dẫn",
  categoryId: "Danh mục",
  universityId: "Trường",
  status: "Trạng thái tuyển sinh",
  featured: "Khoá đại diện",
  summary: "Mô tả ngắn",
  audience: "Đối tượng học",
  certificate: "Chứng chỉ",
  instructors: "Giảng viên",
  info: "Thông tin khoá học",
  syllabus: "Chương trình giảng dạy",
  image: "Ảnh",
  imagePath: "Ảnh có sẵn",
  cohorts: "Đợt",
}

/** Đợt đang tuyển theo đúng quy tắc của site (`currentCohort`, lib/course-catalog.ts). */
export function currentCohortOf(cohorts: readonly CohortData[], today: string): CohortData | null {
  const valid = cohorts.filter((cohort) => isIsoDate(cohort.startDate))
  const asSite = valid.map((cohort) => ({ ...cohort, registrationDeadline: cohort.registrationDeadline || undefined }))
  const current = currentCohort({ cohorts: asSite }, today)
  return current ? valid[asSite.findIndex((cohort) => cohort === current)] : null
}
