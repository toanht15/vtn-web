"use client"

import { useEffect, useState } from "react"

import type { HeadbannerSlide } from "@/lib/types"
import { cn } from "@/lib/utils"

type HeadbannerProps = {
  slides: HeadbannerSlide[]
  /**
   * Tiêu đề trang. Ảnh Headbanner đã bake sẵn chữ nên trang sẽ không có <h1>
   * dạng text — h1 này ẩn về mặt thị giác nhưng vẫn phục vụ SEO và screen
   * reader (xem CONTEXT.md → Headbanner).
   */
  title: string
  className?: string
}

const AUTOPLAY_MS = 6000

export function Headbanner({ slides, title, className }: HeadbannerProps) {
  const [index, setIndex] = useState(0)
  const hasCarousel = slides.length > 1

  useEffect(() => {
    if (!hasCarousel) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % slides.length),
      AUTOPLAY_MS,
    )
    return () => window.clearInterval(timer)
  }, [hasCarousel, slides.length])

  if (slides.length === 0) return null

  return (
    <section className={cn("headbanner", className)} aria-label="Banner giới thiệu">
      <h1 className="sr-only">{title}</h1>

      {slides.map((slide, slideIndex) => (
        <div
          key={slide.id}
          className="headbanner-slide"
          data-active={slideIndex === index ? "true" : undefined}
          aria-hidden={slideIndex === index ? undefined : true}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.image}
            alt={slide.alt}
            className="h-full w-full object-cover"
            loading={slideIndex === 0 ? "eager" : "lazy"}
            fetchPriority={slideIndex === 0 ? "high" : undefined}
          />
        </div>
      ))}

      {/* Dots chỉ xuất hiện khi thực sự có nhiều hơn một slide. */}
      {hasCarousel ? (
        <div className="headbanner-dots" role="tablist" aria-label="Chọn banner">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={slideIndex === index}
              aria-label={`Banner ${slideIndex + 1}`}
              data-active={slideIndex === index ? "true" : undefined}
              onClick={() => setIndex(slideIndex)}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
