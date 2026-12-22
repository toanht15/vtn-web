"use client"

import { useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CallbackForm } from "@/components/site/callback-form"
import { Markdown } from "@/components/site/markdown"
import { MediaPicture } from "@/components/site/media-picture"
import { useConsultModal } from "@/components/site/consult-modal"
import { useSiteSettings } from "@/components/site/site-settings"
import { telHref } from "@/lib/contact"
import { courseDisplayTitle, currentCohort } from "@/lib/course-catalog"
import { leadSource } from "@/lib/lead"
import { useToday } from "@/lib/use-today"
import { vnNoBreak } from "@/lib/vn-text"
import type { Course } from "@/lib/types"
import { cn } from "@/lib/utils"

// Course Detail View (COURSE-04 + COURSE-05 · form "Gọi lại cho tôi") — CONTEXT.md → Course Detail View.
// Dùng ở trang riêng /khoa-hoc/[slug] (tên khoá là <h1>) và inline trên /khoa-hoc (tên khoá là <h2>).

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

type CourseDetailProps = {
  course: Course
  /** Khoá Ngừng tuyển: ghi rõ đã ngừng tuyển + nút tư vấn, không hiện đợt/lịch khai giảng (CONTEXT.md → Ngừng tuyển). */
  stopped?: boolean
  /** Cấp heading của tên khoá: 1 ở trang riêng, 2 trên /khoa-hoc (đã có <h1> ẩn trong Headbanner). */
  headingLevel: 1 | 2
  /** Đường dẫn trang đang hiện khoá — để ghi Nguồn của Lead. */
  pagePath: string
}

export function CourseDetail({ course, stopped = false, headingLevel, pagePath }: CourseDetailProps) {
  const { companyInfo } = useSiteSettings()
  const { openModal } = useConsultModal()
  const today = useToday()
  const [showMore, setShowMore] = useState(false)
  const cohort = stopped ? null : currentCohort(course, today)
  const displayTitle = stopped ? course.title : courseDisplayTitle(course, today)
  const Heading = headingLevel === 1 ? "h1" : "h2"

  return (
    <>
      <div className="aspect-[3/1] w-full overflow-hidden max-[600px]:aspect-[2/1]">
        {course.imageMedia ? (
          // Ảnh từ Thư viện ảnh (#164): AVIF/WebP nhiều cỡ.
          <MediaPicture
            image={course.imageMedia}
            alt={course.imageAlt ?? course.title}
            sizes="(min-width: 1248px) 1200px, 100vw"
            priority={headingLevel === 1}
            className="h-full w-full object-cover"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={course.image}
            alt={course.title}
            width={1200}
            height={400}
            // Trang /khoa-hoc/[slug] (h1) mở đầu bằng ảnh này; trong /khoa-hoc nó nằm dưới màn hình đầu.
            loading={headingLevel === 1 ? "eager" : "lazy"}
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <div className="course-detail-grid">
        <article className="min-w-0 text-[18px] leading-[1.6] text-vtn-ink">
          <Heading className="break-words text-[25px] font-bold leading-[1.2] tracking-[-0.01em] [overflow-wrap:anywhere]">
            {vnNoBreak(displayTitle + (cohort ? ` – Dự kiến khai giảng ${formatDate(cohort.startDate)}` : ""))}
          </Heading>

          {stopped ? (
            <div className="surface-card mt-6 flex flex-col items-start gap-4 rounded-[18px] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <p>
                <strong>Khoá học này đã ngừng tuyển.</strong> Để lại thông tin, tư vấn viên sẽ giới thiệu khoá phù hợp
                đang mở.
              </p>
              <Button
                className="h-[50px] shrink-0 rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep max-sm:w-full"
                onClick={() => openModal({ course: course.title, position: "Khoá ngừng tuyển", item: course.slug })}
              >
                NHẬN TƯ VẤN NGAY
              </Button>
            </div>
          ) : null}

          <div className="course-detail-meta">
            <Markdown source={course.instructors} />
            {cohort ? (
              <p>
                <strong>Số buổi học:</strong> {cohort.sessionCount} buổi
              </p>
            ) : null}
          </div>

          <CourseSection title="Thông tin khoá học" id="course-info">
            {course.certificate ? <p><strong>Chứng chỉ:</strong> {course.certificate}</p> : null}
            <Markdown source={course.info} className="space-y-1" />
            <p className="pt-2">
              <strong>Mọi thông tin liên hệ:</strong>
              <br />
              {companyInfo.name}
              <br />
              {companyInfo.address}
              <br />
              Website: {companyInfo.website}
              <br />
              Hotline: <a href={telHref(companyInfo.hotline)} className="tap-inline">{companyInfo.hotline}</a> (Phòng Đào tạo)
            </p>
          </CourseSection>

          <CourseSection title="Chương trình giảng dạy" id="course-syllabus">
            <Markdown source={course.syllabus} className="space-y-1" />
          </CourseSection>

          <Collapse open={showMore} id="course-more">
            <div className="space-y-1 pt-6">
              {course.audience ? <p><strong>Đối tượng học:</strong> {course.audience}</p> : null}
              <p>{course.summary}</p>
            </div>
          </Collapse>

          <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              className="inline-flex items-center gap-3 text-[18px] font-bold text-vtn-primary"
              aria-expanded={showMore}
              aria-controls="course-more"
              onClick={() => setShowMore((value) => !value)}
            >
              {showMore ? "Thu gọn" : "Tìm hiểu thêm"}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/course/showmore-course04-button-01.svg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                className={cn("h-7 w-7 transition-transform duration-300", showMore && "rotate-180")}
              />
            </button>
            <Button
              className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep max-sm:w-full"
              onClick={() => openModal({ course: displayTitle, position: "Chi tiết khoá học", item: course.slug })}
            >
              NHẬN TƯ VẤN NGAY
            </Button>
          </div>
        </article>

        <CallbackForm key={course.slug} courseLabel={displayTitle} source={leadSource(pagePath, "Form gọi lại", course.slug)} />
      </div>
    </>
  )
}

/** Khối nội dung thu/mở được, chuyển động chiều cao 400ms (grid-rows trick). */
function Collapse({ open, id, children }: { open: boolean; id: string; children: ReactNode }) {
  return (
    <div
      id={id}
      className={cn("grid transition-[grid-template-rows] duration-[400ms] ease-out motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
      inert={!open}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  )
}

/** Nhãn "Thông tin khoá học" / "Chương trình giảng dạy" có mũi tên ⌄, bấm để thu/mở. */
function CourseSection({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="mt-8">
      <button
        type="button"
        className="course-pill inline-flex h-[50px] items-center gap-3 rounded-[16px] border-2 border-vtn-primary px-[18px] text-[18px] font-bold text-vtn-primary transition hover:bg-vtn-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        {title}
        <ChevronDown className={cn("h-5 w-5 transition-transform duration-[400ms]", open && "rotate-180")} aria-hidden="true" />
      </button>
      <Collapse open={open} id={id}>
        <div className="space-y-1 pt-4">{children}</div>
      </Collapse>
    </div>
  )
}
