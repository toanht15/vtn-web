import { z } from "zod"

// Trường form dùng chung cho các loại mục của Trang quản trị. Client và Server Action import cùng file
// (schema zod dùng chung cho form và Xuất bản — #161). Câu báo lỗi nói việc người dùng làm được
// (docs/admin-ui.md §7).

/** Giống CHECK `*_slug_format` trong lib/db/schema.ts. */
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

/** Chuỗi khi Lưu nháp: chỉ chặn sai kiểu / quá dài. */
export const draftText = (max: number) => z.string().max(max, `Tối đa ${max} ký tự.`)

/** Chuỗi bắt buộc khi Xuất bản (cắt khoảng trắng hai đầu). */
export const requiredText = (max: number, missing: string) =>
  z.string().trim().min(1, missing).max(max, `Tối đa ${max} ký tự.`)

/** Đường dẫn (slug) khi Xuất bản. */
export const slugText = () =>
  z
    .string()
    .trim()
    .min(1, "Nhập đường dẫn.")
    .max(80, "Tối đa 80 ký tự.")
    .regex(SLUG_PATTERN, "Chỉ dùng chữ thường không dấu, số và dấu gạch nối, ví dụ van-thu-luu-tru.")

/**
 * Tên chia dòng sẵn (Tên ngắn của Danh mục / Trường): mỗi dòng cắt khoảng trắng, "\r\n" → "\n", không
 * có dòng trống, tối đa `maxLines` dòng.
 */
export const multilineText = ({ maxLines, maxLineLength }: { maxLines: number; maxLineLength: number }) =>
  z
    .string()
    .transform((value) =>
      value
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((line) => line.trim())
        .join("\n")
        .trim(),
    )
    .refine((value) => !value.includes("\n\n"), "Bỏ dòng trống ở giữa.")
    .refine((value) => value.split("\n").length <= maxLines, `Tối đa ${maxLines} dòng.`)
    .refine((value) => value.split("\n").every((line) => line.length <= maxLineLength), `Mỗi dòng tối đa ${maxLineLength} ký tự.`)

/** Link bấm vào (banner): trang của site `/…` hoặc địa chỉ `https://…`. `required: false` → cho phép bỏ trống. */
export const linkText = ({ required }: { required: boolean }) =>
  z
    .string()
    .trim()
    .max(500, "Tối đa 500 ký tự.")
    .refine((value) => !required || value !== "", "Nhập link, ví dụ /khoa-hoc.")
    .refine(
      (value) => value === "" || /^\/(?!\/)\S*$/.test(value) || /^https?:\/\/[^\s/]+\S*$/.test(value),
      "Link bắt đầu bằng / (một trang của site, ví dụ /khoa-hoc) hoặc https://",
    )
