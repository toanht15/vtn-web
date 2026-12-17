import { z } from "zod"

import { LEGAL_DOCUMENT_ENTITY, type LegalDocumentValues, PRIVACY_POLICY_SLUG } from "@/lib/db/settings-entities"

import { draftText, requiredText } from "./fields"

// Trang Pháp lý (Chính sách bảo mật, Điều khoản sử dụng — bảng `legal_documents`, #169) — phần dùng được ở client.
// Chỉ Quản trị viên sửa (quyền `legal.edit`). Đường dẫn cố định; ngày cập nhật không có trên form: Xuất bản tự đặt
// thành hôm nay khi nội dung đổi (`legalUpdatedAt`, lib/db/settings-entities.ts). Đọc/ghi DB: ./legal-document.ts.

export const LEGAL_DOCUMENT_TYPE = LEGAL_DOCUMENT_ENTITY
export { PRIVACY_POLICY_SLUG }

export type LegalDocumentData = LegalDocumentValues

/** Văn bản Markdown dài nhất cho phép (Chính sách bảo mật hiện ~10 nghìn ký tự). */
const MAX_BODY = 100_000

export const legalDocumentDraftSchema = z.object({
  slug: draftText(80),
  title: draftText(120),
  summary: draftText(300),
  body: draftText(MAX_BODY),
})

export const legalDocumentPublishSchema = z.object({
  slug: z.string(),
  title: requiredText(120, "Nhập tiêu đề trang."),
  summary: requiredText(300, "Nhập một câu tóm tắt (mô tả trang trên Google)."),
  body: requiredText(MAX_BODY, "Nhập nội dung."),
}) satisfies z.ZodType<LegalDocumentData>

export const LEGAL_DOCUMENT_FIELDS: Record<keyof LegalDocumentData, string> = {
  slug: "Đường dẫn",
  title: "Tiêu đề",
  summary: "Tóm tắt",
  body: "Nội dung",
}
