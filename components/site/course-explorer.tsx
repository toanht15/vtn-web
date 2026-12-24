"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react"

import { useConsultModal } from "@/components/site/consult-modal"
import {
  courseDisplayTitle,
  currentCohort,
  defaultCategoryId,
  featuredCourse,
  formatCountdown,
  listedCategories,
  registrationDeadline,
} from "@/lib/course-catalog"
import type { Category, ExplorerCourse } from "@/lib/types"
import { useToday } from "@/lib/use-today"
import { vnNoBreak } from "@/lib/vn-text"

// HOME-04 · Khám phá các khoá học — cột danh mục + thẻ tím khoá đại diện (CONTEXT.md → Khoá đại diện).
// Server truyền danh mục + Khoá đại diện của từng danh mục (lib/content.ts → getHomeContent).

/** Đồng hồ chạy thật tới hết ngày hạn đăng ký (23:59:59 giờ người xem). */
function useCountdownText(deadline: string | null): string | null {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (!deadline) return
    const tick = () => setNow(Date.now())
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [deadline])
  if (!deadline || now === null) return null
  return formatCountdown(new Date(`${deadline}T23:59:59`).getTime() - now)
}

type CourseExplorerProps = {
  categories: Category[]
  courses: ExplorerCourse[]
  /** Dòng giảng viên theo slug khoá, server dựng sẵn từ Markdown: trang chủ khỏi tải bộ dựng Markdown. */
  instructors: Record<string, ReactNode>
}

export function CourseExplorer({ categories, courses, instructors }: CourseExplorerProps) {
  const barCategories = listedCategories(categories)
  const { openModal } = useConsultModal()
  const today = useToday()
  const [pickedCategoryId, setPickedCategoryId] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const categoryId = pickedCategoryId ?? defaultCategoryId(barCategories, courses, today)
  const category = categories.find((item) => item.id === categoryId)
  const course = featuredCourse(categoryId, courses)
  const cohort = course ? currentCohort(course, today) : null
  const deadline = course ? registrationDeadline(course, today) : null
  const countdown = useCountdownText(deadline)

  // Mũi tên ↑↓ (←→ trên điện thoại) mờ đi khi đã hết danh sách.
  function syncEdges() {
    const list = listRef.current
    if (!list) return
    const vertical = list.scrollHeight > list.clientHeight + 1
    const pos = vertical ? list.scrollTop : list.scrollLeft
    const max = vertical ? list.scrollHeight - list.clientHeight : list.scrollWidth - list.clientWidth
    setAtStart(pos <= 1)
    setAtEnd(pos >= max - 1)
  }

  useEffect(() => {
    syncEdges()
    window.addEventListener("resize", syncEdges)
    return () => window.removeEventListener("resize", syncEdges)
  }, [])

  function scrollList(direction: 1 | -1) {
    const list = listRef.current
    if (!list) return
    const vertical = list.scrollHeight > list.clientHeight + 1
    list.scrollBy({ [vertical ? "top" : "left"]: direction * (vertical ? 120 : 200), behavior: "smooth" })
  }

  return (
    <div className="course-explorer">
      <div className="course-explorer-cats">
        <button type="button" className="course-explorer-arrow" onClick={() => scrollList(-1)} disabled={atStart} aria-label="Danh mục phía trước">
          <ChevronUp className="h-5 w-5 max-[860px]:hidden" aria-hidden="true" />
          <ChevronLeft className="hidden h-5 w-5 max-[860px]:block" aria-hidden="true" />
        </button>
        <div ref={listRef} className="course-explorer-list no-scrollbar" onScroll={syncEdges}>
          {barCategories.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === categoryId}
              className="course-explorer-cat"
              onClick={() => setPickedCategoryId(item.id)}
            >
              <span>{item.shortLabel ?? item.label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="course-explorer-arrow" onClick={() => scrollList(1)} disabled={atEnd} aria-label="Danh mục phía sau">
          <ChevronDown className="h-5 w-5 max-[860px]:hidden" aria-hidden="true" />
          <ChevronRight className="hidden h-5 w-5 max-[860px]:block" aria-hidden="true" />
        </button>
      </div>

      {course ? (
        <article className="course-explorer-card" aria-live="polite">
          <div className="course-explorer-body">
            <h3 className="text-[25px] font-black leading-tight">{vnNoBreak(courseDisplayTitle(course, today))}</h3>
            <div className="course-explorer-info">
              {instructors[course.slug]}
              {cohort ? (
                <p>
                  <strong>Thời gian:</strong> {cohort.schedule}
                </p>
              ) : null}
              {course.audience ? (
                <p>
                  <strong>Đối tượng học:</strong> {course.audience}
                </p>
              ) : null}
              {course.certificate ? (
                <p>
                  <strong>Chứng chỉ:</strong> {course.certificate}
                </p>
              ) : null}
            </div>
            <div className="course-explorer-actions">
              <button
                type="button"
                className="h-[50px] shrink-0 rounded-[26px] bg-vtn-secondary px-7 text-[18px] font-black text-vtn-ink transition hover:-translate-y-0.5 hover:brightness-[.92]"
                onClick={() => openModal({ course: courseDisplayTitle(course, today), position: "Khám phá các khoá học", item: course.slug })}
              >
                NHẬN TƯ VẤN NGAY
              </button>
              {countdown ? (
                <p className="course-explorer-countdown">
                  <span>Thời gian đăng ký còn lại</span>
                  <strong className="tabular">{countdown}</strong>
                </p>
              ) : null}
            </div>
          </div>
          <div className="course-explorer-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={course.image} alt={course.imageAlt ?? course.title} width={330} height={495} loading="lazy" />
          </div>
        </article>
      ) : (
        <div className="course-explorer-card grid place-items-center gap-4 text-center">
          <div>
            <p className="text-[20px] font-bold">Danh mục {category?.label ?? ""} chưa có khoá học đang mở.</p>
            <button
              type="button"
              className="mt-5 h-[50px] rounded-[26px] bg-vtn-secondary px-7 text-[18px] font-black text-vtn-ink"
              onClick={() => openModal({ position: "Khám phá các khoá học", item: category?.label })}
            >
              NHẬN TƯ VẤN NGAY
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
