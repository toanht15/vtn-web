"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { formatJournalDate, journalCourseLabel } from "@/components/site/class-journal-feed"
import { wrapIndex } from "@/lib/carousel"
import { journalFeed } from "@/lib/class-journal"
import { classJournal } from "@/lib/site-data"

// HOME-08 · dải "Lớp học gần đây": 4 Nhật ký lớp học mới nhất.
// Website: 4 ảnh 1 hàng đứng yên · tablet: slider 2 ảnh/lượt · điện thoại: 1 ảnh 72% lộ 2 bên.
// Slider: vòng lặp, tự chuyển 5s, mũi tên + chấm + vuốt; bấm ảnh → trang bài.

const AUTOPLAY_MS = 5000

export function RecentClasses() {
  const entries = journalFeed(classJournal).slice(0, 4)
  const trackRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  const slideTo = (index: number) => {
    const track = trackRef.current
    if (!track) return
    const next = wrapIndex(index, entries.length)
    const item = track.children[next] as HTMLElement | undefined
    if (!item) return
    // Điện thoại (1 ảnh 72%): canh giữa. Tablet (2 ảnh/lượt): canh mép trái.
    const centered = item.clientWidth > track.clientWidth * 0.6
    track.scrollTo({ left: centered ? item.offsetLeft - (track.clientWidth - item.clientWidth) / 2 : item.offsetLeft - (track.children[0] as HTMLElement).offsetLeft, behavior: "smooth" })
  }

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const sync = () => {
      const center = track.scrollLeft + track.clientWidth / 2
      let best = 0
      Array.from(track.children).forEach((child, index) => {
        const el = child as HTMLElement
        const best0 = track.children[best] as HTMLElement
        if (Math.abs(el.offsetLeft + el.clientWidth / 2 - center) < Math.abs(best0.offsetLeft + best0.clientWidth / 2 - center)) best = index
      })
      setActive(best)
    }
    track.addEventListener("scroll", sync, { passive: true })
    return () => track.removeEventListener("scroll", sync)
  }, [])

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => {
      const track = trackRef.current
      // Website (4 ảnh đứng yên) không có gì để trượt.
      if (!track || track.scrollWidth <= track.clientWidth + 1) return
      slideTo(active + 1)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  })

  return (
    <div className="recent-classes" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="recent-classes-text">
        <h2 className="section-title recent-classes-title">Lớp học gần đây</h2>
        <p>Hình ảnh thật từ các lớp khai giảng, bế giảng và trao chứng chỉ.</p>
        <Link href="/lop-hoc-thuc-te" className="recent-classes-cta">
          XEM LỚP HỌC THỰC TẾ
        </Link>
      </div>
      <div className="recent-classes-media">
        <ul ref={trackRef} className="recent-classes-track no-scrollbar">
          {entries.map((entry) => (
            <li key={entry.slug} className="recent-class">
              <Link href={`/lop-hoc-thuc-te/${entry.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={entry.photos[0]} alt={entry.title} loading="lazy" />
                <span className="recent-class-label">
                  <span>
                    {entry.type} · {formatJournalDate(entry.date)}
                  </span>
                  <strong>{journalCourseLabel(entry)}</strong>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="recent-classes-controls">
          <button type="button" className="card-rail-arrow" onClick={() => slideTo(active - 1)} aria-label="Lớp trước">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="card-rail-dots" role="tablist" aria-label="Chọn lớp">
            {entries.map((entry, index) => (
              <button
                key={entry.slug}
                type="button"
                role="tab"
                aria-selected={index === active}
                aria-label={entry.title}
                data-active={index === active ? "true" : undefined}
                onClick={() => slideTo(index)}
              />
            ))}
          </div>
          <button type="button" className="card-rail-arrow" onClick={() => slideTo(active + 1)} aria-label="Lớp tiếp theo">
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
