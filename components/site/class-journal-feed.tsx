"use client"

import Link from "next/link"

import { useConsultModal } from "@/components/site/consult-modal"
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

/** Mở form tư vấn cho một nút trên trang (form riêng của trang ở #109; tạm dùng popup Lead). */
export function useClassConsult() {
  const { openModal } = useConsultModal()
  return (position: string, item?: string, course?: string) => openModal({ course, position, item })
}

function PhotoGrid({ photos, title }: { photos: string[]; title: string }) {
  const shown = photos.slice(0, 4)
  const extra = photos.length - shown.length
  return (
    <div className={cn("journal-photos", `journal-photos-${shown.length}`)}>
      {shown.map((src, index) => (
        <div key={src + index} className="journal-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={index === 0 ? title : ""} loading="lazy" />
          {index === shown.length - 1 && extra > 0 ? <span>+{extra}</span> : null}
        </div>
      ))}
    </div>
  )
}

export function JournalCard({ entry }: { entry: ClassJournalEntry }) {
  const consult = useClassConsult()
  const course = courseOf(entry)
  const excerpt = entry.body.split("\n\n")[0]
  return (
    <article className="journal-card">
      <header className="journal-card-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/footer/logo-home10-footer.svg" alt="" aria-hidden="true" />
        <div>
          <p className="font-bold">Việt Tinh Nguyên</p>
          <p className="text-[14px] text-vtn-ink/70">
            {formatJournalDate(entry.date)} · <span className="journal-type">{entry.type}</span>
          </p>
        </div>
      </header>
      <h3 className="journal-card-title">
        <Link href={`/lop-hoc-thuc-te/${entry.slug}`}>{entry.title}</Link>
      </h3>
      <p className="journal-card-excerpt">{excerpt}</p>
      <dl className="journal-facts">
        <div>
          <dt>Khoá</dt>
          <dd>{journalCourseLabel(entry)}</dd>
        </div>
        <div>
          <dt>Học viên</dt>
          <dd>{entry.students}</dd>
        </div>
        <div>
          <dt>Chứng chỉ</dt>
          <dd>{entry.certificate}</dd>
        </div>
      </dl>
      <PhotoGrid photos={entry.photos} title={entry.title} />
      <footer className="journal-card-actions">
        <Link href={`/lop-hoc-thuc-te/${entry.slug}`} className="journal-btn journal-btn-ghost">
          Xem chi tiết
        </Link>
        <button type="button" className="journal-btn" onClick={() => consult("Bảng tin", entry.slug, course?.title)}>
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
      <p className="text-[22px] font-bold">Bạn cũng muốn có chứng chỉ như các học viên này?</p>
      <p className="mt-2">Để lại số điện thoại, tư vấn viên sẽ gợi ý lớp gần nhất phù hợp với bạn.</p>
      <button type="button" className="journal-btn mt-5" onClick={() => consult("Bảng tin · Thẻ gợi ý")}>
        NHẬN TƯ VẤN NGAY
      </button>
    </aside>
  )
}
