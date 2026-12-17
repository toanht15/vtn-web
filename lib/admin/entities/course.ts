import { and, asc, eq, inArray, ne, notInArray, sql } from "drizzle-orm"

import type { EntityDefinition, FieldErrors, Usage } from "@/lib/admin-kit/publishing/types"
import { coursePath } from "@/lib/course-catalog"
import { cohortColumns, courseColumns } from "@/lib/db/course-entity"
import { dropRedirectsTo, syncRedirect } from "@/lib/db/redirects"
import { categories, classJournalEntries, cohorts, courses, studentReviews, universities } from "@/lib/db/schema"

import { clearMediaUsages, MEDIA_USAGE_FK, setMediaUsages } from "../media-usages"
import type { DbOrTx, DbTx } from "../publishing-store"
import { type CohortData, COURSE_TYPE, type CourseData, courseDraftSchema, coursePublishSchema } from "./course-schema"
import { constraintErrors } from "./db-errors"

// Khoá học + Đợt: đọc/ghi bảng `courses` / `cohorts` cho cơ chế Nháp / Xuất bản (#164). Ràng buộc DB giữ nguyên
// (#127): slug unique, tối đa một khoá đại diện mỗi danh mục (index), khoá Ngừng tuyển không là khoá đại diện
// (CHECK), Nhật ký lớp học / Cảm nhận học viên trỏ tới khoá + đợt (FK RESTRICT) — khoá đang được trỏ tới không
// xoá được, chỉ Ngừng tuyển; đợt đang được trỏ tới không xoá được.

type CourseRow = typeof courses.$inferSelect
type CohortRow = typeof cohorts.$inferSelect

const toCohortData = (row: CohortRow): CohortData => ({
  id: row.id,
  code: row.code,
  startDate: row.startDate,
  registrationDeadline: row.registrationDeadline ?? "",
  sessionCount: row.sessionCount,
  schedule: row.schedule,
})

export const toCourseData = (row: CourseRow, cohortRows: CohortRow[]): CourseData => ({
  slug: row.slug,
  title: row.title,
  categoryId: row.categoryId,
  universityId: row.universityId,
  status: row.status,
  featured: row.featured,
  summary: row.summary,
  audience: row.audience,
  certificate: row.certificate,
  instructors: row.instructors,
  info: row.info,
  syllabus: row.syllabus,
  image: row.imageMediaId ? { mediaId: row.imageMediaId, alt: row.imageAlt } : null,
  imagePath: row.imageMediaId ? "" : row.image,
  cohorts: cohortRows.map(toCohortData),
})

/** Xoá Đợt đang được Nhật ký lớp học / Cảm nhận học viên trỏ tới → chặn, nói rõ đợt nào. */
export class CohortInUseError extends Error {
  constructor(readonly codes: string[]) {
    super(`cohorts in use: ${codes.join(", ")}`)
  }
}

/** Đợt của một khoá đang được trỏ tới: id đợt → nơi trỏ tới ("Nhật ký “…”", "Cảm nhận của …"). */
export async function referencedCohorts(db: DbOrTx, courseId: string): Promise<Map<string, string[]>> {
  const [entries, reviews] = await Promise.all([
    db
      .select({ cohortId: classJournalEntries.cohortId, title: classJournalEntries.title })
      .from(classJournalEntries)
      .where(eq(classJournalEntries.courseId, courseId)),
    db
      .select({ cohortId: studentReviews.cohortId, name: studentReviews.name })
      .from(studentReviews)
      .where(eq(studentReviews.courseId, courseId)),
  ])
  const refs = new Map<string, string[]>()
  const add = (id: string, label: string) => refs.set(id, [...(refs.get(id) ?? []), label])
  entries.forEach((e) => add(e.cohortId, `Nhật ký lớp học “${e.title}”`))
  reviews.forEach((r) => add(r.cohortId, `Cảm nhận học viên của ${r.name}`))
  return refs
}

/**
 * Ghi các Đợt của khoá theo đúng danh sách trên form: xoá đợt bị bỏ (chặn nếu đang được trỏ tới), sửa đợt cũ,
 * thêm đợt mới, `position` theo thứ tự trên form.
 */
async function writeCohorts(db: DbOrTx, courseId: string, list: CohortData[]) {
  const keep = list.map((cohort) => cohort.id)
  const removed = await db
    .select({ id: cohorts.id, code: cohorts.code })
    .from(cohorts)
    .where(and(eq(cohorts.courseId, courseId), keep.length ? notInArray(cohorts.id, keep) : undefined))
  if (removed.length) {
    const refs = await referencedCohorts(db, courseId)
    const inUse = removed.filter((cohort) => refs.has(cohort.id))
    if (inUse.length) throw new CohortInUseError(inUse.map((cohort) => cohort.code))
    await db.delete(cohorts).where(inArray(cohorts.id, removed.map((cohort) => cohort.id)))
  }
  const existing = new Set(
    keep.length
      ? (await db.select({ id: cohorts.id }).from(cohorts).where(and(eq(cohorts.courseId, courseId), inArray(cohorts.id, keep)))).map((r) => r.id)
      : [],
  )
  // Đổi mã giữa hai đợt (K1 ↔ K2) không vấp unique (course_id, code): đặt mã tạm trước.
  if (existing.size) {
    await db
      .update(cohorts)
      .set({ code: sql`'~' || ${cohorts.id}::text` })
      .where(inArray(cohorts.id, [...existing]))
  }
  for (const [position, cohort] of list.entries()) {
    const values = { ...cohortColumns(cohort), courseId, position }
    if (existing.has(cohort.id)) await db.update(cohorts).set(values).where(eq(cohorts.id, cohort.id))
    else await db.insert(cohorts).values(values)
  }
}

const FIELD_ERRORS = constraintErrors({
  courses_slug_unique: { slug: "Đường dẫn này đã có khoá khác dùng." },
  courses_slug_format: { slug: "Chỉ dùng chữ thường không dấu, số và dấu gạch nối." },
  courses_one_featured_per_category: { featured: "Danh mục này vừa có khoá đại diện khác. Tải lại trang rồi thử lại." },
  courses_featured_not_ngung_tuyen: { featured: "Khoá Ngừng tuyển không làm khoá đại diện được." },
  courses_category_id_categories_id_fk: { categoryId: "Danh mục này vừa bị xoá. Chọn danh mục khác." },
  courses_university_id_universities_id_fk: { universityId: "Trường này vừa bị xoá. Chọn trường khác." },
  courses_image_media_id_media_id_fk: { image: "Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác." },
  [MEDIA_USAGE_FK]: { image: "Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác." },
  cohorts_course_code_unique: { cohorts: "Hai đợt trùng mã. Đổi mã một đợt." },
  cohorts_session_count_positive: { cohorts: "Số buổi phải từ 1 trở lên." },
  class_journal_entries_cohort_fk: { cohorts: "Đợt đang được Nhật ký lớp học trỏ tới nên không xoá được." },
  student_reviews_cohort_fk: { cohorts: "Đợt đang được Cảm nhận học viên trỏ tới nên không xoá được." },
})

export function courseErrorToFields(error: unknown): FieldErrors | null {
  if (error instanceof CohortInUseError) {
    return {
      cohorts: `Không xoá được ${error.codes.map((code) => `đợt ${code}`).join(", ")}: đang được Nhật ký lớp học hoặc Cảm nhận học viên trỏ tới. Sửa ngày của đợt thay vì xoá.`,
    }
  }
  return FIELD_ERRORS(error)
}

export const courseEntity: EntityDefinition<CourseData, DbOrTx> = {
  type: COURSE_TYPE,
  draftSchema: courseDraftSchema,
  publishSchema: coursePublishSchema,
  label: (data) => String(data.title || data.slug || "Khoá học chưa đặt tên"),
  async readPublished(db, id) {
    const [row] = await db.select().from(courses).where(eq(courses.id, id))
    if (!row) return null
    const cohortRows = await db.select().from(cohorts).where(eq(cohorts.courseId, id)).orderBy(asc(cohorts.position), asc(cohorts.startDate))
    return toCourseData(row, cohortRows)
  },
  async writePublished(db, id, data, before) {
    const values = courseColumns(data)
    // Khoá đại diện mới gỡ khoá đại diện cũ cùng danh mục (một khoá / danh mục — CONTEXT.md → Khoá đại diện).
    if (values.featured) {
      await db
        .update(courses)
        .set({ featured: false })
        .where(and(eq(courses.categoryId, values.categoryId), eq(courses.featured, true), ne(courses.id, id)))
    }
    if (before) {
      await db.update(courses).set(values).where(eq(courses.id, id))
    } else {
      // Khoá mới đứng cuối danh sách khoá.
      await db.insert(courses).values({
        id,
        ...values,
        position: sql`(select coalesce(max(${courses.position}), -1) + 1 from ${courses})`,
      })
    }
    await writeCohorts(db, id, data.cohorts)
    await setMediaUsages(db as DbTx, COURSE_TYPE, id, { image: data.image?.mediaId })
    // Đổi đường dẫn → link cũ chuyển 308 sang link mới (#165); đường dẫn mới không còn là nguồn chuyển hướng.
    await syncRedirect(db, before ? coursePath(before.slug) : null, coursePath(data.slug))
  },
  dbErrorToFields: courseErrorToFields,
  async usages(db, id) {
    const [entries, reviews] = await Promise.all([
      db
        .select({ slug: classJournalEntries.slug, title: classJournalEntries.title })
        .from(classJournalEntries)
        .where(eq(classJournalEntries.courseId, id))
        .orderBy(asc(classJournalEntries.position)),
      db
        .select({ name: studentReviews.name })
        .from(studentReviews)
        .where(eq(studentReviews.courseId, id))
        .orderBy(asc(studentReviews.position)),
    ])
    return [
      ...entries.map((e): Usage => ({ label: `Nhật ký lớp học “${e.title}”`, href: `/lop-hoc-thuc-te/${encodeURIComponent(e.slug)}` })),
      ...reviews.map((r): Usage => ({ label: `Cảm nhận học viên của ${r.name}` })),
    ]
  },
  async deletePublished(db, id) {
    await clearMediaUsages(db as DbTx, COURSE_TYPE, id)
    // Khoá xoá hẳn: chuyển hướng tới nó sẽ dẫn vào 404 — gỡ luôn.
    const [row] = await db.select({ slug: courses.slug }).from(courses).where(eq(courses.id, id))
    if (row) await dropRedirectsTo(db, coursePath(row.slug))
    // Đợt xoá theo (ON DELETE CASCADE).
    await db.delete(courses).where(eq(courses.id, id))
  },
}

/** Khoá đang chạy cho màn danh sách: dữ liệu + tên danh mục / trường. */
export async function listPublishedCourses(db: DbOrTx) {
  const [rows, cohortRows] = await Promise.all([
    db
      .select({ row: courses, categoryLabel: categories.label, universityName: universities.fullName })
      .from(courses)
      .innerJoin(categories, eq(categories.id, courses.categoryId))
      .innerJoin(universities, eq(universities.id, courses.universityId))
      .orderBy(asc(courses.position)),
    db.select().from(cohorts).orderBy(asc(cohorts.position), asc(cohorts.startDate)),
  ])
  const byCourse = new Map<string, CohortRow[]>()
  for (const row of cohortRows) byCourse.set(row.courseId, [...(byCourse.get(row.courseId) ?? []), row])
  return rows.map(({ row, categoryLabel, universityName }) => ({
    id: row.id,
    data: toCourseData(row, byCourse.get(row.id) ?? []),
    categoryLabel,
    universityName,
  }))
}

/** Danh mục + Trường để chọn trong form, và khoá đại diện hiện tại của từng danh mục. */
export async function courseFormOptions(db: DbOrTx) {
  const [categoryRows, universityRows, featuredRows] = await Promise.all([
    db.select({ id: categories.id, label: categories.label }).from(categories).orderBy(asc(categories.position)),
    db.select({ id: universities.id, label: universities.fullName }).from(universities).orderBy(asc(universities.position)),
    db.select({ id: courses.id, title: courses.title, categoryId: courses.categoryId }).from(courses).where(eq(courses.featured, true)),
  ])
  return {
    categories: categoryRows,
    universities: universityRows,
    /** categoryId → khoá đại diện đang chạy. */
    featured: Object.fromEntries(featuredRows.map((row) => [row.categoryId, { id: row.id, title: row.title }])) as Record<string, { id: string; title: string }>,
  }
}

export type CourseFormOptions = Awaited<ReturnType<typeof courseFormOptions>>
