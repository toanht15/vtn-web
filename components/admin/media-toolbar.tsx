"use client"

import { useRouter } from "next/navigation"
import { useRef, useTransition } from "react"

import { Select } from "@/lib/admin-kit/ui/select"
import { type MediaFilters, mediaListHref } from "@/lib/admin/media-filters"
import { MEDIA_PRESETS, mediaPreset } from "@/lib/admin/media-presets"
import { cn } from "@/lib/utils"

import { SearchInput } from "./list-page"

// Ô chọn cỡ cần kiểm tra + ô tìm của Thư viện ảnh. Đổi query string bằng router chứ không gửi form GET như các màn
// khác: form GET tải lại cả trang, làm đứt các ảnh đang tải lên (#252).

export function MediaToolbar({ filters }: { filters: MediaFilters }) {
  const router = useRouter()
  const form = useRef<HTMLFormElement>(null)
  const [pending, startTransition] = useTransition()
  const preset = filters.preset?.slug ?? ""

  // Luôn đọc cả hai ô: đổi cỡ khi chưa Enter ở ô tìm thì chữ vừa gõ vẫn được dùng.
  function apply() {
    if (!form.current) return
    const data = new FormData(form.current)
    const next = { filter: filters.filter, query: String(data.get("q") ?? "").trim(), preset: mediaPreset(String(data.get("co") ?? "")) }
    startTransition(() => router.push(mediaListHref(next)))
  }

  return (
    <form
      ref={form}
      role="search"
      className={cn("flex w-full flex-wrap gap-2.5 transition-opacity duration-150 sm:w-auto", pending && "opacity-60")}
      onSubmit={(event) => {
        event.preventDefault()
        apply()
      }}
    >
      <Select
        key={`co-${preset}`}
        name="co"
        aria-label="Kiểm tra cỡ ảnh cho"
        defaultValue={preset}
        onChange={() => apply()}
        className="sm:w-64"
        selectClassName="h-11 rounded-full pl-4.5"
      >
        <option value="">Cỡ ảnh: không kiểm tra</option>
        {MEDIA_PRESETS.map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.label} · {p.width} × {p.height}
          </option>
        ))}
      </Select>
      <SearchInput key={`q-${filters.query}`} label="Tìm theo tên file hoặc alt" defaultValue={filters.query} />
    </form>
  )
}
