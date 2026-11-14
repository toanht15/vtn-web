"use client"

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { pageInfo } from "@/lib/carousel"

// Slider trượt theo trang tại chỗ (COURSE-06, POST-05): "1–3 / N khoá" + thanh tiến độ,
// "Khám phá thêm" / mũi tên / vuốt sang trang kế; trang cuối đổi nút thành `lastLabel`.

const MOBILE_QUERY = "(max-width: 600px)"
const SWIPE_THRESHOLD = 40

function useIsMobile(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(MOBILE_QUERY)
      query.addEventListener("change", notify)
      return () => query.removeEventListener("change", notify)
    },
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  )
}

type PagedSliderProps<T> = {
  items: T[]
  itemKey: (item: T) => string
  renderItem: (item: T) => ReactNode
  /** Đơn vị trong nhãn, vd "khoá", "bài". */
  unit: string
  /** Nút ở trang cuối, vd "Chọn khoá học khác". */
  lastLabel: string
  onLast: () => void
  /** Số mục mỗi trang trên website (điện thoại luôn 1). */
  pageSize?: number
}

export function PagedSlider<T>({ items, itemKey, renderItem, unit, lastLabel, onLast, pageSize = 3 }: PagedSliderProps<T>) {
  const mobile = useIsMobile()
  const size = mobile ? 1 : pageSize
  const [page, setPage] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const info = pageInfo(page, size, items.length)
  const current = Math.min(page, info.pageCount - 1)

  const go = (delta: number) => setPage(Math.min(Math.max(0, current + delta), info.pageCount - 1))

  return (
    <div className="paged">
      <div
        className="overflow-hidden"
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null
        }}
        onTouchEnd={(event) => {
          const start = touchStartX.current
          touchStartX.current = null
          if (start === null) return
          const delta = (event.changedTouches[0]?.clientX ?? start) - start
          if (Math.abs(delta) >= SWIPE_THRESHOLD) go(delta < 0 ? 1 : -1)
        }}
      >
        <ul
          className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {items.map((item, index) => (
            <li
              key={itemKey(item)}
              className="shrink-0 px-3"
              style={{ flexBasis: `${100 / size}%` }}
              inert={Math.floor(index / size) !== current}
            >
              {renderItem(item)}
            </li>
          ))}
        </ul>
      </div>

      <button type="button" className="paged-nav" data-dir="prev" onClick={() => go(-1)} disabled={current === 0} aria-label={`Trang ${unit} trước`}>
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button type="button" className="paged-nav" data-dir="next" onClick={() => go(1)} disabled={info.isLast} aria-label={`Trang ${unit} tiếp theo`}>
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="paged-foot">
        <div className="paged-pager">
          <span className="tabular" aria-live="polite">
            {info.from === info.to ? info.from : `${info.from}–${info.to}`} / {info.total} {unit}
          </span>
          <span className="paged-bar" aria-hidden="true">
            <i style={{ width: `${((current + 1) / info.pageCount) * 100}%` }} />
          </span>
        </div>
        <button
          type="button"
          className="h-[44px] rounded-[22px] bg-vtn-primary px-7 text-[16px] font-black text-white transition hover:-translate-y-0.5 hover:brightness-[.92]"
          onClick={() => (info.isLast ? onLast() : go(1))}
        >
          {info.isLast ? lastLabel : "Khám phá thêm"}
        </button>
      </div>
    </div>
  )
}
