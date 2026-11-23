"use client"

import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { useChatModal } from "@/components/site/chat-modal"
import { wrapIndex } from "@/lib/carousel"
import { blogCategories, blogPosts, classJournal, courses } from "@/lib/site-data"
import { normalizeVietnamese, resolveSubmit, searchSite } from "@/lib/site-search"
import { keyboardInset, suggestMaxHeight } from "@/lib/visible-viewport"
import { useVisibleViewport } from "@/components/site/use-visible-viewport"
import { cn } from "@/lib/utils"

// Ô tìm kiếm (Site Search) — ô tìm kiếm duy nhất của site, xem CONTEXT.md → Ô tìm kiếm.

type SiteSearchProps = {
  /**
   * Chọn một khoá. Mặc định điều hướng `/khoa-hoc?course=<slug>`;
   * trang /khoa-hoc truyền vào để hiện khoá inline theo slug (ADR-0006).
   */
  onSelectCourse?: (slug: string) => void
  className?: string
}

const SEARCH_DATA = { courses, posts: blogPosts, blogCategories, journal: classJournal }
const SUGGEST_DELAY_MS = 150

type Option = { key: string; label: string; note?: string; group: "course" | "post" | "ask"; run: () => void }

/** Tô đậm đoạn khớp (so khớp không dấu, giữ nguyên chữ gốc). */
function highlight(text: string, query: string): ReactNode {
  const needle = normalizeVietnamese(query)
  const at = normalizeVietnamese(text).indexOf(needle)
  if (!needle || at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + needle.length)}</mark>
      {text.slice(at + needle.length)}
    </>
  )
}

export function SiteSearch({ onSelectCourse, className }: SiteSearchProps) {
  const router = useRouter()
  const { openChat } = useChatModal()
  const listboxId = useId()
  const [query, setQuery] = useState("")
  const [debounced, setDebounced] = useState("")
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [stuck, setStuck] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [focused, setFocused] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [suggestMax, setSuggestMax] = useState<number | undefined>(undefined)
  const wrapRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLFormElement>(null)
  const viewport = useVisibleViewport()
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), SUGGEST_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [query])

  const enoughChars = normalizeVietnamese(debounced).length >= 2
  const results = searchSite(debounced, SEARCH_DATA)
  const dropdownOpen = open && enoughChars

  function close() {
    setOpen(false)
    setActive(-1)
  }

  function selectCourse(slug: string) {
    close()
    if (onSelectCourse) onSelectCourse(slug)
    else router.push(`/khoa-hoc?course=${encodeURIComponent(slug)}`)
  }

  function ask(question: string) {
    close()
    openChat(question)
  }

  const options: Option[] = [
    ...results.courses.map<Option>((course) => ({
      key: `course-${course.slug}`,
      label: course.title,
      group: "course",
      run: () => selectCourse(course.slug),
    })),
    ...results.posts.map<Option>((article) => ({
      key: `${article.kind}-${article.slug}`,
      label: article.title,
      note: article.label,
      group: "post",
      run: () => {
        close()
        router.push(article.href)
      },
    })),
    { key: "ask", label: "Hỏi trợ lý Việt Tinh Nguyên", group: "ask", run: () => ask(query.trim()) },
  ]

  // Đóng dropdown khi bấm ra ngoài.
  useEffect(() => {
    if (!dropdownOpen) return
    function handlePointerDown(event: PointerEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) close()
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [dropdownOpen])

  // Cuộn qua vị trí gốc → thanh dính lại; điện thoại: cuộn xuống ẩn, cuộn lên hiện.
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !("IntersectionObserver" in window)) return
    const io = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    io.observe(sentinel)
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - lastY) > 6) setHidden(y > lastY)
      lastY = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  // Thanh nổi ở đáy (điện thoại) và gợi ý mở lên trên.
  useEffect(() => {
    const media = window.matchMedia("(max-width: 860px)")
    const sync = () => setMobile(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])
  const dockedBottom = stuck && mobile
  const keyboard = viewport ? keyboardInset(viewport) : 0

  // Danh sách gợi ý không tràn khỏi phần màn hình còn thấy (bàn phím ảo che đáy) — feedback Hiệp #2.
  useEffect(() => {
    const bar = barRef.current
    if (!dropdownOpen || !viewport || !bar) return
    const rect = bar.getBoundingClientRect()
    setSuggestMax(
      suggestMaxHeight({ ...viewport, barTop: rect.top, barBottom: rect.bottom, placement: dockedBottom ? "above" : "below" }),
    )
  }, [dropdownOpen, viewport, dockedBottom, keyboard])

  function submit() {
    if (active >= 0 && options[active]) {
      options[active].run()
      return
    }
    const target = resolveSubmit(query, SEARCH_DATA)
    if (target.type === "course") selectCourse(target.slug)
    else if (target.type === "ask") ask(target.question)
  }

  const groupTitle = { course: "Khoá học", post: "Bài viết & lớp học", ask: "Hoặc hỏi trực tiếp" }
  const nothingFound = results.courses.length === 0 && results.posts.length === 0

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />
      <div
        className={cn("site-search-wrap", stuck && "is-stuck", stuck && hidden && !dropdownOpen && !focused && "is-hidden", className)}
        // Điện thoại: bàn phím ảo bật → thanh nổi lên ngay trên bàn phím thay vì bị che (feedback Hiệp #1).
        style={dockedBottom && keyboard > 0 ? { bottom: 12 + keyboard } : undefined}
      >
        <div ref={wrapRef} className="site-search">
          <form
            ref={barRef}
            className="site-search-bar"
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
          >
            <label className="site-search-label" htmlFor={`${listboxId}-input`}>
              Tôi muốn tìm hiểu thêm về khóa <span className="whitespace-nowrap">bồi dưỡng</span>
            </label>
            <div className="site-search-field">
            <input
              id={`${listboxId}-input`}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setOpen(true)
                setActive(-1)
              }}
              onFocus={() => {
                setOpen(true)
                setFocused(true)
              }}
              onBlur={() => setFocused(false)}
              onKeyDown={(event) => {
                if (event.key === "Escape") close()
                if (!dropdownOpen) return
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault()
                  const step = event.key === "ArrowDown" ? 1 : -1
                  setActive((current) => (current < 0 && step < 0 ? options.length - 1 : wrapIndex(current + step, options.length)))
                }
              }}
              role="combobox"
              aria-expanded={dropdownOpen}
              aria-controls={listboxId}
              aria-activedescendant={dropdownOpen && active >= 0 ? `${listboxId}-${options[active]?.key}` : undefined}
              aria-autocomplete="list"
              autoComplete="off"
              className="site-search-input"
              placeholder="Nhập thông tin bạn muốn tìm kiếm"
            />
            <button type="submit" className="site-search-submit" aria-label="Tìm kiếm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/home/search-home02-icon.svg" alt="" aria-hidden="true" />
            </button>
            </div>
          </form>

          {dropdownOpen ? (
            <div className="site-search-dropdown" style={suggestMax ? { maxHeight: suggestMax } : undefined}>
              {nothingFound ? (
                <p className="site-search-empty">Chưa có khoá học hay bài viết trùng khớp với “{query.trim()}”.</p>
              ) : null}
              <ul id={listboxId} role="listbox" aria-label="Gợi ý tìm kiếm">
                {options.map((option, index) => (
                  <Fragment key={option.key}>
                    {index === 0 || options[index - 1].group !== option.group ? (
                      <li role="presentation" className="site-search-group">
                        {groupTitle[option.group]}
                      </li>
                    ) : null}
                    <li role="option" id={`${listboxId}-${option.key}`} aria-selected={active === index}>
                      <button
                        type="button"
                        tabIndex={-1}
                        className={cn("site-search-option", option.group === "ask" && "site-search-ask")}
                        data-active={active === index ? "true" : undefined}
                        onMouseEnter={() => setActive(index)}
                        onClick={option.run}
                      >
                        {option.group === "ask" ? (
                          <span className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/common/bot.svg" alt="" aria-hidden="true" />
                            {option.label}
                            {nothingFound ? " · hoặc nhận tư vấn" : ""}
                          </span>
                        ) : (
                          <span>{highlight(option.label, debounced)}</span>
                        )}
                        {option.note ? <small>{option.note}</small> : null}
                      </button>
                    </li>
                  </Fragment>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
