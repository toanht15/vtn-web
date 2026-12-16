import { z } from "zod"

import { CATEGORY_ENTITY, type CategoryValues } from "@/lib/db/catalog-entities"

import { draftText, multilineText, requiredText, slugText } from "./fields"

// Danh mục (Category, bảng `categories`) — phần dùng được ở client: schema zod của form và của Xuất bản,
// nhãn trường. Đọc/ghi DB: ./category.ts.

export const CATEGORY_TYPE = CATEGORY_ENTITY

export type CategoryData = CategoryValues

export const EMPTY_CATEGORY: CategoryData = { slug: "", label: "", shortLabel: "", listed: true }

export const categoryDraftSchema = z.object({
  slug: draftText(80),
  label: draftText(120),
  shortLabel: draftText(120),
  listed: z.boolean(),
})

export const categoryPublishSchema = z.object({
  slug: slugText(),
  label: requiredText(120, "Nhập tên danh mục."),
  /** Bỏ trống → thanh danh mục dùng Tên danh mục. */
  shortLabel: multilineText({ maxLines: 3, maxLineLength: 24 }),
  listed: z.boolean(),
}) satisfies z.ZodType<CategoryData>

/** Nhãn trường (hộp xác nhận Xuất bản liệt kê trường đổi bằng nhãn này). */
export const CATEGORY_FIELDS: Record<keyof CategoryData, string> = {
  label: "Tên danh mục",
  slug: "Đường dẫn",
  shortLabel: "Tên trên thanh danh mục",
  listed: "Hiện trên thanh danh mục",
}
