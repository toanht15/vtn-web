import { z } from "zod"

import type { MediaRef } from "@/lib/admin-kit/ui/media-picker"

import { draftText } from "./fields"

// Trường ảnh trong dữ liệu một loại mục (#162): `{ mediaId, alt }` (MediaRef) hoặc null. Dùng với
// <MediaField> (components/admin/media-field.tsx). Cách dùng đủ: docs/admin.md → Thư viện ảnh.

export type { MediaRef }

/** Khi Lưu nháp: đúng kiểu, alt không quá dài; cho phép chưa chọn ảnh, alt trống. */
export const mediaRefDraft = () => z.object({ mediaId: z.uuid(), alt: draftText(300) }).nullable()

const ref = (missingAlt: string) =>
  z.object({
    mediaId: z.uuid("Chọn ảnh từ Thư viện ảnh."),
    alt: z.string().trim().min(1, missingAlt).max(300, "Tối đa 300 ký tự."),
  })

/**
 * Khi Xuất bản: bắt buộc có ảnh và alt. Kiểu vẫn là `MediaRef | null` (cùng hình dạng với dữ liệu form);
 * null bị từ chối bằng câu `missing`.
 */
export const mediaRefRequired = ({ missing = "Chọn ảnh từ Thư viện ảnh.", missingAlt = "Thiếu mô tả ảnh (alt)." } = {}) =>
  ref(missingAlt)
    .nullable()
    .refine((value) => value !== null, missing)

/** Khi Xuất bản: ảnh không bắt buộc, nhưng đã chọn thì phải có alt. */
export const mediaRefOptional = ({ missingAlt = "Thiếu mô tả ảnh (alt)." } = {}) => ref(missingAlt).nullable()
