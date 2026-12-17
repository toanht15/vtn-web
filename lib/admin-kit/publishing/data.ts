// Hàm thuần dùng ở cả form (client) lẫn Server Action: so dữ liệu, liệt kê trường đổi, lỗi zod → lỗi theo trường.
import type { z } from "zod"

import type { EntityData, FieldErrors } from "./types"

/** Chuỗi JSON với khoá đã sắp xếp: hai object cùng nội dung → cùng chuỗi, bất kể thứ tự khoá. */
function stableJson(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)))
      : v,
  )
}

export function sameData(a: unknown, b: unknown): boolean {
  return stableJson(a) === stableJson(b)
}

/** Tên các trường khác nhau giữa hai bản (theo thứ tự khoá của `after`). `before` null = mục mới: mọi trường. */
export function changedFields(before: EntityData | null, after: EntityData): string[] {
  const keys = [...new Set([...Object.keys(after), ...Object.keys(before ?? {})])]
  if (!before) return keys
  return keys.filter((key) => !sameData(before[key], after[key]))
}

/**
 * Lỗi zod → lỗi theo trường (câu đầu tiên của mỗi trường). Lỗi không gắn trường nào → khoá `""`. Lỗi nằm sâu
 * trong một trường (danh sách con, vd `slides[1].alt`) có thêm khoá đầy đủ `slides.1.alt` để form báo đúng
 * dòng; khoá `slides` vẫn có để đánh dấu tab.
 */
export function zodFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {}
  for (const issue of error.issues) {
    const key = issue.path.length ? String(issue.path[0]) : ""
    errors[key] ??= issue.message
    if (issue.path.length > 1) errors[issue.path.map(String).join(".")] ??= issue.message
  }
  return errors
}

/** Validate bằng schema; trả về dữ liệu đã chuẩn hoá hoặc lỗi theo trường. */
export function validate<T>(schema: z.ZodType<T>, data: unknown): { ok: true; data: T } | { ok: false; errors: FieldErrors } {
  const parsed = schema.safeParse(data)
  return parsed.success ? { ok: true, data: parsed.data } : { ok: false, errors: zodFieldErrors(parsed.error) }
}
