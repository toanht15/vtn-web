"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

import { useChatModal } from "@/components/site/chat-modal"
import { MIN_QUERY_LENGTH, resolveSubmitTarget, searchCourses } from "@/lib/course-search"
import { categories, courses, universities } from "@/lib/site-data"
import { cn } from "@/lib/utils"

type CourseSearchBarProps = {
  /**
   * Điều hướng khi chọn một kết quả. Homepage deep-link sang
   * `/khoa-hoc?course=<slug>`; trang /khoa-hoc lái bộ chọn inline (ADR-0001/0002).
   */
  onSelectCourse?: (slug: string) => void
  className?: string
}

const SEARCH_OPTIONS = { courses, categories, universities }

export function CourseSearchBar({ onSelectCourse, className }: CourseSearchBarProps) {
  const router = useRouter()
  const { openChat } = useChatModal()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [stuck, setStuck] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const results = searchCourses(query, SEARCH_OPTIONS)
  const enoughChars = query.trim().length >= MIN_QUERY_LENGTH
  const dropdownOpen = open && enoughChars
  const showResults = dropdownOpen && results.length > 0
  const showNoMatch = dropdownOpen && results.length === 0

  // Đóng dropdown khi bấm ra ngoài.
  useEffect(() => {
    if (!dropdownOpen) return
    function handlePointerDown(event: PointerEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [dropdownOpen])

  // Khi cuộn qua vị trí gốc, thanh search dính lại (desktop: đầu trang;
  // mobile: bottom sticky bar — xử lý bằng CSS).
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !("IntersectionObserver" in window)) return
    const io = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), {
      threshold: 0,
    })
    io.observe(sentinel)
    return () => io.disconnect()
  }, [])

  function selectCourse(slug: string) {
    setOpen(false)
    if (onSelectCourse) onSelectCourse(slug)
    else router.push(`/khoa-hoc?course=${encodeURIComponent(slug)}`)
  }

  /** Enter và icon kính lúp đều submit: tới khoá khớp nhất, hoặc mở Trợ lý tư vấn AI. */
  function submit() {
    const trimmed = query.trim()
    if (trimmed.length < MIN_QUERY_LENGTH) return
    const slug = resolveSubmitTarget(trimmed, SEARCH_OPTIONS)
    if (slug) selectCourse(slug)
    else {
      setOpen(false)
      openChat(trimmed)
    }
  }

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />
      <div className={cn("course-search-wrap", stuck && "is-stuck", className)}>
        <div ref={wrapRef} className="course-search relative">
          <form
            className="course-search-bar"
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
          >
            <label className="course-search-label" htmlFor="course-search-input">
              Tôi muốn tìm hiểu thêm về khóa bồi dưỡng
            </label>
            <input
              id="course-search-input"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false)
              }}
              role="combobox"
              aria-expanded={dropdownOpen}
              aria-controls="course-search-listbox"
              aria-autocomplete="list"
              className="course-search-input"
              placeholder="Nhập thông tin bạn muốn tìm kiếm"
            />
            <button type="submit" className="course-search-submit" aria-label="Tìm kiếm khoá học">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/home/search-home02-icon.svg" alt="" aria-hidden="true" className="h-6 w-6" />
            </button>
          </form>

          {showResults ? (
            <ul
              id="course-search-listbox"
              role="listbox"
              aria-label="Kết quả tìm kiếm khoá học"
              className="course-search-dropdown"
            >
              {results.map(({ course, university }) => (
                <li key={course.slug} role="option" aria-selected={false}>
                  <button type="button" onClick={() => selectCourse(course.slug)}>
                    <span className="block font-bold text-vtn-ink">{course.title}</span>
                    {university ? (
                      <span className="block text-[13px] font-medium text-slate-600">
                        {university.fullName}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {showNoMatch ? (
            <div className="course-search-dropdown p-4 text-left">
              <p className="font-bold text-vtn-ink">Không tìm thấy khoá phù hợp</p>
              <p className="mt-1 text-[13px] font-medium text-slate-600">
                Để Trợ lý Việt Tinh Nguyên gợi ý khoá phù hợp cho bạn.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  openChat(query.trim())
                }}
                className="btn-lime mt-3 inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[13px]"
              >
                Hỏi trợ lý Việt Tinh Nguyên
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
