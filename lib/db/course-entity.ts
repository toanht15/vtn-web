// Khoá học (+ Đợt) như một loại mục của Nháp / Xuất bản (#164): tên loại mục, dữ liệu form, cách đổi dữ liệu
// form thành cột bảng `courses` / `cohorts` — dùng chung cho Xuất bản (lib/admin/entities/course.ts) và Xem
// trước (`courseOverlay`, `overlayCohorts` trong lib/db/read-content.ts). Site không import khu admin, nên
// phần dùng chung nằm ở đây. Chỉ hàm thuần: form client import được.
import { draftBoolean, draftText, type PreviewDraft, type RowOverlay } from "./draft-overlay"
import type * as s from "./schema"

export const COURSE_ENTITY = "course"

export type CourseStatusValue = "dang_tuyen" | "ngung_tuyen"

/** Một Đợt trong form. `registrationDeadline` rỗng = không có hạn đăng ký (không đếm ngược). */
export type CohortValues = {
  /** uuid của dòng `cohorts`; đợt mới được cấp id ngay trên form. */
  id: string
  code: string
  /** YYYY-MM-DD */
  startDate: string
  registrationDeadline: string
  sessionCount: number
  schedule: string
}

/** Ảnh từ Thư viện ảnh: `{ mediaId, alt }` (MediaRef, lib/admin-kit/ui/media-picker). */
export type CourseImageValue = { mediaId: string; alt: string } | null

/** Dữ liệu form của Khoá học (CourseData ở lib/admin/entities/course-schema.ts). */
export type CourseValues = {
  slug: string
  title: string
  /** uuid của Danh mục / Trường. */
  categoryId: string
  universityId: string
  status: CourseStatusValue
  featured: boolean
  summary: string
  audience: string
  certificate: string
  /** Markdown. */
  instructors: string
  info: string
  syllabus: string
  /** Ảnh chọn từ Thư viện ảnh. */
  image: CourseImageValue
  /**
   * Ảnh có sẵn trong `public/` (khoá seed, trước Thư viện ảnh). Chỉ dùng khi chưa chọn ảnh từ Thư viện; chọn
   * ảnh mới thì form xoá trường này.
   */
  imagePath: string
  cohorts: CohortValues[]
}

type CourseRow = typeof s.courses.$inferSelect
type CohortRow = typeof s.cohorts.$inferSelect

/** Cột bảng `courses` từ dữ liệu form (trừ `id`, `position`). */
export const courseColumns = (data: CourseValues) => ({
  slug: data.slug,
  title: data.title,
  categoryId: data.categoryId,
  universityId: data.universityId,
  status: data.status,
  // Khoá Ngừng tuyển không là khoá đại diện (CHECK courses_featured_not_ngung_tuyen).
  featured: data.featured && data.status === "dang_tuyen",
  summary: data.summary,
  image: data.image ? "" : data.imagePath,
  imageMediaId: data.image?.mediaId ?? null,
  imageAlt: data.image?.alt ?? "",
  audience: data.audience,
  certificate: data.certificate,
  instructors: data.instructors,
  info: data.info,
  syllabus: data.syllabus,
})

/** Cột bảng `cohorts` của một Đợt (trừ `courseId`, `position`). */
export const cohortColumns = (cohort: CohortValues) => ({
  id: cohort.id,
  code: cohort.code,
  startDate: cohort.startDate,
  registrationDeadline: cohort.registrationDeadline || null,
  sessionCount: cohort.sessionCount,
  schedule: cohort.schedule,
})

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const draftImage = (value: unknown, current: CourseRow | undefined): Pick<CourseRow, "image" | "imageMediaId" | "imageAlt"> => {
  if (value && typeof value === "object" && UUID.test(String((value as { mediaId?: unknown }).mediaId))) {
    const { mediaId, alt } = value as { mediaId: string; alt?: unknown }
    return { image: "", imageMediaId: mediaId, imageAlt: typeof alt === "string" ? alt.trim() : "" }
  }
  return { image: current?.image ?? "", imageMediaId: current?.imageMediaId ?? null, imageAlt: current?.imageAlt ?? "" }
}

/** Xem trước: nháp Khoá học chồng lên dòng `courses`. Thiếu tên / đường dẫn / Danh mục / Trường → bỏ qua. */
export const courseOverlay: RowOverlay<CourseRow> = {
  entityType: COURSE_ENTITY,
  toRow(data, current) {
    const slug = draftText(data.slug, current?.slug)
    const title = draftText(data.title, current?.title)
    const categoryId = typeof data.categoryId === "string" && UUID.test(data.categoryId) ? data.categoryId : current?.categoryId
    const universityId = typeof data.universityId === "string" && UUID.test(data.universityId) ? data.universityId : current?.universityId
    if (!slug || !title || !categoryId || !universityId) return null
    const status = data.status === "ngung_tuyen" || data.status === "dang_tuyen" ? data.status : (current?.status ?? "dang_tuyen")
    const text = (key: "summary" | "audience" | "certificate" | "instructors" | "info" | "syllabus") =>
      typeof data[key] === "string" ? (data[key] as string) : (current?.[key] ?? "")
    const image = data.image === null ? { image: typeof data.imagePath === "string" ? data.imagePath : (current?.image ?? ""), imageMediaId: null, imageAlt: "" } : draftImage(data.image, current)
    return {
      slug,
      title,
      categoryId,
      universityId,
      status,
      featured: draftBoolean(data.featured, current?.featured ?? false) && status === "dang_tuyen",
      summary: text("summary"),
      audience: text("audience"),
      certificate: text("certificate"),
      instructors: text("instructors"),
      info: text("info"),
      syllabus: text("syllabus"),
      ...image,
    }
  },
}

/**
 * Xem trước: Đợt trong nháp Khoá học thay toàn bộ Đợt của khoá đó. Đợt thiếu mã hoặc ngày khai giảng hợp lệ
 * bị bỏ qua (Xuất bản cũng sẽ từ chối).
 */
export function overlayCohorts(rows: CohortRow[], drafts: readonly PreviewDraft[]): CohortRow[] {
  const replaced = new Map<string, CohortRow[]>()
  for (const draft of drafts) {
    if (draft.entityType !== COURSE_ENTITY || !Array.isArray(draft.data.cohorts)) continue
    const cohorts = (draft.data.cohorts as Partial<CohortValues>[]).flatMap((cohort, position): CohortRow[] => {
      const code = typeof cohort.code === "string" ? cohort.code.trim() : ""
      if (!code || typeof cohort.startDate !== "string" || !ISO_DATE.test(cohort.startDate)) return []
      const deadline = typeof cohort.registrationDeadline === "string" && ISO_DATE.test(cohort.registrationDeadline) ? cohort.registrationDeadline : null
      return [
        {
          id: typeof cohort.id === "string" && UUID.test(cohort.id) ? cohort.id : `${draft.entityId}-${position}`,
          courseId: draft.entityId,
          code,
          startDate: cohort.startDate,
          registrationDeadline: deadline,
          sessionCount: Number.isInteger(cohort.sessionCount) && (cohort.sessionCount as number) > 0 ? (cohort.sessionCount as number) : 1,
          schedule: typeof cohort.schedule === "string" ? cohort.schedule : "",
          position,
        },
      ]
    })
    replaced.set(draft.entityId, cohorts)
  }
  if (!replaced.size) return rows
  return [...rows.filter((row) => !replaced.has(row.courseId)), ...[...replaced.values()].flat()]
}
