"use client"

import { useEffect, useRef, useState } from "react"

// HOME-08 · Số liệu: số đếm từ 0 trong 1,2s khi cuộn tới; điện thoại hiện 1 số liệu/lần,
// mờ dần sang số kế + 3 chấm.

type Stat = { label: string; value: number; icon: string }

const COUNT_MS = 1200
const ROTATE_MS = 3000

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const el = ref.current
    if (!el || !("IntersectionObserver" in window)) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / COUNT_MS)
          setShown(Math.round(value * (1 - Math.pow(1 - t, 3))))
          if (t < 1) frame = requestAnimationFrame(tick)
        }
        setShown(0)
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.35 },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return <span ref={ref}>+{shown}</span>
}

export function StatsBand({ stats }: { stats: Stat[] }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => setActive((current) => (current + 1) % stats.length), ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [stats.length])

  return (
    <div className="stats-band">
      <ul className="stats-list">
        {stats.map((stat, index) => (
          <li key={stat.label} className="stats-item" data-active={index === active ? "true" : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={stat.icon} alt="" aria-hidden="true" loading="lazy" />
            <strong className="tabular">
              <CountUp value={stat.value} />
            </strong>
            <span>{stat.label}</span>
          </li>
        ))}
      </ul>
      <div className="stats-dots" role="tablist" aria-label="Chọn số liệu">
        {stats.map((stat, index) => (
          <button
            key={stat.label}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-label={stat.label}
            data-active={index === active ? "true" : undefined}
            onClick={() => setActive(index)}
          />
        ))}
      </div>
    </div>
  )
}
