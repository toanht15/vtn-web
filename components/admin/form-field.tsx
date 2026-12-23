"use client"

import { AlertTriangle } from "lucide-react"
import { type ReactNode, useId } from "react"

import { Label } from "@/lib/admin-kit/ui/label"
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
    <div className="space-y-2">
      <Label htmlFor={id} className="block">
        {label}
      </Label>
      {children({
        id,
        name,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": [errorId, hintId].filter(Boolean).join(" ") || undefined,
      })}
      {error ? (
        <p id={errorId} className="text-sm font-medium text-ad-red">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-sm text-ad-m">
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
      <div className="relative flex items-start gap-3.5 rounded-[18px] bg-ad-s2 px-4.5 py-4">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-describedby={`${id}-hint`}
          aria-invalid={error ? true : undefined}
          className="relative z-1 mt-px size-5 shrink-0 accent-ad-p"
        />
        <div>
          <label htmlFor={id} className="font-bold after:absolute after:inset-0">
            {label}
          </label>
          <p id={`${id}-hint`} className="text-sm text-ad-m">
            {hint}
          </p>
        </div>
      </div>
      {error ? <p className="mt-1.5 text-sm font-medium text-ad-red">{error}</p> : null}
    </div>
  )
}

/** Ô trắng một cột chứa các trường. */
export function FormCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("space-y-6 rounded-3xl bg-ad-s p-5 sm:p-7.5", className)}>{children}</div>
}

/** Khung báo mục đang (hoặc sắp) không hiện cho khách: Ngừng tuyển, Gỡ xuống. */
export function OffSiteNotice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-[18px] bg-ad-s px-5 py-4 font-medium text-ad-red">
      {children}
    </p>
  )
}

/** Lỗi chung: khung đỏ đầu form. */
export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-[18px] border border-ad-red/40 bg-ad-s px-4.5 py-3.5 font-medium text-ad-red">
      <AlertTriangle aria-hidden className="mt-0.5 size-4.5 shrink-0" />
      {message}
    </div>
  )
}
