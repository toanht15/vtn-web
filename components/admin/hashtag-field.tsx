"use client"

import { X } from "lucide-react"
import { useId, useState } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { normalizeHashtag } from "@/lib/db/blog-entity"

// Hashtag của Bài viết (#166): gõ rồi Enter (hoặc dấu phẩy / khoảng trắng) để gắn, nút × để bỏ. Hashtag được
// chuẩn hoá ngay khi gắn (bỏ #, bỏ dấu, chữ thường) — đúng dạng lưu trong DB và hiện trên site (#nvsp).

export function HashtagField({
  label,
  value,
  onChange,
  max,
  hint,
  error,
}: {
  label: string
  value: string[]
  onChange(tags: string[]): void
  max: number
  hint?: string
  error?: string
}) {
  const id = useId()
  const [text, setText] = useState("")
  const hintId = `${id}-hint`
  const errorId = `${id}-error`

  function commit(raw: string) {
    const tags = raw.split(/[\s,]+/).map(normalizeHashtag).filter(Boolean)
    const next = [...value]
    for (const tag of tags) if (!next.includes(tag) && next.length < max) next.push(tag)
    if (next.length !== value.length) onChange(next)
    setText("")
  }

  return (
    <div className="space-y-1.5" data-field="hashtags">
      <Label htmlFor={id} className="text-sm font-medium text-vtn-ink">
        {label}
      </Label>
      {value.length ? (
        <ul aria-label="Hashtag đã gắn" className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <li key={tag} className="flex items-center gap-1 rounded-full border border-vtn-primary/40 bg-white py-1 pl-3 pr-1 text-sm text-vtn-primary">
              #{tag}
              <button
                type="button"
                onClick={() => onChange(value.filter((item) => item !== tag))}
                aria-label={`Bỏ hashtag #${tag}`}
                className="flex size-6 items-center justify-center rounded-full hover:bg-vtn-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <Input
        id={id}
        value={text}
        disabled={value.length >= max}
        placeholder={value.length >= max ? `Đã đủ ${max} hashtag` : "Gõ hashtag rồi Enter, vd nvsp"}
        aria-invalid={error ? true : undefined}
        aria-describedby={[error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined}
        onChange={(event) => {
          const next = event.target.value
          if (/[\s,]$/.test(next)) commit(next)
          else setText(next)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            commit(text)
          } else if (event.key === "Backspace" && !text && value.length) {
            onChange(value.slice(0, -1))
          }
        }}
        onBlur={() => text && commit(text)}
      />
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
