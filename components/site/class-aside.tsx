"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

import { useClassConsult } from "@/components/site/class-consult"
import { journalFeed, photoAlbums } from "@/lib/class-journal"
import { classJournal, courses } from "@/lib/site-data"
import { cn } from "@/lib/utils"

// CLASS-03 · website: cột phải 340px ghim 2 chiều · điện thoại: khối giới thiệu kiểu trang cá nhân
// + thanh thu gọn trượt xuống khi cuộn qua rồi cuộn lên.

/** Số liệu chờ VTN cung cấp (#97) — hiển thị giá trị tạm có đánh dấu, không bịa số. */
const STATS = [
  { label: "Lớp đã mở", value: null },
  { label: "Học viên", value: null },
  { label: "Chứng chỉ đã trao", value: null },
] as const

function Stats() {
  return (
    <dl className="class-stats">
      {STATS.map((stat) => (
        <div key={stat.label}>
          <dt>{stat.label}</dt>
          <dd title="Số liệu đang chờ Việt Tinh Nguyên cập nhật">{stat.value ?? "…"}</dd>
        </div>
      ))}
    </dl>
  )
}

const courseTitle = (slug: string) => courses.find((item) => item.slug === slug)?.title ?? slug

function useTwoWayTop<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [top, setTop] = useState(110)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setTop(Math.min(110, window.innerHeight - el.offsetHeight - 24))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    window.addEventListener("resize", update)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", update)
    }
  }, [])
  return { ref, top }
}

/** Cột phải (website). */
export function ClassSidebar({ onFilterCourse }: { onFilterCourse: (slug: string) => void }) {
  const consult = useClassConsult()
  const { ref, top } = useTwoWayTop<HTMLElement>()
  const feed = journalFeed(classJournal)
  const recentPhotos = feed.flatMap((entry) => entry.photos.map((src) => ({ src, slug: entry.slug }))).slice(0, 6)
  const recentCourses = [...new Set(feed.map((entry) => entry.courseSlug))].slice(0, 4)

  return (
    <aside ref={ref} className="class-sidebar" style={{ top }} aria-label="Giới thiệu Việt Tinh Nguyên">
      <div className="class-box">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/footer/logo-home10-footer.svg" alt="" aria-hidden="true" className="h-12 w-12" />
          <p className="text-[18px] font-bold">Việt Tinh Nguyên</p>
        </div>
        <Stats />
        <button type="button" className="journal-btn w-full" onClick={() => consult("Cột phải", "Giới thiệu VTN")}>
          NHẬN TƯ VẤN NGAY
        </button>
      </div>

      <div className="class-box">
        <h2 className="class-box-title">Ảnh mới</h2>
        <ul className="class-photos">
          {recentPhotos.map((photo, index) => (
            <li key={photo.src + index}>
              <Link href={`/lop-hoc-thuc-te/${photo.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} alt="" loading="lazy" />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="class-box">
        <h2 className="class-box-title">Khoá học có lớp gần đây</h2>
        <ul className="grid gap-2">
          {recentCourses.map((slug) => (
            <li key={slug}>
              <button type="button" className="text-left text-[16px] font-bold text-vtn-primary hover:underline" onClick={() => onFilterCourse(slug)}>
                {courseTitle(slug)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

/** Khối giới thiệu kiểu trang cá nhân (điện thoại) + thanh thu gọn khi cuộn lên. */
export function ClassProfile({ onOpenAlbum }: { onOpenAlbum: () => void }) {
  const consult = useClassConsult()
  const ref = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const albums = photoAlbums(classJournal, "course")

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const el = ref.current
      if (!el) return
      const y = window.scrollY
      const past = el.getBoundingClientRect().bottom < 0
      setCompact(past && y < lastY)
      lastY = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <>
      <div ref={ref} className="class-profile">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/footer/logo-home10-footer.svg" alt="" aria-hidden="true" className="class-avatar" />
        <Stats />
        <p className="mt-3 text-[20px] font-bold">Việt Tinh Nguyên</p>
        <p className="text-[15px] text-vtn-ink/80">Nhật ký các lớp học: khai giảng, bế giảng, trao chứng chỉ và cảm nhận học viên.</p>
        <div className="mt-4 flex gap-3">
          <button type="button" className="journal-btn flex-1" onClick={() => consult("Khối giới thiệu (điện thoại)", "Giới thiệu VTN")}>
            Nhận tư vấn
          </button>
          <Link href="/khoa-hoc" className="journal-btn journal-btn-ghost flex-1">
            Xem khoá học
          </Link>
        </div>
        <ul className="class-album-row no-scrollbar">
          {albums.map((album) => (
            <li key={album.key}>
              <button type="button" onClick={onOpenAlbum}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={album.photos[0]} alt="" />
                <span>{courseTitle(album.key)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={cn("class-compact", compact && "is-visible")} aria-hidden={!compact}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/footer/logo-home10-footer.svg" alt="" aria-hidden="true" />
        <span className="flex-1 font-bold">Việt Tinh Nguyên</span>
        <button type="button" className="journal-btn h-9 px-4 text-[14px]" tabIndex={compact ? 0 : -1} onClick={() => consult("Thanh thu gọn", "Giới thiệu VTN")}>
          NHẬN TƯ VẤN
        </button>
      </div>
    </>
  )
}
