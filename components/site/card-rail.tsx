"use client"

import { Children, useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

// Hàng thẻ: website là lưới; ≤ 860px thành slider (601–860px: 2 thẻ, ≤ 600px: 1 thẻ/lượt)
// có mũi tên + chấm + vuốt (scroll-snap gốc của trình duyệt). Dùng cho HOME-05, HOME-06.

type CardRailProps = {
  children: ReactNode
  label: string
  className?: string
}

export function CardRail({ children, label, className }: CardRailProps) {
  const trackRef = useRef<HTMLUListElement>(null)
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState(1)
  const items = Children.toArray(children)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const sync = () => {
      const width = track.clientWidth || 1
      setPages(Math.max(1, Math.round(track.scrollWidth / width)))
      setPage(Math.round(track.scrollLeft / width))
    }
    sync()
    track.addEventListener("scroll", sync, { passive: true })
    window.addEventListener("resize", sync)
    return () => {
      track.removeEventListener("scroll", sync)
      window.removeEventListener("resize", sync)
    }
  }, [items.length])

  const goTo = (next: number) => {
    const track = trackRef.current
    if (!track) return
    track.scrollTo({ left: Math.max(0, Math.min(next, pages - 1)) * track.clientWidth, behavior: "smooth" })
  }

  return (
    <div className={cn("card-rail", className)} aria-roledescription="carousel" aria-label={label}>
      <ul ref={trackRef} className="card-rail-track no-scrollbar">
        {items.map((child, index) => (
          <li key={index} className="card-rail-item">
            {child}
          </li>
        ))}
      </ul>
      <div className="card-rail-controls">
        <button type="button" className="card-rail-arrow" onClick={() => goTo(page - 1)} disabled={page === 0} aria-label="Thẻ trước">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="card-rail-dots" role="tablist" aria-label={`Chọn trang ${label}`}>
          {Array.from({ length: pages }, (_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={index === page}
              aria-label={`Trang ${index + 1}`}
              data-active={index === page ? "true" : undefined}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
        <button type="button" className="card-rail-arrow" onClick={() => goTo(page + 1)} disabled={page >= pages - 1} aria-label="Thẻ tiếp theo">
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
