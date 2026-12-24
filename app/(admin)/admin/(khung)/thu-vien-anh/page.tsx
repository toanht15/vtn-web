import type { Metadata } from "next"

import { EmptyState, FilterPill, FilterPills } from "@/components/admin/list-page"
import { MediaGrid } from "@/components/admin/media-grid"
import { MediaToolbar } from "@/components/admin/media-toolbar"
import { MediaUploader } from "@/components/admin/media-upload"
import { Pagination } from "@/components/admin/pagination"
import { requirePermission } from "@/lib/admin/auth"
import { countMedia, listMedia, MEDIA_PAGE_SIZE } from "@/lib/admin/media"
import { MEDIA_FILTERS, type MediaFilters, mediaListHref, parseMediaParams } from "@/lib/admin/media-filters"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Thư viện ảnh" }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function MediaLibraryPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("content.edit")
  const { filters, page: wanted } = parseMediaParams(await searchParams)
  const { filter, query, preset } = filters
  const db = getContentDb()
  const counts = await countMedia(db, query)
  const total = counts[filter]
  const pageCount = Math.max(1, Math.ceil(total / MEDIA_PAGE_SIZE))
  const page = Math.min(wanted, pageCount)
  const { items } = await listMedia(db, { query, filter, page })

  return (
    <div className="mx-auto max-w-310">
      <MediaUploader>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <FilterPills label="Lọc ảnh">
            {MEDIA_FILTERS.map(({ slug, label }) => (
              <FilterPill key={slug} href={mediaListHref({ ...filters, filter: slug })} current={slug === filter} label={label} count={counts[slug]} />
            ))}
          </FilterPills>
          <MediaToolbar filters={filters} />
        </div>
        {preset ? (
          <p className="mt-3 px-1.5 text-sm text-ad-m">
            Đang kiểm tra theo cỡ {preset.label} ({preset.width} × {preset.height}): ảnh không hợp có dòng chữ đỏ.
          </p>
        ) : null}
        {items.length ? <MediaGrid items={items} preset={preset} /> : <EmptyState>{emptyMessage(filters)}</EmptyState>}
        <Pagination page={page} pageCount={pageCount} summary={`${total} ảnh`} href={(n) => mediaListHref(filters, n)} />
      </MediaUploader>
    </div>
  )
}

function emptyMessage({ filter, query }: MediaFilters): string {
  if (query) return `Không có ảnh nào khớp “${query}”.`
  if (filter === "thieu-mo-ta") return "Ảnh nào cũng đã có mô tả."
  if (filter === "chua-dung") return "Ảnh nào cũng đang được dùng."
  return "Thư viện chưa có ảnh nào. Bấm Tải ảnh lên để thêm."
}
