"use client"

import { Search } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

import { Input } from "@/components/ui/input"
import { MEDIA_PRESETS } from "@/lib/admin/media-presets"

// Ô tìm + chọn cỡ cần kiểm tra của Thư viện ảnh. Lọc bằng query string (`?q=&co=`), như màn danh sách.

export function MediaToolbar({ query, preset }: { query: string; preset: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const go = (next: { q?: string; co?: string }) => {
    const params = new URLSearchParams()
    const q = next.q ?? query
    const co = next.co ?? preset
    if (q) params.set("q", q)
    if (co) params.set("co", co)
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname)
  }
  return (
    <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-4">
      <div className="space-y-1">
        <label htmlFor="media-preset" className="text-sm font-medium text-vtn-ink">
          Kiểm tra cỡ ảnh cho
        </label>
        <select
          id="media-preset"
          value={preset}
          onChange={(event) => go({ co: event.target.value })}
          className="block h-10 rounded-md border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
        >
          <option value="">Không kiểm tra</option>
          {MEDIA_PRESETS.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.label} · {p.width} × {p.height}
            </option>
          ))}
        </select>
      </div>
      <form
        role="search"
        className="relative w-full sm:w-72"
        onSubmit={(event) => {
          event.preventDefault()
          go({ q: String(new FormData(event.currentTarget).get("q") ?? "").trim() })
        }}
      >
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
        <Input
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Tìm theo tên file hoặc alt"
          aria-label="Tìm theo tên file hoặc alt"
          className="h-10 bg-white pl-9"
        />
      </form>
    </div>
  )
}
