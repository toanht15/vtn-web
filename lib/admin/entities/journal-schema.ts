import { z } from "zod"

import { JOURNAL_ENTITY, JOURNAL_TYPES, type JournalPhotoValue, type JournalValues, photoKey } from "@/lib/db/journal-entities"

import { bannerImage } from "./banner-image"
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
  photos: [],
}

const uuidOrEmpty = z.union([z.uuid(), z.literal("")])

const photos = z.array(bannerImage()).max(MAX_JOURNAL_PHOTOS, `Tối đa ${MAX_JOURNAL_PHOTOS} ảnh.`)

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
  photos: photos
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
