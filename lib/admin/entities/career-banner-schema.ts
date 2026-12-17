import { z } from "zod"

import { CAREER_BANNER_ENTITY, type CareerBannerValues, DEFAULT_TEXT_SCALE } from "@/lib/db/banner-entities"

import { bannerImage, bannerImageRequired } from "./banner-image"
import { draftText, linkText, multilineText } from "./fields"

// Banner nghề nghiệp (HOME-07, bảng `career_banners`, #168) — phần dùng được ở client. Hai chế độ (CONTEXT.md →
// Banner nghề nghiệp): "Hình + chữ" (`text`) và "Chỉ hình" (`image`). Đọc/ghi DB: ./career-banner.ts.

export const CAREER_BANNER_TYPE = CAREER_BANNER_ENTITY

export type CareerBannerData = CareerBannerValues

/** Cỡ chữ cho phép (%), giống CHECK `career_banners_*_scale_range`. */
export const TEXT_SCALE_MIN = 70
export const TEXT_SCALE_MAX = 140

const scale = () => z.number().int().min(TEXT_SCALE_MIN, `Từ ${TEXT_SCALE_MIN}%.`).max(TEXT_SCALE_MAX, `Tối đa ${TEXT_SCALE_MAX}%.`)

export const careerBannerDraftSchema = z.object({
  mode: z.enum(["text", "image"]),
  href: draftText(500),
  image: bannerImage().nullable(),
  mobileImage: bannerImage().nullable(),
  label: draftText(80),
  title: draftText(160),
  labelScale: scale(),
  titleScale: scale(),
  alt: draftText(300),
})

export const careerBannerPublishSchema = z
  .object({
    mode: z.enum(["text", "image"]),
    href: linkText({ required: true }),
    image: bannerImageRequired("Chọn ảnh máy tính từ Thư viện ảnh."),
    mobileImage: bannerImageRequired("Chọn ảnh điện thoại từ Thư viện ảnh."),
    label: z.string().trim().max(60, "Tối đa 60 ký tự."),
    title: multilineText({ maxLines: 2, maxLineLength: 40 }),
    labelScale: scale(),
    titleScale: scale(),
    alt: z.string().trim().max(300, "Tối đa 300 ký tự."),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "text") {
      if (!data.label) ctx.addIssue({ code: "custom", path: ["label"], message: "Nhập nhãn nhỏ phía trên tiêu đề." })
      if (!data.title) ctx.addIssue({ code: "custom", path: ["title"], message: "Nhập tiêu đề (tối đa 2 dòng)." })
    } else if (!data.alt) {
      ctx.addIssue({ code: "custom", path: ["alt"], message: "Thiếu mô tả ảnh (alt): ghi đúng chữ in trong ảnh." })
    }
  })
  // Chỉ giữ trường của chế độ đang chọn (DB: CHECK `career_banners_mode_fields`).
  .transform((data) =>
    data.mode === "text"
      ? { ...data, alt: "" }
      : { ...data, label: "", title: "", labelScale: DEFAULT_TEXT_SCALE, titleScale: DEFAULT_TEXT_SCALE },
  ) satisfies z.ZodType<CareerBannerData>

export const CAREER_BANNER_FIELDS: Record<keyof CareerBannerData, string> = {
  mode: "Chế độ",
  href: "Link",
  image: "Ảnh máy tính",
  mobileImage: "Ảnh điện thoại",
  label: "Nhãn",
  title: "Tiêu đề",
  labelScale: "Cỡ nhãn",
  titleScale: "Cỡ tiêu đề",
  alt: "Mô tả ảnh (alt)",
}

export const CAREER_BANNER_LABEL = "Banner nghề nghiệp"
