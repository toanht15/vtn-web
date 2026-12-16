"use client"

import { Input } from "@/components/ui/input"
import { slugify } from "@/lib/admin/slug"

import { Field } from "./form-field"

/**
 * Đường dẫn (slug). Mục chưa xuất bản: sửa được, có nút gợi ý từ tên. Đã xuất bản: khoá lại — slug là ID
 * công khai (ADR-0006), đổi sẽ gãy liên kết.
 */
export function SlugField({
  value,
  onChange,
  source,
  locked,
  error,
}: {
  value: string
  onChange: (slug: string) => void
  /** Tên để gợi ý đường dẫn. */
  source: string
  locked: boolean
  error?: string
}) {
  const suggestion = slugify(source)
  return (
    <Field
      name="slug"
      label="Đường dẫn"
      error={error}
      hint={
        locked
          ? "Đường dẫn cố định sau lần Xuất bản đầu, để link cũ không gãy."
          : "Chữ thường không dấu, số và dấu gạch nối. Không đổi được sau khi xuất bản."
      }
    >
      {(control) => (
        <div className="flex gap-2">
          <Input {...control} value={value} readOnly={locked} onChange={(e) => onChange(e.target.value)} className={locked ? "bg-neutral-100" : undefined} />
          {!locked && suggestion && suggestion !== value ? (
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
