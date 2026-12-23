"use client"

import { useId } from "react"

import { cn } from "@/lib/utils"

/** Chọn một trong vài lựa chọn, mỗi lựa chọn hai dòng: dòng đậm là việc, dòng xám là hậu quả (như CheckboxField). */
export function RadioCards<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
  disabled,
  error,
}: {
  name: string
  label: string
  options: readonly { value: T; label: string; hint: string }[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
  error?: string
}) {
  const id = useId()
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-2 text-[15px] leading-snug font-bold">{label}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const selected = value === option.value
          const optionId = `${id}-${option.value}`
          return (
            <div
              key={option.value}
              className={cn("relative flex items-start gap-3.5 rounded-[18px] border px-4.5 py-4", selected ? "border-ad-p bg-ad-s2" : "border-ad-ln")}
            >
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                aria-describedby={`${optionId}-hint`}
                className="relative z-1 mt-px size-5 shrink-0 accent-ad-p"
              />
              <div>
                <label htmlFor={optionId} className="cursor-pointer font-bold after:absolute after:inset-0">
                  {option.label}
                </label>
                <p id={`${optionId}-hint`} className="text-sm text-ad-m">
                  {option.hint}
                </p>
              </div>
            </div>
          )
        })}
      </div>
      {error ? <p className="mt-1.5 text-sm font-medium text-ad-red">{error}</p> : null}
    </fieldset>
  )
}
