import type { Metadata } from "next"
import Link from "next/link"

import { MediaGrid } from "@/components/admin/media-grid"
import { MediaToolbar } from "@/components/admin/media-toolbar"
import { MediaUploadButton } from "@/components/admin/media-upload"
import { requirePermission } from "@/lib/admin/auth"
import { listMedia, MEDIA_PAGE_SIZE } from "@/lib/admin/media"
import { mediaPreset } from "@/lib/admin/media-presets"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Thư viện ảnh" }

type SearchParams = Promise<{ q?: string; co?: string; trang?: string }>

export default async function MediaLibraryPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("content.edit")
  const params = await searchParams
  const query = typeof params.q === "string" ? params.q.trim() : ""
  const preset = mediaPreset(params.co)
  const page = Math.max(1, Number.parseInt(params.trang ?? "1", 10) || 1)
  const { items, total } = await listMedia(getContentDb(), { query, page })
  const pages = Math.max(1, Math.ceil(total / MEDIA_PAGE_SIZE))
  const pageHref = (n: number) => {
    const qs = new URLSearchParams()
    if (query) qs.set("q", query)
    if (preset) qs.set("co", preset.slug)
    if (n > 1) qs.set("trang", String(n))
    const s = qs.toString()
    return s ? `${ADMIN_SECTIONS.media}?${s}` : ADMIN_SECTIONS.media
  }

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl space-y-1">
          <h1 className="text-2xl font-black text-vtn-ink">Thư viện ảnh</h1>
          <p className="text-sm text-neutral-600">
            Ảnh tải lên ở đây chọn được ở mọi màn có ảnh. Ảnh được tự nén thành nhiều cỡ; ảnh đang được dùng thì không xoá được.
          </p>
        </div>
        <MediaUploadButton />
      </header>
      <MediaToolbar query={query} preset={preset?.slug ?? ""} />
      <p className="mt-4 text-xs text-neutral-500">
        {total} ảnh{preset ? ` · đang kiểm tra theo cỡ ${preset.label} (${preset.width} × ${preset.height})` : ""}
      </p>
      {items.length ? (
        <MediaGrid items={items} preset={preset} />
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-600">
          {query ? `Không có ảnh nào khớp “${query}”.` : "Thư viện chưa có ảnh nào. Bấm Tải ảnh lên để thêm."}
        </div>
      )}
      {pages > 1 ? (
        <nav aria-label="Phân trang" className="mt-6 flex items-center justify-center gap-4 text-sm">
          {page > 1 ? <Link href={pageHref(page - 1)} className="text-vtn-primary underline-offset-4 hover:underline">Trang trước</Link> : null}
          <span className="text-neutral-600">
            Trang {page}/{pages}
          </span>
          {page < pages ? <Link href={pageHref(page + 1)} className="text-vtn-primary underline-offset-4 hover:underline">Trang sau</Link> : null}
        </nav>
      ) : null}
    </div>
  )
}
