"use client"

import { useEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { wrapIndex } from "@/lib/carousel"
import { imageSrc, pictureSources } from "@/lib/media"
import type { HeadbannerSlide } from "@/lib/types"
import { cn } from "@/lib/utils"

type HeadbannerProps = {
  slides: HeadbannerSlide[]
  /**
   * Tiêu đề trang. Ảnh Headbanner đã bake sẵn chữ nên trang sẽ không có <h1>
   * dạng text — h1 này ẩn về mặt thị giác nhưng vẫn phục vụ SEO và screen
   * reader (xem CONTEXT.md → Headbanner). Bỏ trống khi trang đã có <h1> thật.
   */
  title?: string
  /** Tỉ lệ khung website/tablet, dạng CSS aspect-ratio. Mặc định 1920/720. */
  ratio?: string
  /** Tỉ lệ khung điện thoại (≤ 767px). Mặc định 1/1. */
  mobileRatio?: string
  className?: string
}

/**
 * `width`/`height` của ảnh lấy từ tỉ lệ khung ("1920 / 720" → 1920×720): trình
 * duyệt biết tỉ lệ ngay từ HTML nên không giật layout khi ảnh về (#158).
 */
function ratioSize(ratio: string): { width?: number; height?: number } {
  const [width, height] = ratio.split("/").map((part) => Number(part.trim()))
  return width > 0 && height > 0 ? { width, height } : {}
}

/** Ảnh riêng cho điện thoại — CONTEXT.md → Headbanner. */
const MOBILE_QUERY = "(max-width: 767px)"
const AUTOPLAY_MS = 5000
const SWIPE_THRESHOLD = 40

export function Headbanner({ slides, title, ratio = "1920 / 720", mobileRatio = "1 / 1", className }: HeadbannerProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const hasCarousel = slides.length > 1

  useEffect(() => {
    if (!hasCarousel || paused) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => setIndex((current) => wrapIndex(current + 1, slides.length)), AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [hasCarousel, paused, slides.length])

  if (slides.length === 0) return null

  /**
   * Ảnh điện thoại (≤ 767px) đứng trước, rồi ảnh máy tính. Ảnh có thể là ảnh tĩnh trong public/ hoặc ảnh từ
   * Thư viện ảnh (`/media/...`, AVIF + WebP nhiều cỡ) — #168. Khung luôn theo tỉ lệ của trang, không theo ảnh.
   */
  const picture = (slide: HeadbannerSlide, slideIndex: number) => (
    <picture>
      {slide.mobileImage
        ? pictureSources(slide.mobileImage, { media: MOBILE_QUERY }).map((source) => (
            <source key={`m-${source.type ?? "img"}`} {...source} {...ratioSize(mobileRatio)} />
          ))
        : null}
      {pictureSources(slide.image).map((source) => (
        <source key={source.type} {...source} {...ratioSize(ratio)} />
      ))}
      <img
        src={imageSrc(slide.image)}
        alt={slide.alt}
        {...ratioSize(ratio)}
        loading={slideIndex === 0 ? "eager" : "lazy"}
        fetchPriority={slideIndex === 0 ? "high" : undefined}
      />
    </picture>
  )

  const go = (delta: number) => setIndex((current) => wrapIndex(current + delta, slides.length))

  return (
    <section
      className={cn("headbanner", className)}
      style={{ "--hb-ratio": ratio, "--hb-ratio-mobile": mobileRatio } as CSSProperties}
      aria-label="Banner giới thiệu"
      aria-roledescription={hasCarousel ? "carousel" : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(event) => {
        if (!hasCarousel) return
        if (event.key === "ArrowLeft") go(-1)
        if (event.key === "ArrowRight") go(1)
      }}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null
      }}
      onTouchEnd={(event) => {
        const start = touchStartX.current
        touchStartX.current = null
        if (!hasCarousel || start === null) return
        const delta = (event.changedTouches[0]?.clientX ?? start) - start
        if (Math.abs(delta) >= SWIPE_THRESHOLD) go(delta < 0 ? 1 : -1)
      }}
    >
      {title ? <h1 className="sr-only">{title}</h1> : null}

      <div className="headbanner-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((slide, slideIndex) => (
          <div
            key={slide.id}
            className="headbanner-slide"
            aria-hidden={slideIndex === index ? undefined : true}
            aria-roledescription={hasCarousel ? "slide" : undefined}
          >
            {slide.href ? (
              <Link href={slide.href} className="block h-full" tabIndex={slideIndex === index ? undefined : -1}>
                {picture(slide, slideIndex)}
              </Link>
            ) : (
              picture(slide, slideIndex)
            )}
          </div>
        ))}
      </div>

      {/* Chấm và mũi tên chỉ xuất hiện khi thực sự có nhiều hơn một slide. */}
      {hasCarousel ? (
        <>
          <button type="button" className="headbanner-arrow" data-dir="prev" aria-label="Banner trước" onClick={() => go(-1)}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" className="headbanner-arrow" data-dir="next" aria-label="Banner tiếp theo" onClick={() => go(1)}>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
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
        </>
      ) : null}
    </section>
  )
}
