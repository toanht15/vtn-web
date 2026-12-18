// Nhật ký lớp học và Cảm nhận học viên như các loại mục của Nháp / Xuất bản (#167): tên loại mục, dữ liệu form,
// cách đổi dữ liệu form thành cột bảng typed — dùng chung cho Xuất bản (lib/admin/entities/journal.ts,
// review.ts) và Xem trước (`journalOverlay`, `overlayJournalPhotos`, `overlayReviews` trong readClassJournal).
// Site không import khu admin, nên phần dùng chung nằm ở đây. Chỉ có hàm thuần: form client import được.
import type { ClassJournalType } from "@/lib/types"

import { type BannerImageValue, draftImage, imageColumns, imageValue } from "./banner-entities"
import { draftText, type PreviewDraft, type RowOverlay } from "./draft-overlay"
import type * as s from "./schema"

export const JOURNAL_ENTITY = "journal"
export const REVIEW_ENTITY = "review"

/** Bốn loại Nhật ký lớp học — giống enum `class_journal_type` (lib/db/schema.ts), CONTEXT.md. */
export const JOURNAL_TYPES = ["Khai giảng", "Bế giảng", "Trao chứng chỉ", "Buổi học"] as const satisfies readonly ClassJournalType[]

/**
 * Một ảnh của bộ ảnh: ảnh Thư viện `{ mediaId }` hoặc ảnh tĩnh có sẵn trong public/ `{ path }` (dữ liệu seed), kèm
 * `alt` riêng của ảnh đó (#197). Ảnh Thư viện bắt buộc có alt khi Xuất bản; ảnh seed để trống thì site dùng alt mặc
 * định "<tiêu đề> — ảnh N" (`journalPhotoAlt`, lib/class-journal.ts).
 */
export type JournalPhotoValue = BannerImageValue & { alt: string }

/** Nhật ký đang hiện trên site, hoặc đã Gỡ xuống (rời site, nội dung còn trong Trang quản trị — D18, #197). */
export type JournalStatusValue = "dang_hien" | "go_xuong"
export const JOURNAL_STATUSES = ["dang_hien", "go_xuong"] as const satisfies readonly JournalStatusValue[]

/** Dữ liệu form của một Nhật ký lớp học. `courseId` / `cohortId`: uuid; đợt phải thuộc đúng khoá (FK ghép). */
export type JournalValues = {
  slug: string
  title: string
  /** Rỗng = chưa chọn (chỉ có ở nháp). */
  type: ClassJournalType | ""
  courseId: string
  cohortId: string
  /** YYYY-MM-DD */
  date: string
  place: string
  /** Hình thức học, vd "Trực tuyến qua Google Meet". */
  mode: string
  students: number
  certificate: string
  /** Markdown. */
  body: string
  /** `go_xuong` = Gỡ xuống: rời mọi chỗ trên site sau khi Xuất bản. */
  status: JournalStatusValue
  /** Bộ ảnh, theo thứ tự hiện trên site. */
  photos: JournalPhotoValue[]
}

/** Dữ liệu form của một Cảm nhận học viên. */
export type ReviewValues = {
  /** Tên viết tắt, vd "Chị N.T.H". */
  name: string
  job: string
  courseId: string
  cohortId: string
  /** YYYY-MM-DD */
  date: string
  text: string
  /** Học viên đã đồng ý đăng — bắt buộc để Xuất bản (CHECK `student_reviews_consent_given`). */
  consent: boolean
}

type EntryRow = typeof s.classJournalEntries.$inferSelect
type PhotoRow = typeof s.classJournalPhotos.$inferSelect
type ReviewRow = typeof s.studentReviews.$inferSelect

/** Cột bảng `class_journal_entries` (trừ `id`, `position`). Chỉ gọi với dữ liệu đã qua schema Xuất bản. */
export const journalColumns = (data: JournalValues) => ({
  slug: data.slug,
  title: data.title,
  type: data.type as ClassJournalType,
  courseId: data.courseId,
  cohortId: data.cohortId,
  date: data.date,
  place: data.place,
  mode: data.mode,
  students: data.students,
  certificate: data.certificate,
  body: data.body,
  status: data.status,
})

/** Dòng `class_journal_photos` của bộ ảnh, `position` theo thứ tự trên form. */
export const journalPhotoColumns = (entryId: string, photos: readonly JournalPhotoValue[]) =>
  photos.map((photo, position) => {
    const { path, mediaId } = imageColumns(photo)
    return { entryId, src: path, mediaId, alt: photo.alt.trim(), position }
  })

export const toJournalPhotoValue = (row: Pick<PhotoRow, "src" | "mediaId" | "alt">): JournalPhotoValue | null => {
  const image = imageValue(row.src, row.mediaId)
  return image ? { ...image, alt: row.alt } : null
}

/** Khoá để so / phân biệt một ảnh trong bộ ảnh (một ảnh không được có hai lần). */
export const photoKey = (photo: JournalPhotoValue) => ("mediaId" in photo ? `media:${photo.mediaId}` : `path:${photo.path}`)

/** Cột bảng `student_reviews` (trừ `id`, `position`). */
export const reviewColumns = (data: ReviewValues) => ({
  name: data.name,
  job: data.job,
  courseId: data.courseId,
  cohortId: data.cohortId,
  date: data.date,
  text: data.text,
  consent: data.consent,
})

// ── Xem trước ────────────────────────────────────────────────────────────

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const draftUuid = (value: unknown, fallback: string | undefined) => (typeof value === "string" && UUID.test(value) ? value : fallback)
const draftDate = (value: unknown, fallback: string | undefined) => (typeof value === "string" && ISO_DATE.test(value) ? value : fallback)
const draftString = (value: unknown, fallback: string) => (typeof value === "string" ? value.trim() : fallback)
const isJournalType = (value: unknown): value is ClassJournalType => JOURNAL_TYPES.includes(value as ClassJournalType)

/**
 * Xem trước: nháp Nhật ký lớp học chồng lên dòng `class_journal_entries`. Thiếu đường dẫn / tiêu đề / loại /
 * khoá / đợt / ngày → bỏ qua (giữ bản đang chạy). Đợt không thuộc khoá: readClassJournal bỏ dòng đó.
 */
export const journalOverlay: RowOverlay<EntryRow> = {
  entityType: JOURNAL_ENTITY,
  toRow(data, current) {
    const slug = draftText(data.slug, current?.slug)
    const title = draftText(data.title, current?.title)
    const type = isJournalType(data.type) ? data.type : current?.type
    const courseId = draftUuid(data.courseId, current?.courseId)
    const cohortId = draftUuid(data.cohortId, current?.cohortId)
    const date = draftDate(data.date, current?.date)
    if (!slug || !title || !type || !courseId || !cohortId || !date) return null
    return {
      slug,
      title,
      type,
      courseId,
      cohortId,
      date,
      place: draftString(data.place, current?.place ?? ""),
      mode: draftString(data.mode, current?.mode ?? ""),
      students: Number.isInteger(data.students) && (data.students as number) >= 0 ? (data.students as number) : (current?.students ?? 0),
      certificate: draftString(data.certificate, current?.certificate ?? ""),
      body: typeof data.body === "string" ? data.body : (current?.body ?? ""),
      status: data.status === "go_xuong" || data.status === "dang_hien" ? data.status : (current?.status ?? "dang_hien"),
    }
  },
}

/** Xem trước: bộ ảnh trong nháp Nhật ký thay toàn bộ ảnh của nhật ký đó. Ảnh sai hình dạng bị bỏ qua. */
export function overlayJournalPhotos(rows: PhotoRow[], drafts: readonly PreviewDraft[]): PhotoRow[] {
  const replaced = new Map<string, PhotoRow[]>()
  for (const draft of drafts) {
    if (draft.entityType !== JOURNAL_ENTITY || !Array.isArray(draft.data.photos)) continue
    const photos = draft.data.photos.flatMap((value) => {
      const photo = draftImage(value)
      const alt = (value as { alt?: unknown }).alt
      return photo ? [{ ...photo, alt: typeof alt === "string" ? alt : "" }] : []
    })
    replaced.set(
      draft.entityId,
      journalPhotoColumns(draft.entityId, photos).map((row) => ({ ...row, id: `${draft.entityId}-${row.position}` })),
    )
  }
  if (!replaced.size) return rows
  return [...rows.filter((row) => !replaced.has(row.entryId)), ...[...replaced.values()].flat()]
}

/**
 * Xem trước: nháp Cảm nhận học viên chồng lên dòng `student_reviews` (bảng không có đường dẫn nên không dùng
 * `overlayRows`). Nháp chưa đủ để hiện — hoặc **học viên chưa đồng ý** (không Xuất bản được) — thì giữ bản
 * đang chạy / không thêm.
 */
export function overlayReviews(rows: ReviewRow[], drafts: readonly PreviewDraft[]): ReviewRow[] {
  const mine = drafts.filter((draft) => draft.entityType === REVIEW_ENTITY)
  if (!mine.length) return rows
  const toRow = (data: Record<string, unknown>, current: ReviewRow | undefined): Omit<ReviewRow, "id" | "position"> | null => {
    const name = draftText(data.name, current?.name)
    const text = draftText(data.text, current?.text)
    const courseId = draftUuid(data.courseId, current?.courseId)
    const cohortId = draftUuid(data.cohortId, current?.cohortId)
    const date = draftDate(data.date, current?.date)
    if (!name || !text || !courseId || !cohortId || !date || data.consent !== true) return null
    return { name, text, courseId, cohortId, date, job: draftString(data.job, current?.job ?? ""), consent: true }
  }
  const byId = new Map(mine.map((draft) => [draft.entityId, draft.data]))
  const result = rows.map((row) => {
    const data = byId.get(row.id)
    const values = data ? toRow(data, row) : null
    return values ? { ...row, ...values } : row
  })
  let position = rows.reduce((max, row) => Math.max(max, row.position), -1)
  const known = new Set(rows.map((row) => row.id))
  for (const draft of mine) {
    if (known.has(draft.entityId)) continue
    const values = toRow(draft.data, undefined)
    if (values) result.push({ ...values, id: draft.entityId, position: ++position })
  }
  return result
}
