import { z } from "zod"

import {
  HEADBANNER_ENTITY,
  HEADBANNER_PAGES,
  type HeadbannerPage,
  type HeadbannerSlideValues,
  type HeadbannerValues,
  headbannerPageInfo,
} from "@/lib/db/banner-entities"

import { bannerImage, bannerImageRequired } from "./banner-image"
import { draftText, linkText, requiredText, SLUG_PATTERN } from "./fields"

// Headbanner của một trang (bảng `headbanner_pages` + `headbanner_slides`, #168) — phần dùng được ở client:
// schema zod của form và của Xuất bản, nhãn trường. Đọc/ghi DB: ./headbanner.ts.

export const HEADBANNER_TYPE = HEADBANNER_ENTITY

export type HeadbannerData = HeadbannerValues
export type HeadbannerSlideData = HeadbannerSlideValues

/** Nhiều slide quá thì khách không xem hết vòng tự chuyển (5 giây một slide). */
export const MAX_SLIDES = 8

const PAGES = HEADBANNER_PAGES.map((info) => info.page) as [HeadbannerPage, ...HeadbannerPage[]]

/** Slide mới: đường dẫn ngẫu nhiên, chưa có ảnh. */
export function newSlide(): HeadbannerSlideData {
  return { key: `slide-${crypto.randomUUID().slice(0, 8)}`, image: null, mobileImage: null, alt: "", href: "" }
}

const slideDraft = z.object({
  key: draftText(80),
  image: bannerImage().nullable(),
  mobileImage: bannerImage().nullable(),
  alt: draftText(300),
  href: draftText(500),
})

export const headbannerDraftSchema = z.object({
  page: z.enum(PAGES),
  title: draftText(200),
  slides: z.array(slideDraft).max(MAX_SLIDES, `Tối đa ${MAX_SLIDES} slide.`),
})

const slidePublish = z.object({
  key: z.string().regex(SLUG_PATTERN),
  image: bannerImageRequired("Chọn ảnh máy tính từ Thư viện ảnh."),
  mobileImage: bannerImageRequired("Chọn ảnh điện thoại từ Thư viện ảnh."),
  alt: requiredText(300, "Thiếu mô tả ảnh (alt): ghi đúng chữ in trong ảnh."),
  href: linkText({ required: false }),
})

export const headbannerPublishSchema = z
  .object({
    page: z.enum(PAGES),
    title: z.string().trim().max(200, "Tối đa 200 ký tự."),
    slides: z.array(slidePublish).min(1, "Cần ít nhất một slide.").max(MAX_SLIDES, `Tối đa ${MAX_SLIDES} slide.`),
  })
  .superRefine((data, ctx) => {
    if (headbannerPageInfo(data.page).hiddenTitle && !data.title) {
      ctx.addIssue({ code: "custom", path: ["title"], message: "Nhập tiêu đề ẩn (h1): đúng headline in trong ảnh." })
    }
    const keys = new Set<string>()
    data.slides.forEach((slide, index) => {
      if (keys.has(slide.key)) ctx.addIssue({ code: "custom", path: ["slides", index, "key"], message: "Hai slide trùng nhau." })
      keys.add(slide.key)
    })
  })
  // Trang đã có <h1> thật (Blog) không có h1 ẩn.
  .transform((data) => (headbannerPageInfo(data.page).hiddenTitle ? data : { ...data, title: "" })) satisfies z.ZodType<HeadbannerData>

/** Nhãn trường (hộp xác nhận Xuất bản, Lịch sử). */
export const HEADBANNER_FIELDS: Record<keyof HeadbannerData, string> = {
  page: "Trang",
  title: "Tiêu đề ẩn (h1)",
  slides: "Slide",
}

/** Nhãn của một mục Headbanner, vd "Headbanner · Trang chủ". */
export const headbannerLabel = (page: unknown) =>
  `Headbanner · ${HEADBANNER_PAGES.find((info) => info.page === page)?.label ?? "trang không rõ"}`
