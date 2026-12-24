import { asc, eq, sql } from "drizzle-orm"

import type { EntityDefinition, FieldErrors } from "@/lib/admin-kit/publishing/types"
import { journalPath } from "@/lib/class-journal"
import { journalColumns, journalPhotoColumns, toJournalPhotoValue } from "@/lib/db/journal-entities"
import { syncRedirect } from "@/lib/db/redirects"
import { classJournalEntries, classJournalPhotos, cohorts, courses } from "@/lib/db/schema"

import { MEDIA_USAGE_FK, setMediaUsages } from "../media-usages"
import type { DbOrTx, DbTx } from "../publishing-store"
import { constraintErrors } from "./db-errors"
import { type JournalData, journalDraftSchema, journalPublishSchema, JOURNAL_TYPE } from "./journal-schema"

// Nhật ký lớp học + bộ ảnh: đọc/ghi bảng `class_journal_entries` / `class_journal_photos` cho cơ chế Nháp /
// Xuất bản (#167). Ràng buộc DB giữ nguyên (#127): slug unique, khoá ngoại ghép (course_id, cohort_id) →
// cohorts(course_id, id) buộc đợt thuộc đúng khoá đã chọn; ảnh Thư viện FK RESTRICT (#162), có alt (#197).
// Gỡ xuống thay cho xoá (D18, #197): nhật ký đã lên site không xoá được — không có `deletePublished`.

type EntryRow = typeof classJournalEntries.$inferSelect
type PhotoRow = typeof classJournalPhotos.$inferSelect

export const toJournalData = (row: EntryRow, photoRows: PhotoRow[]): JournalData => ({
  slug: row.slug,
  title: row.title,
  type: row.type,
  courseId: row.courseId,
  cohortId: row.cohortId,
  date: row.date,
  place: row.place,
  mode: row.mode,
  students: row.students,
  certificate: row.certificate,
  body: row.body,
  status: row.status,
  photos: photoRows.flatMap((photo) => {
    const value = toJournalPhotoValue(photo)
    return value ? [value] : []
  }),
})

const PHOTO_MEDIA_GONE = "Một ảnh trong bộ ảnh vừa bị xoá khỏi Thư viện ảnh. Bỏ ảnh đó rồi thử lại."

export const journalErrorToFields: (error: unknown) => FieldErrors | null = constraintErrors({
  class_journal_entries_slug_unique: { slug: "Đường dẫn này đã có nhật ký khác dùng." },
  class_journal_entries_slug_format: { slug: "Chỉ dùng chữ thường không dấu, số và dấu gạch nối." },
  class_journal_entries_cohort_fk: { cohortId: "Đợt này không thuộc khoá đã chọn, hoặc vừa bị xoá. Chọn lại đợt." },
  class_journal_entries_course_id_courses_id_fk: { courseId: "Khoá học này vừa bị xoá. Chọn khoá khác." },
  class_journal_entries_students_non_negative: { students: "Số học viên không âm." },
  class_journal_photos_media_id_media_id_fk: { photos: PHOTO_MEDIA_GONE },
  class_journal_photos_media_alt: { photos: "Mỗi ảnh từ Thư viện ảnh cần mô tả ảnh (alt)." },
  [MEDIA_USAGE_FK]: { photos: PHOTO_MEDIA_GONE },
})

/** Trường ảnh trong `media_usages` của ảnh thứ `index` (0-based): `photos.<index>`. */
export const journalPhotoField = (index: number) => `photos.${index}`

/** Nhãn trường ở Thư viện ảnh → "Đang dùng ở": `photos.2` → "Ảnh 3 của bộ ảnh". */
export function journalPhotoFieldLabel(field: string): string {
  const match = /^photos\.(\d+)$/.exec(field)
  return match ? `Ảnh ${Number(match[1]) + 1} của bộ ảnh` : field
}

export const journalEntity: EntityDefinition<JournalData, DbOrTx> = {
  type: JOURNAL_TYPE,
  draftSchema: journalDraftSchema,
  publishSchema: journalPublishSchema,
  label: (data) => String(data.title || data.slug || "Nhật ký chưa đặt tên"),
  async readPublished(db, id) {
    const [row] = await db.select().from(classJournalEntries).where(eq(classJournalEntries.id, id))
    if (!row) return null
    const photoRows = await db.select().from(classJournalPhotos).where(eq(classJournalPhotos.entryId, id)).orderBy(asc(classJournalPhotos.position))
    return toJournalData(row, photoRows)
  },
  async writePublished(db, id, data, before) {
    const values = journalColumns(data)
    if (before) {
      await db.update(classJournalEntries).set(values).where(eq(classJournalEntries.id, id))
    } else {
      await db.insert(classJournalEntries).values({
        id,
        ...values,
        // Site xếp nhật ký theo ngày (journalFeed); `position` chỉ giữ thứ tự nhập.
        position: sql`(select coalesce(max(${classJournalEntries.position}), -1) + 1 from ${classJournalEntries})`,
      })
    }
    // Bộ ảnh thay toàn bộ, đúng thứ tự trên form.
    await db.delete(classJournalPhotos).where(eq(classJournalPhotos.entryId, id))
    const photoRows = journalPhotoColumns(id, data.photos)
    if (photoRows.length) await db.insert(classJournalPhotos).values(photoRows)
    await setMediaUsages(
      db as DbTx,
      JOURNAL_TYPE,
      id,
      Object.fromEntries(data.photos.map((photo, index) => [journalPhotoField(index), "mediaId" in photo ? photo.mediaId : null])),
    )
    // Đổi đường dẫn → link cũ chuyển 308 sang link mới (#165, #197); đường dẫn mới không còn là nguồn chuyển hướng.
    await syncRedirect(db, before ? journalPath(before.slug) : null, journalPath(data.slug))
  },
  dbErrorToFields: journalErrorToFields,
  // Không có `deletePublished`: nhật ký đã lên site chỉ Gỡ xuống (D18). Xoá chỉ dùng cho nhật ký chưa từng Xuất bản.
}

/** Nhật ký đang chạy cho màn danh sách. */
export async function listPublishedJournal(db: DbOrTx) {
  const [rows, photoRows] = await Promise.all([
    db.select().from(classJournalEntries).orderBy(asc(classJournalEntries.position)),
    db.select().from(classJournalPhotos).orderBy(asc(classJournalPhotos.position)),
  ])
  const byEntry = new Map<string, PhotoRow[]>()
  for (const photo of photoRows) byEntry.set(photo.entryId, [...(byEntry.get(photo.entryId) ?? []), photo])
  return rows.map((row) => ({ id: row.id, data: toJournalData(row, byEntry.get(row.id) ?? []) }))
}

/**
 * Khoá học + Đợt để chọn trong form Nhật ký / Cảm nhận: mọi khoá (kể cả Ngừng tuyển — nhật ký cũ vẫn trỏ tới),
 * mỗi khoá kèm các đợt của **chính nó** (kể cả đợt đã qua), đợt mới nhất trước.
 */
export async function courseCohortOptions(db: DbOrTx) {
  const [courseRows, cohortRows] = await Promise.all([
    db.select({ id: courses.id, slug: courses.slug, title: courses.title, status: courses.status }).from(courses).orderBy(asc(courses.position)),
    db
      .select({ id: cohorts.id, courseId: cohorts.courseId, code: cohorts.code, startDate: cohorts.startDate })
      .from(cohorts)
      .orderBy(sql`${cohorts.startDate} desc`),
  ])
  return courseRows.map((course) => ({
    ...course,
    cohorts: cohortRows.filter((cohort) => cohort.courseId === course.id).map(({ id, code, startDate }) => ({ id, code, startDate })),
  }))
}

export type CourseCohortOptions = Awaited<ReturnType<typeof courseCohortOptions>>

/** Dòng phụ "Khoá · Đợt" của danh sách Nhật ký và Cảm nhận. Nháp chưa chọn khoá → "Chưa chọn khoá". */
export function courseCohortLabel(options: CourseCohortOptions): (data: { courseId?: string; cohortId?: string }) => string {
  const byId = new Map(options.map((course) => [course.id, course]))
  return ({ courseId, cohortId }) => {
    if (!courseId) return "Chưa chọn khoá"
    const course = byId.get(courseId)
    if (!course) return "Khoá không còn"
    const cohort = course.cohorts.find((c) => c.id === cohortId)
    return cohort ? `${course.title} · ${cohort.code}` : course.title
  }
}
