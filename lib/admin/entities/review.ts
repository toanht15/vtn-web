import { asc, eq, sql } from "drizzle-orm"

import type { EntityDefinition, FieldErrors } from "@/lib/admin-kit/publishing/types"
import { reviewColumns } from "@/lib/db/journal-entities"
import { studentReviews } from "@/lib/db/schema"

import type { DbOrTx } from "../publishing-store"
import { constraintErrors } from "./db-errors"
import { CONSENT_MISSING, type ReviewData, reviewDraftSchema, reviewLabel, reviewPublishSchema, REVIEW_TYPE } from "./review-schema"

// Cảm nhận học viên: đọc/ghi bảng `student_reviews` cho cơ chế Nháp / Xuất bản (#167). Khoá ngoại ghép
// (course_id, cohort_id) như Nhật ký lớp học; CHECK `student_reviews_consent_given` chặn ở DB cảm nhận chưa được
// học viên đồng ý (schema Xuất bản đã chặn trước).

type ReviewRow = typeof studentReviews.$inferSelect

export const toReviewData = (row: ReviewRow): ReviewData => ({
  name: row.name,
  job: row.job,
  courseId: row.courseId,
  cohortId: row.cohortId,
  date: row.date,
  text: row.text,
  consent: row.consent,
})

export const reviewErrorToFields: (error: unknown) => FieldErrors | null = constraintErrors({
  student_reviews_cohort_fk: { cohortId: "Đợt này không thuộc khoá đã chọn, hoặc vừa bị xoá. Chọn lại đợt." },
  student_reviews_course_id_courses_id_fk: { courseId: "Khoá học này vừa bị xoá. Chọn khoá khác." },
  student_reviews_consent_given: { consent: CONSENT_MISSING },
})

export const reviewEntity: EntityDefinition<ReviewData, DbOrTx> = {
  type: REVIEW_TYPE,
  draftSchema: reviewDraftSchema,
  publishSchema: reviewPublishSchema,
  label: (data) => reviewLabel({ name: String(data.name ?? ""), job: String(data.job ?? "") }),
  async readPublished(db, id) {
    const [row] = await db.select().from(studentReviews).where(eq(studentReviews.id, id))
    return row ? toReviewData(row) : null
  },
  async writePublished(db, id, data, before) {
    const values = reviewColumns(data)
    if (before) await db.update(studentReviews).set(values).where(eq(studentReviews.id, id))
    else {
      await db.insert(studentReviews).values({
        id,
        ...values,
        position: sql`(select coalesce(max(${studentReviews.position}), -1) + 1 from ${studentReviews})`,
      })
    }
  },
  dbErrorToFields: reviewErrorToFields,
  async deletePublished(db, id) {
    await db.delete(studentReviews).where(eq(studentReviews.id, id))
  },
}

/** Cảm nhận đang chạy cho màn danh sách. */
export async function listPublishedReviews(db: DbOrTx) {
  const rows = await db.select().from(studentReviews).orderBy(asc(studentReviews.position))
  return rows.map((row) => ({ id: row.id, data: toReviewData(row) }))
}
