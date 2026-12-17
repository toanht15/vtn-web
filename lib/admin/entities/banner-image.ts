import { z } from "zod"

import { type BannerImageValue, STATIC_IMAGE_PATTERN } from "@/lib/db/banner-entities"

// Ảnh của banner (#168): ảnh chọn từ Thư viện ảnh `{ mediaId }`, hoặc ảnh tĩnh có sẵn trong public/ `{ path }`
// (dữ liệu seed — Trang quản trị không gõ được đường dẫn, chỉ giữ hoặc thay bằng ảnh Thư viện). Alt của banner là
// một trường riêng (một câu cho cả ảnh máy tính lẫn ảnh điện thoại), nên không dùng MediaRef.

export type { BannerImageValue }

export const bannerImage = () =>
  z.union([
    z.strictObject({ mediaId: z.uuid() }),
    z.strictObject({ path: z.string().regex(STATIC_IMAGE_PATTERN, "Đường dẫn ảnh không hợp lệ.") }),
  ])

/** Khi Xuất bản: bắt buộc có ảnh; kiểu vẫn `BannerImageValue | null` như dữ liệu form. */
export const bannerImageRequired = (missing: string) =>
  bannerImage()
    .nullable()
    .refine((value) => value !== null, missing)

export const bannerMediaId = (value: BannerImageValue | null): string | null => (value && "mediaId" in value ? value.mediaId : null)
