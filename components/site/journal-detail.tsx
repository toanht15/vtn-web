"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

import { ClassConsultProvider, useClassConsult } from "@/components/site/class-consult"
import { JournalCard, formatJournalDate } from "@/components/site/class-journal-feed"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { courseTitle, journalCourseLabel, journalPhotoAlt } from "@/lib/class-journal"
import { coursePath } from "@/lib/course-catalog"
import type { ClassJournalEntry, CourseTitles } from "@/lib/types"

type JournalDetailProps = {
  entry: Omit<ClassJournalEntry, "body">
  /** Nội dung nhật ký, server đã dựng từ Markdown. */
  body: ReactNode
  /** Bài liên quan (relatedJournal) — server đã chọn. */
  related: ClassJournalEntry[]
  courseTitles: CourseTitles
}

export function JournalDetail(props: JournalDetailProps) {
  return (
    <ClassConsultProvider>
      <JournalDetailBody {...props} />
    </ClassConsultProvider>
  )
}

function JournalDetailBody({ entry, body, related, courseTitles }: JournalDetailProps) {
  const consult = useClassConsult()
  const title = courseTitle(entry.courseSlug, courseTitles)

  return (
    <SitePageShell>
      <section className="vtn-section-lead">
        <Container className="max-w-[860px]">
          <Link href="/lop-hoc-thuc-te" className="inline-flex items-center gap-2 font-bold text-vtn-primary">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Lớp học thực tế
          </Link>
          <p className="mt-6 text-[15px] text-vtn-ink/75">
            {formatJournalDate(entry.date)} · <span className="journal-type">{entry.type}</span>
          </p>
          <h1 className="mt-2 text-[36px] font-bold leading-tight text-vtn-ink max-[860px]:text-[28px]">{entry.title}</h1>

          <table className="journal-table">
            <tbody>
              <tr><th scope="row">Khoá</th><td>{journalCourseLabel(entry, courseTitles)}</td></tr>
              <tr><th scope="row">Ngày</th><td>{formatJournalDate(entry.date)}</td></tr>
              <tr><th scope="row">Địa điểm / hình thức</th><td>{entry.place} · {entry.mode}</td></tr>
              <tr><th scope="row">Số học viên</th><td>{entry.students}</td></tr>
              <tr><th scope="row">Chứng chỉ</th><td>{entry.certificate}</td></tr>
            </tbody>
          </table>

          {body}

          <div className="journal-gallery">
            {entry.photos.map((src, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src + index} src={src} alt={journalPhotoAlt(entry, index)} loading="lazy" />
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <button type="button" className="journal-btn" onClick={() => consult("Trang bài nhật ký", entry.slug, title)}>
              NHẬN TƯ VẤN NGAY
            </button>
            {title ? (
              <Link href={coursePath(entry.courseSlug)} className="journal-btn journal-btn-ghost">
                Xem khoá học
              </Link>
            ) : null}
          </div>
        </Container>
      </section>

      {related.length ? (
        <section className="vtn-section">
          <Container className="max-w-[860px]">
            <h2 className="section-title !mx-0 !max-w-none !text-left max-sm:!text-center">Bài liên quan</h2>
            <div className="mt-10 grid gap-6">
              {related.map((item) => (
                <JournalCard key={item.slug} entry={item} courseTitles={courseTitles} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </SitePageShell>
  )
}
