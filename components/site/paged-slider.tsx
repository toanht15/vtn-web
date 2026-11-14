"use client"

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { pageInfo } from "@/lib/carousel"
import { cn } from "@/lib/utils"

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
    <div>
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

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 px-3">
        <p className="tabular text-[18px] font-bold text-vtn-ink" aria-live="polite">
          {info.from}–{info.to} / {info.total} {unit}
        </p>
        <div className="h-1 min-w-[120px] flex-1 overflow-hidden rounded-full bg-vtn-primary/15" aria-hidden="true">
          <div
            className="h-full rounded-full bg-vtn-primary transition-[width] duration-500"
            style={{ width: `${((current + 1) / info.pageCount) * 100}%` }}
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-vtn-primary text-vtn-primary transition hover:bg-vtn-primary hover:text-white disabled:opacity-30"
            onClick={() => go(-1)}
            disabled={current === 0}
            aria-label={`Trang ${unit} trước`}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-vtn-primary text-vtn-primary transition hover:bg-vtn-primary hover:text-white disabled:opacity-30"
            onClick={() => go(1)}
            disabled={info.isLast}
            aria-label={`Trang ${unit} tiếp theo`}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          className={cn(
            "h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white transition hover:-translate-y-0.5 hover:brightness-[.92] max-sm:w-full",
          )}
          onClick={() => (info.isLast ? onLast() : go(1))}
        >
          {info.isLast ? lastLabel : "Khám phá thêm"}
        </button>
      </div>
    </div>
  )
}
