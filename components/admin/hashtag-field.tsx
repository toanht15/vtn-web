"use client"

import { X } from "lucide-react"
import { useState } from "react"

import { Input } from "@/lib/admin-kit/ui/input"
import { normalizeHashtag } from "@/lib/db/blog-entity"

import { Field } from "./form-field"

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
  const [text, setText] = useState("")

  function commit(raw: string) {
    const tags = raw.split(/[\s,]+/).map(normalizeHashtag).filter(Boolean)
    const next = [...value]
    for (const tag of tags) if (!next.includes(tag) && next.length < max) next.push(tag)
    if (next.length !== value.length) onChange(next)
    setText("")
  }

  return (
    <Field name="hashtags" label={label} hint={hint} error={error}>
      {(control) => (
        <>
          {value.length ? (
            <ul aria-label="Hashtag đã gắn" className="flex flex-wrap gap-2">
              {value.map((tag) => (
                <li key={tag} className="flex h-11 max-w-full items-center rounded-full bg-ad-soft pl-4 font-medium text-ad-a">
                  <span className="truncate">#{tag}</span>
                  <button
                    type="button"
                    onClick={() => onChange(value.filter((item) => item !== tag))}
                    aria-label={`Bỏ hashtag #${tag}`}
                    className="flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150 hover:bg-ad-softh"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <Input
            {...control}
            value={text}
            disabled={value.length >= max}
            placeholder={value.length >= max ? `Đã đủ ${max} hashtag` : "Gõ hashtag rồi Enter, vd nvsp"}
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
        </>
      )}
    </Field>
  )
}
