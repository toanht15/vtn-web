"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

import { useClassConsult } from "@/components/site/class-consult"
import { courseTitleOf, journalFeed, photoAlbums } from "@/lib/class-journal"
import type { ClassJournalEntry, ClassProfileStat, CourseTitles } from "@/lib/types"
import { cn } from "@/lib/utils"

// CLASS-03 · website: cột phải 340px đứng yên, cuộn riêng · điện thoại: khối giới thiệu kiểu trang cá nhân
// + thanh thu gọn trượt xuống khi cuộn qua rồi cuộn lên.

/** Số liệu do VTN cung cấp (#97). Còn số nào chưa có thì ẩn cả khối — không hiện chữ giữ chỗ. */
const hasStats = (stats: ClassProfileStat[]) => stats.every((stat) => stat.value !== null)

/** Dữ liệu chung của cột phải và khối giới thiệu — trang /lop-hoc-thuc-te truyền xuống. */
type AsideData = { entries: ClassJournalEntry[]; courseTitles: CourseTitles; stats: ClassProfileStat[] }

const BIO = "Đơn vị tuyển sinh & tổ chức các khoá bồi dưỡng, cấp chứng chỉ nghề nghiệp cùng các trường đại học, học viện đối tác."

function Stats({ stats, short = false }: { stats: ClassProfileStat[]; short?: boolean }) {
  if (!hasStats(stats)) return null
  return (
    <ul className="class-stats">
      {stats.map((stat) => (
        <li key={stat.label}>
          <b>{stat.value?.toLocaleString("vi-VN")}</b>
          <span>{short ? stat.short : stat.label}</span>
        </li>
      ))}
    </ul>
  )
}

/** Cột phải (website). */
export function ClassSidebar({
  entries,
  courseTitles,
  stats,
  onFilterCourse,
  onOpenLibrary,
}: AsideData & { onFilterCourse: (slug: string) => void; onOpenLibrary: () => void }) {
  const consult = useClassConsult()
  const feed = journalFeed(entries)
  const recentPhotos = feed.flatMap((entry) => entry.photos.map((src) => ({ src, slug: entry.slug, title: entry.title }))).slice(0, 6)
  const recentCourses = [...new Set(feed.map((entry) => entry.courseSlug))].slice(0, 4)

  return (
    // Website: cột đứng yên dưới thanh tìm kiếm và cuộn riêng (feedback Hiệp #8) — xem globals.css.
    <aside className="class-sidebar" aria-label="Giới thiệu Việt Tinh Nguyên">
      <div className="class-box">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/navigation/logo-nav.svg" alt="Việt Tinh Nguyên" width={175} height={32} className="h-8 w-auto self-start" />
        <p className="class-box-bio">{BIO}</p>
        <Stats stats={stats} />
        <button type="button" className="class-box-cta" onClick={() => consult("Cột phải", "Giới thiệu VTN")}>
          NHẬN TƯ VẤN NGAY
        </button>
      </div>

      <div className="class-box">
        <h3 className="class-box-title">Ảnh mới</h3>
        <ul className="class-photos">
          {recentPhotos.map((photo, index) => (
            <li key={photo.src + index}>
              <Link href={`/lop-hoc-thuc-te/${photo.slug}`} aria-label={`Ảnh mới ${index + 1}: ${photo.title}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} alt="" loading="lazy" />
              </Link>
            </li>
          ))}
        </ul>
        <button type="button" className="class-box-link" onClick={onOpenLibrary}>
          Xem thư viện ảnh ›
        </button>
      </div>

      <div className="class-box">
        <h3 className="class-box-title">Khoá học có lớp gần đây</h3>
        <ul className="class-courses">
          {recentCourses.map((slug) => (
            <li key={slug}>
              <button type="button" onClick={() => onFilterCourse(slug)}>
                {courseTitleOf(slug, courseTitles)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

/** Khối giới thiệu kiểu trang cá nhân (điện thoại) + thanh thu gọn khi cuộn lên. */
export function ClassProfile({ entries, courseTitles, stats, onOpenAlbum }: AsideData & { onOpenAlbum: () => void }) {
  const consult = useClassConsult()
  const ref = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const albums = photoAlbums(entries, "course")
  const showStats = hasStats(stats)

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
        <div className="class-profile-top">
          <span className="class-avatar">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/class/icologo-class02-avatar.svg" alt="" aria-hidden="true" />
          </span>
          {/* Chưa có số liệu: tên đứng cạnh avatar thay chỗ hàng số, để hàng trên không trống. */}
          {showStats ? <Stats stats={stats} short /> : <b className="class-profile-name">Việt Tinh Nguyên</b>}
        </div>
        {showStats ? <b className="class-profile-name">Việt Tinh Nguyên</b> : null}
        <p className="class-profile-bio">{BIO.replace("Đơn vị tuyển sinh", "Tuyển sinh")}</p>
        <div className="class-profile-btns">
          <button type="button" className="class-profile-btn" onClick={() => consult("Khối giới thiệu đầu trang (mobile)", "Giới thiệu VTN")}>
            NHẬN TƯ VẤN
          </button>
          <Link href="/khoa-hoc" className="class-profile-btn is-lime">
            XEM KHOÁ HỌC
          </Link>
        </div>
        <ul className="class-album-row no-scrollbar">
          {albums.map((album) => (
            <li key={album.key}>
              <button type="button" onClick={onOpenAlbum}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={album.photos[0]} alt="" />
                <span>{courseTitleOf(album.key, courseTitles)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={cn("class-compact", compact && "is-visible")} aria-hidden={!compact}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/class/icologo-class02-avatar.svg" alt="" aria-hidden="true" />
        <span className="flex-1 font-bold">Việt Tinh Nguyên</span>
        <button type="button" className="journal-btn h-9 px-4 text-[14px]" tabIndex={compact ? 0 : -1} onClick={() => consult("Thanh thu gọn", "Giới thiệu VTN")}>
          NHẬN TƯ VẤN
        </button>
      </div>
    </>
  )
}
