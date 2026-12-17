"use client"

import { Input } from "@/components/ui/input"
import { slugify } from "@/lib/admin/slug"

import { Field } from "./form-field"

/**
 * Đường dẫn (slug). Mục chưa xuất bản: sửa được, có nút gợi ý từ tên. Đã xuất bản:
 * - loại mục có trang riêng trên site (Khoá học, Bài viết — truyền `redirect`): vẫn sửa được; Xuất bản với
 *   đường dẫn mới tự ghi chuyển hướng 308 từ link cũ (#165, lib/db/redirects.ts);
 * - loại mục khác (Danh mục, Trường): khoá lại — slug là ID công khai (ADR-0006).
 */
export function SlugField({
  value,
  onChange,
  source,
  locked,
  redirect,
  error,
}: {
  value: string
  onChange: (slug: string) => void
  /** Tên để gợi ý đường dẫn. */
  source: string
  /** Khoá ô (mục đã xuất bản, loại mục không có chuyển hướng). Bỏ qua khi có `redirect`. */
  locked?: boolean
  /** Mục có trang riêng: slug đang trên site (null = chưa xuất bản) và cách dựng đường dẫn trang. */
  redirect?: { published: string | null; path: (slug: string) => string }
  error?: string
}) {
  const suggestion = slugify(source)
  const isLocked = !redirect && Boolean(locked)
  const published = redirect?.published ?? null
  let hint = "Chữ thường không dấu, số và dấu gạch nối. Không đổi được sau khi xuất bản."
  if (isLocked) hint = "Đường dẫn cố định sau lần Xuất bản đầu, để link cũ không gãy."
  else if (redirect && published === null) hint = "Chữ thường không dấu, số và dấu gạch nối."
  else if (redirect && published !== null && value !== published)
    hint = `Khi Xuất bản, link cũ ${redirect.path(published)} tự chuyển sang ${redirect.path(value || "…")}.`
  else if (redirect) hint = "Đổi đường dẫn thì link cũ tự chuyển sang link mới."
  return (
    <Field name="slug" label="Đường dẫn" error={error} hint={hint}>
      {(control) => (
        <div className="flex gap-2">
          <Input {...control} value={value} readOnly={isLocked} onChange={(e) => onChange(e.target.value)} className={isLocked ? "bg-neutral-100" : undefined} />
          {/* Mục đã xuất bản không gợi ý lại từ tên: đổi đường dẫn phải là chủ ý, không phải một cú bấm. */}
          {!isLocked && published === null && suggestion && suggestion !== value ? (
            <button
              type="button"
              onClick={() => onChange(suggestion)}
              className="shrink-0 rounded-md px-3 text-sm font-medium text-vtn-primary hover:bg-vtn-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
            >
              Lấy từ tên
            </button>
          ) : null}
        </div>
      )}
    </Field>
  )
}
