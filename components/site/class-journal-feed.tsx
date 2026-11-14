"use client"

import Link from "next/link"

import { useClassConsult } from "@/components/site/class-consult"
import { cohortLabel } from "@/lib/course-catalog"
import { courses } from "@/lib/site-data"
import type { ClassJournalEntry } from "@/lib/types"
import { cn } from "@/lib/utils"

// CLASS-02 · Bảng tin — mỗi Nhật ký lớp học là một thẻ kiểu Facebook.

export function formatJournalDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

export function courseOf(entry: ClassJournalEntry) {
  return courses.find((item) => item.slug === entry.courseSlug)
}

/** "Văn thư – Lưu trữ · Khóa 37" */
export function journalCourseLabel(entry: ClassJournalEntry) {
  return `${courseOf(entry)?.title ?? entry.courseSlug} · ${cohortLabel(entry.cohortCode)}`
}

function PhotoGrid({ photos, title, href }: { photos: string[]; title: string; href: string }) {
  const shown = photos.slice(0, 4)
  const extra = photos.length - shown.length
  return (
    <div className={cn("journal-photos", `journal-photos-${shown.length}`)}>
      {shown.map((src, index) => (
        <Link key={src + index} href={href} className="journal-photo" tabIndex={index === 0 ? 0 : -1} aria-hidden={index === 0 ? undefined : true}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={index === 0 ? title : ""} loading="lazy" />
          {index === shown.length - 1 && extra > 0 ? <span>+{extra}</span> : null}
        </Link>
      ))}
    </div>
  )
}

export function JournalCard({ entry }: { entry: ClassJournalEntry }) {
  const consult = useClassConsult()
  const course = courseOf(entry)
  const excerpt = entry.body.split("\n\n")[0]
  const href = `/lop-hoc-thuc-te/${entry.slug}`
  return (
    <article className="journal-card">
      <header className="journal-card-head">
        <span className="journal-ava">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/class/icologo-class02-avatar.svg" alt="" aria-hidden="true" />
        </span>
        <div>
          <b>Việt Tinh Nguyên</b>
          <small>
            {formatJournalDate(entry.date)} · <span className="journal-type">{entry.type}</span>
          </small>
        </div>
      </header>
      <h3 className="journal-card-title">
        <Link href={href}>{entry.title}</Link>
      </h3>
      <p className="journal-card-excerpt">{excerpt}</p>
      <ul className="journal-facts">
        <li>
          <span>Khoá</span>
          {journalCourseLabel(entry)}
        </li>
        <li>
          <span>Học viên</span>
          {entry.students}
        </li>
        <li>
          <span>Chứng chỉ</span>
          {entry.certificate}
        </li>
      </ul>
      <PhotoGrid photos={entry.photos} title={entry.title} href={href} />
      <footer className="journal-card-foot">
        <Link href={href}>Xem chi tiết</Link>
        {course ? <Link href={`/khoa-hoc?course=${course.slug}`}>Khoá học này</Link> : null}
        <button type="button" onClick={() => consult("Bảng tin", entry.slug, course?.title)}>
          Nhận tư vấn
        </button>
      </footer>
    </article>
  )
}

/** Thẻ gợi ý tư vấn chèn sau bài thứ 3 của Bảng tin. */
export function ConsultSuggestionCard() {
  const consult = useClassConsult()
  return (
    <aside className="journal-suggest">
      <div className="journal-suggest-head">
        <span className="journal-ava">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/class/icologo-class02-avatar.svg" alt="" aria-hidden="true" />
        </span>
        <div>
          <b>Bạn đang tìm khoá học phù hợp?</b>
          <p>Để lại số điện thoại, tư vấn viên gọi lại sớm nhất.</p>
        </div>
      </div>
      <button type="button" onClick={() => consult("Bảng tin · Thẻ gợi ý")}>
        NHẬN TƯ VẤN
      </button>
    </aside>
  )
}
