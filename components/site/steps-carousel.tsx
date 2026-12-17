"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { centeredOffset, wrapIndex } from "@/lib/carousel"

// HOME-09 · Đăng ký dễ dàng, học tập an tâm — 8 thẻ bước, vòng lặp vô tận.
// Website: 2 thẻ giữa + lộ một phần 2 bên · tablet ngang 38% (≤ 432px) · 601–860px 44% (≤ 360px)
// · điện thoại 72%. Rê chuột 1 thẻ: dừng tự chuyển, thẻ to 1.06, các thẻ khác tối nhẹ.

type Step = { id: string; image: string; alt: string }

const GAP = 30
const AUTOPLAY_MS = 5000
const COPIES = 3

function layout(width: number): { card: number; visible: 1 | 2 } {
  if (width > 1240) return { card: 432, visible: 2 }
  if (width > 860) return { card: Math.min(432, width * 0.38), visible: 1 }
  if (width > 600) return { card: Math.min(360, width * 0.44), visible: 1 }
  return { card: width * 0.72, visible: 1 }
}

export function StepsCarousel({ steps }: { steps: Step[] }) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(1440)
  // Vị trí trong dải đã nhân 3 lần; luôn kéo về bản giữa sau khi trượt để lặp vô tận.
  const [position, setPosition] = useState(steps.length)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)
  const count = steps.length
  const step = wrapIndex(position, count)
  const { card, visible } = layout(width)

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => {
      setAnimate(true)
      setPosition((current) => current + 1)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [paused])

  // Bật lại transition ở frame sau khi vừa "nhảy" không chuyển động về bản giữa.
  useEffect(() => {
    if (animate) return
    const frame = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(frame)
  }, [animate])

  function settle() {
    if (position < count || position >= 2 * count) {
      setAnimate(false)
      setPosition(count + wrapIndex(position, count))
    }
  }

  const go = (delta: number) => {
    setAnimate(true)
    setPosition((current) => current + delta)
  }

  const offset = centeredOffset({ index: position, card, gap: GAP, viewport: width, visible })
  const copies = Array.from({ length: COPIES }, (_, copy) => steps.map((item, index) => ({ item, key: `${copy}-${item.id}`, index: copy * count + index })))

  return (
    <div className="steps-carousel" aria-roledescription="carousel" aria-label="Quy trình đăng ký 8 bước">
      <div ref={viewportRef} className="steps-viewport" onMouseLeave={() => setPaused(false)}>
        <ul
          className="steps-track"
          style={{ transform: `translateX(${offset}px)`, transition: animate ? undefined : "none", gap: GAP }}
          onTransitionEnd={settle}
        >
          {copies.flat().map(({ item, key, index }) => {
            const inView = index >= position && index < position + visible
            return (
              <li
                key={key}
                className="steps-card"
                style={{ width: card }}
                aria-hidden={inView ? undefined : true}
                onMouseEnter={() => setPaused(true)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={inView ? item.alt : ""} width={588} height={882} loading="lazy" />
              </li>
            )
          })}
        </ul>
      </div>

      <button type="button" className="steps-nav" data-dir="prev" onClick={() => go(-1)} aria-label="Bước trước" style={{ visibility: step === 0 ? "hidden" : undefined }}>
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button type="button" className="steps-nav" data-dir="next" onClick={() => go(1)} aria-label="Bước sau">
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>

      <div className="steps-controls">
        <div className="steps-dots" role="tablist" aria-label="Chọn bước">
          {steps.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === step}
              aria-label={`Bước ${index + 1}`}
              data-active={index === step ? "true" : undefined}
              onClick={() => {
                setAnimate(true)
                setPosition(count + index)
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
