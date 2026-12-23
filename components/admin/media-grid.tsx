import { AlertTriangle } from "lucide-react"
import Link from "next/link"

import { MediaPicture } from "@/components/site/media-picture"
import { formatSize, sizeWarning } from "@/lib/admin-kit/media/ratio"
import type { MediaItem } from "@/lib/admin/media"
import type { MediaPreset } from "@/lib/admin/media-presets"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"

// Lưới ảnh của Thư viện ảnh (#162). Mỗi ô là một link tới trang chi tiết (bàn phím dùng được — docs/admin-ui.md
// §8). Có chọn cỡ cần kiểm tra → ảnh sai tỉ lệ / quá nhỏ có dấu cảnh báo.

export function MediaGrid({ items, preset }: { items: readonly MediaItem[]; preset: MediaPreset | null }) {
  return (
    <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-label="Ảnh trong thư viện">
      {items.map((item) => {
        const warning = preset ? sizeWarning(item, preset) : null
        return (
          <li key={item.id}>
            <Link
              href={editPath(ADMIN_SECTIONS.media, item.id)}
              className="group block overflow-hidden rounded-3xl bg-ad-s"
            >
              <div className="flex aspect-[4/3] items-center justify-center bg-[repeating-conic-gradient(var(--ad-ln)_0_25%,var(--ad-s)_0_50%)] bg-[length:16px_16px]">
                <MediaPicture image={item} alt="" sizes="(min-width: 1024px) 280px, 50vw" className="max-h-full w-auto max-w-full object-contain" />
              </div>
              <div className="space-y-1 border-t border-ad-ln p-3 text-xs">
                <p className="truncate text-sm font-medium text-ad-t group-hover:text-ad-a" title={item.filename}>
                  {item.filename}
                </p>
                <p className="text-ad-m">{formatSize(item)}</p>
                <p className={item.usageCount ? "text-ad-a" : "text-ad-m"}>
                  {item.usageCount ? `Đang dùng ở ${item.usageCount} nơi` : "Chưa dùng ở đâu"}
                </p>
                {!item.alt ? <p className="text-ad-m">Chưa có alt mặc định</p> : null}
                {warning ? (
                  <p className="flex items-start gap-1 font-medium text-ad-red">
                    <AlertTriangle aria-hidden className="mt-px size-3.5 shrink-0" />
                    {warning.kind === "ratio" ? "Sai tỉ lệ" : "Nhỏ hơn cỡ cần"}
                  </p>
                ) : null}
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
