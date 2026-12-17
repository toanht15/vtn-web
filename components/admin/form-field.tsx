"use client"

import { type ReactNode, useId } from "react"

import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

// Trường form của Trang quản trị (docs/admin-ui.md §4, §7): nhãn trên ô, gợi ý xám dưới ô nói hậu quả,
// lỗi đỏ dưới ô. Ô nhận id + aria-* qua render prop để đọc đúng bằng trình đọc màn hình.

type ControlProps = { id: string; name: string; "aria-invalid"?: true; "aria-describedby"?: string }

export function Field({
  name,
  label,
  hint,
  error,
  children,
}: {
  name: string
  label: string
  hint?: ReactNode
  error?: string
  children: (props: ControlProps) => ReactNode
}) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-vtn-ink">
        {label}
      </Label>
      {children({
        id,
        name,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": [errorId, hintId].filter(Boolean).join(" ") || undefined,
      })}
      {error ? (
        <p id={errorId} className="text-xs font-medium text-vtn-accent-ink">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-xs text-neutral-500">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/** Checkbox hai dòng: dòng đậm là việc, dòng xám là hậu quả. */
export function CheckboxField({
  name,
  label,
  hint,
  checked,
  onChange,
  error,
}: {
  name: string
  label: string
  hint: string
  checked: boolean
  onChange: (checked: boolean) => void
  error?: string
}) {
  const id = useId()
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-describedby={`${id}-hint`}
          aria-invalid={error ? true : undefined}
          className="mt-0.5 size-4 shrink-0 accent-vtn-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary focus-visible:ring-offset-2"
        />
        <div>
          <label htmlFor={id} className="text-sm font-medium text-vtn-ink">
            {label}
          </label>
          <p id={`${id}-hint`} className="text-xs text-neutral-500">
            {hint}
          </p>
        </div>
      </div>
      {error ? <p className="mt-1 text-xs font-medium text-vtn-accent-ink">{error}</p> : null}
    </div>
  )
}

/** Thẻ trắng một cột chứa các trường. */
export function FormCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("space-y-6 rounded-xl border border-neutral-200 bg-white p-6", className)}>{children}</div>
}

/** Lỗi chung: khung đỏ đầu form. */
export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div role="alert" className="mb-6 rounded-lg border border-vtn-accent/40 bg-vtn-accent/5 px-4 py-3 text-sm font-medium text-vtn-accent-ink">
      {message}
    </div>
  )
}
