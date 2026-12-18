import { z } from "zod"

import { JOURNAL_ENTITY, JOURNAL_STATUSES, JOURNAL_TYPES, type JournalPhotoValue, type JournalValues, photoKey } from "@/lib/db/journal-entities"

import { STATIC_IMAGE_PATTERN } from "@/lib/db/banner-entities"

import { isIsoDate } from "./course-schema"
import { draftText, requiredText, slugText } from "./fields"

// Nhật ký lớp học (bảng `class_journal_entries` + `class_journal_photos`, #167) — phần dùng được ở client: schema
// zod của form và của Xuất bản, nhãn trường. Đọc/ghi DB: ./journal.ts. Thuật ngữ: CONTEXT.md → Nhật ký lớp học.

export const JOURNAL_TYPE = JOURNAL_ENTITY

export type JournalData = JournalValues
export type JournalPhoto = JournalPhotoValue

/** Bộ ảnh lớn quá thì trang nhật ký nặng; Fanpage thường 5–20 ảnh một bài. */
export const MAX_JOURNAL_PHOTOS = 40

const BODY_MAX = 20_000

export const EMPTY_JOURNAL: JournalData = {
  slug: "",
  title: "",
  type: "",
  courseId: "",
  cohortId: "",
  date: "",
  place: "",
  mode: "",
  students: 0,
  certificate: "",
  body: "",
  status: "dang_hien",
  photos: [],
}

const uuidOrEmpty = z.union([z.uuid(), z.literal("")])

/** Lỗi ở ảnh Thư viện chưa có alt khi Xuất bản (ô alt của đúng ảnh đó: `photos.<i>.alt`). */
export const PHOTO_ALT_MISSING = "Nhập mô tả ảnh (alt) — người dùng trình đọc màn hình và Google nghe/đọc câu này."

const ALT_MAX = 300

// Nháp cũ (trước #197) chưa có `alt`: coi như trống.
const draftAlt = z.string().max(ALT_MAX, `Tối đa ${ALT_MAX} ký tự.`).default("")
const draftPhoto = z.union([
  z.strictObject({ mediaId: z.uuid(), alt: draftAlt }),
  z.strictObject({ path: z.string().regex(STATIC_IMAGE_PATTERN, "Đường dẫn ảnh không hợp lệ."), alt: draftAlt }),
])
// Ảnh Thư viện bắt buộc có alt; ảnh tĩnh của seed để trống được (site dùng alt mặc định).
const publishPhoto = z.union([
  z.strictObject({ mediaId: z.uuid(), alt: z.string().trim().min(1, PHOTO_ALT_MISSING).max(ALT_MAX, `Tối đa ${ALT_MAX} ký tự.`) }),
  z.strictObject({ path: z.string().regex(STATIC_IMAGE_PATTERN, "Đường dẫn ảnh không hợp lệ."), alt: z.string().trim().max(ALT_MAX).default("") }),
])

const photos = z.array(draftPhoto).max(MAX_JOURNAL_PHOTOS, `Tối đa ${MAX_JOURNAL_PHOTOS} ảnh.`)

export const journalDraftSchema = z.object({
  slug: draftText(80),
  title: draftText(200),
  type: z.union([z.enum(JOURNAL_TYPES), z.literal("")]),
  courseId: uuidOrEmpty,
  cohortId: uuidOrEmpty,
  date: draftText(10),
  place: draftText(200),
  mode: draftText(200),
  students: z.number().int().min(0).max(100_000),
  certificate: draftText(300),
  body: draftText(BODY_MAX),
  status: z.enum(JOURNAL_STATUSES),
  photos,
})

export const journalPublishSchema = z.object({
  slug: slugText(),
  title: requiredText(200, "Nhập tiêu đề nhật ký."),
  type: z.enum(JOURNAL_TYPES, "Chọn loại nhật ký."),
  courseId: z.uuid("Chọn khoá học."),
  cohortId: z.uuid("Chọn đợt của khoá."),
  date: z.string().refine(isIsoDate, "Nhập ngày diễn ra."),
  place: requiredText(200, "Nhập địa điểm, ví dụ TP. Hồ Chí Minh."),
  mode: requiredText(200, "Nhập hình thức học, ví dụ Trực tuyến qua Google Meet."),
  students: z.number("Nhập số học viên.").int("Số học viên là số nguyên.").min(0, "Số học viên không âm.").max(100_000),
  certificate: requiredText(300, "Nhập chứng chỉ học viên nhận."),
  body: requiredText(BODY_MAX, "Nhập nội dung nhật ký."),
  status: z.enum(JOURNAL_STATUSES),
  photos: z
    .array(publishPhoto)
    .max(MAX_JOURNAL_PHOTOS, `Tối đa ${MAX_JOURNAL_PHOTOS} ảnh.`)
    .min(1, "Chọn ít nhất một ảnh từ Thư viện ảnh.")
    .refine((list) => new Set(list.map(photoKey)).size === list.length, "Một ảnh có hai lần trong bộ ảnh. Bỏ bớt một."),
}) satisfies z.ZodType<JournalData>

/** Nhãn trường (hộp xác nhận Xuất bản, tab Lịch sử). */
export const JOURNAL_FIELDS: Record<keyof JournalData, string> = {
  title: "Tiêu đề",
  slug: "Đường dẫn",
  type: "Loại",
  courseId: "Khoá học",
  cohortId: "Đợt",
  date: "Ngày diễn ra",
  place: "Địa điểm",
  mode: "Hình thức học",
  students: "Số học viên",
  certificate: "Chứng chỉ",
  body: "Nội dung",
  status: "Trạng thái trên site",
  photos: "Bộ ảnh",
}

/** Bộ ảnh: chuyển ảnh ở `from` tới vị trí `to` (kéo thả, nút Lên / Xuống). Vị trí sai → giữ nguyên. */
export function movePhoto<T>(list: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return [...list]
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}
