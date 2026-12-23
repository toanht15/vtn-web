import Link from "next/link"

import { MediaPicture } from "@/components/site/media-picture"
import { formatSize, sizeWarning } from "@/lib/admin-kit/media/ratio"
import type { MediaItem } from "@/lib/admin/media"
import type { MediaPreset } from "@/lib/admin/media-presets"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"

import { LinkPending } from "./link-pending"

// Lưới ảnh của Thư viện ảnh (#162). Mỗi ô là một link tới trang chi tiết (bàn phím dùng được — docs/admin-ui.md
// §8). Có chọn cỡ cần kiểm tra → ảnh sai tỉ lệ / quá nhỏ có dòng cảnh báo.

const TILE_RATIO = 4 / 3

/** Ảnh phủ kín ô nên ảnh càng dẹt càng bị phóng to: báo trình duyệt bề rộng thật để không chọn biến thể quá nhỏ (mờ). */
function tileSizes({ width, height }: MediaItem): string {
  const zoom = Math.max(1, width / height / TILE_RATIO)
  return `(min-width: 1024px) ${Math.round(280 * zoom)}px, ${Math.round(50 * zoom)}vw`
}

export function MediaGrid({ items, preset }: { items: readonly MediaItem[]; preset: MediaPreset | null }) {
  return (
    <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4" aria-label="Ảnh trong thư viện">
      {items.map((item) => {
        const warning = preset ? sizeWarning(item, preset) : null
        const problems = [
          item.alt ? null : "Thiếu mô tả",
          warning ? (warning.kind === "ratio" ? "Sai tỉ lệ" : "Nhỏ hơn cỡ cần") : null,
        ].filter(Boolean)
        return (
          <li key={item.id}>
            <Link
              href={editPath(ADMIN_SECTIONS.media, item.id)}
              className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-ad-s transition-colors duration-150 hover:bg-ad-softh"
            >
              <div className="relative aspect-[4/3] bg-ad-ln">
                <MediaPicture image={item} alt="" sizes={tileSizes(item)} className="absolute inset-0 size-full object-cover object-[50%_30%]" />
              </div>
              <div className="px-3.5 pt-2.5 pb-3.5 text-sm text-ad-m">
                <p className="truncate text-[15px] font-bold text-ad-t" title={item.filename}>
                  {item.filename}
                </p>
                <p className="flex flex-wrap justify-between gap-x-2">
                  <span>{item.usageCount ? `Đang dùng ở ${item.usageCount} nơi` : "Chưa dùng ở đâu"}</span>
                  <span className="tabular-nums">{formatSize(item)}</span>
                </p>
                {problems.length ? <p className="font-medium text-ad-red">{problems.join(" · ")}</p> : null}
              </div>
              <LinkPending />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
