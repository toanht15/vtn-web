import { z } from "zod"

import { REVIEW_ENTITY, type ReviewValues } from "@/lib/db/journal-entities"

import { isIsoDate } from "./course-schema"
import { draftText, requiredText } from "./fields"

// Cảm nhận học viên (bảng `student_reviews`, #167) — phần dùng được ở client. Chỉ đăng khi học viên đã đồng ý
// (CONTEXT.md): chưa tick "Học viên đã đồng ý" thì Lưu nháp được, Xuất bản thì không. Đọc/ghi DB: ./review.ts.

export const REVIEW_TYPE = REVIEW_ENTITY

export type ReviewData = ReviewValues

export const EMPTY_REVIEW: ReviewData = { name: "", job: "", courseId: "", cohortId: "", date: "", text: "", consent: false }

/** Câu báo lỗi khi Xuất bản mà chưa tick đồng ý (E2E dùng lại). */
export const CONSENT_MISSING = "Chỉ Xuất bản được khi học viên đã đồng ý cho VTN đăng cảm nhận này."

const uuidOrEmpty = z.union([z.uuid(), z.literal("")])

export const reviewDraftSchema = z.object({
  name: draftText(80),
  job: draftText(120),
  courseId: uuidOrEmpty,
  cohortId: uuidOrEmpty,
  date: draftText(10),
  text: draftText(1500),
  consent: z.boolean(),
})

export const reviewPublishSchema = z.object({
  name: requiredText(80, "Nhập tên viết tắt, ví dụ Chị N.T.H."),
  job: requiredText(120, "Nhập nghề nghiệp, ví dụ Văn thư trường THCS."),
  courseId: z.uuid("Chọn khoá học."),
  cohortId: z.uuid("Chọn đợt của khoá."),
  date: z.string().refine(isIsoDate, "Nhập ngày học viên gửi cảm nhận."),
  text: requiredText(1500, "Nhập lời cảm nhận."),
  consent: z.boolean().refine((value) => value, CONSENT_MISSING),
}) satisfies z.ZodType<ReviewData>

export const REVIEW_FIELDS: Record<keyof ReviewData, string> = {
  name: "Tên học viên",
  job: "Nghề nghiệp",
  courseId: "Khoá học",
  cohortId: "Đợt",
  date: "Ngày",
  text: "Lời cảm nhận",
  consent: "Học viên đã đồng ý",
}

/** Tên mục trong danh sách, tiêu đề trang, Thư viện ảnh: "Chị N.T.H · Văn thư trường THCS". */
export const reviewLabel = (data: Pick<ReviewData, "name" | "job">) =>
  [data.name.trim(), data.job.trim()].filter(Boolean).join(" · ") || "Cảm nhận chưa có tên"
