"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Search, Sparkles, Users, GraduationCap, Award } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { useChatModal } from "@/components/site/chat-modal"
import { BlogPostModal } from "@/components/site/blog-post-modal"
import type { BlogPost } from "@/lib/types"
import { Markdown } from "@/components/site/markdown"
import { searchCourses } from "@/lib/course-search"
import { blogCategories, blogPosts, categories, courses, partnerBadges, universities } from "@/lib/site-data"
import { cn } from "@/lib/utils"

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

const categoryLabel = (id: string) => blogCategories.find((c) => c.id === id)?.label ?? id

const newsTabs: { id: string; label: string }[] = [
  { id: "all", label: "Mới nhất" },
  ...blogCategories,
]

const stats = [
  { label: "Đối tác liên kết", value: 15, icon: Users },
  { label: "Khoá học", value: 54, icon: GraduationCap },
  { label: "Khoá học đã diễn ra", value: 500, icon: Award },
]

const learningSteps = [
  { seed: "step1", label: "Đăng ký trực tuyến", image: "/images/generated/blog-enrollment-offer.jpg" },
  { seed: "step2", label: "Tư vấn lộ trình", image: "/images/generated/course-psychology-skills.jpg" },
  { seed: "step3", label: "Nộp hồ sơ", image: "/images/generated/course-admin-office.jpg" },
  { seed: "step4", label: "Nhận lịch học", image: "/images/generated/blog-education-news.jpg" },
  { seed: "step5", label: "Tham gia học", image: "/images/generated/course-classroom.jpg" },
  { seed: "step6", label: "Nhận chứng chỉ", image: "/images/generated/about-learner.jpg" },
]

const ZERO_COUNTDOWN = { days: "00", hours: "00", minutes: "00", seconds: "00" }

function useCountdown(targetDate: string) {
  const [value, setValue] = useState(ZERO_COUNTDOWN)

  useEffect(() => {
    const target = new Date(targetDate).getTime()
    const tick = () => {
      const diff = Math.max(0, target - Date.now())
      const d = Math.floor(diff / 86400000)
      const h = Math.floor((diff % 86400000) / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setValue({
        days: String(d).padStart(2, "0"),
        hours: String(h).padStart(2, "0"),
        minutes: String(m).padStart(2, "0"),
        seconds: String(s).padStart(2, "0"),
      })
    }
    tick()
    const interval = window.setInterval(tick, 1000)
    return () => window.clearInterval(interval)
  }, [targetDate])

  return value
}

function StatCounter({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const el = ref.current
    if (!el || !("IntersectionObserver" in window)) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let done = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || done) return
        done = true
        let current = 0
        const duration = value > 100 ? 1800 : 1200
        const step = value / (duration / 16)
        const timer = window.setInterval(() => {
          current = Math.min(value, current + step)
          setShown(Math.floor(current))
          if (current >= value) window.clearInterval(timer)
        }, 16)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [value])

  return <div ref={ref}>+{shown}</div>
}

export default function HomePage() {
  const { openModal } = useConsultModal()
  const { openChat } = useChatModal()
  const router = useRouter()
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null)
  const [query, setQuery] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  const hasQuery = query.trim().length > 0
  const searchResults = hasQuery
    ? searchCourses(query, { courses, categories, universities })
    : []
  const dropdownOpen = searchOpen && hasQuery
  const showResults = dropdownOpen && searchResults.length > 0
  const showNoMatch = dropdownOpen && searchResults.length === 0

  // Đóng dropdown khi click ra ngoài ô search.
  useEffect(() => {
    if (!dropdownOpen) return
    function handlePointerDown(event: PointerEvent) {
      if (!searchRef.current?.contains(event.target as Node)) {
        setSearchOpen(false)
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [dropdownOpen])

  // Chọn một kết quả search → deep-link sang /khoa-hoc, trang đó pre-select (#69, ADR-0002).
  function goToCourse(slug: string) {
    setSearchOpen(false)
    router.push(`/khoa-hoc?course=${encodeURIComponent(slug)}`)
  }
  // Khoá mặc định = khoá có hạn đăng ký gần nhất còn ở tương lai.
  const [defaultCourse] = useState(() => {
    const now = Date.now()
    const upcoming = courses
      .filter((c) => new Date(c.registrationDeadline).getTime() > now)
      .sort((a, b) => a.registrationDeadline.localeCompare(b.registrationDeadline))
    return upcoming[0] ?? courses[0]
  })
  const sortedPosts = useMemo(
    () => [...blogPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [],
  )
  const hotOffers = useMemo(() => blogPosts.filter((p) => p.hotOffer), [])
  const [sidebarOffset, setSidebarOffset] = useState(0)
  const SIDEBAR_VISIBLE = 6
  // Danh mục khoá học đang chọn (sidebar bên trái).
  const [sidebar, setSidebar] = useState(() =>
    Math.max(0, categories.findIndex((c) => c.id === defaultCourse.categoryId)),
  )
  // Trường đại học đang chọn (tab phía trên) — index trong danh sách trường có khoá thuộc danh mục.
  const [university, setUniversity] = useState(() => {
    const inCategory = courses.filter((c) => c.categoryId === defaultCourse.categoryId)
    const available = universities.filter((u) => inCategory.some((c) => c.universityId === u.id))
    return Math.max(0, available.findIndex((u) => u.id === defaultCourse.universityId))
  })
  const [newsTab, setNewsTab] = useState(0)

  const selectedCategory = categories[sidebar]
  // Các khoá thuộc danh mục đang chọn, và các trường thực sự có khoá trong danh mục đó.
  const coursesInCategory = useMemo(
    () => courses.filter((c) => c.categoryId === selectedCategory.id),
    [selectedCategory.id],
  )
  const availableUniversities = useMemo(
    () => universities.filter((u) => coursesInCategory.some((c) => c.universityId === u.id)),
    [coursesInCategory],
  )
  const universityIndex = Math.min(university, Math.max(0, availableUniversities.length - 1))
  const selectedUniversity = availableUniversities[universityIndex]
  const homeCourse =
    coursesInCategory.find((c) => c.universityId === selectedUniversity?.id) ??
    coursesInCategory[0] ??
    defaultCourse
  const homeCohort = homeCourse.cohorts[0]
  const countdown = useCountdown(homeCourse.registrationDeadline)

  // Đổi danh mục thì quay về trường đầu tiên có khoá trong danh mục đó.
  const selectCategory = (index: number) => {
    setSidebar(index)
    setUniversity(0)
  }

  const filteredNews = useMemo(() => {
    const tab = newsTabs[newsTab]
    return tab.id === "all" ? sortedPosts : sortedPosts.filter((post) => post.categoryId === tab.id)
  }, [newsTab, sortedPosts])

  return (
    <SitePageShell
      headerInnerClassName="h-full"
      headerProps={{ logoVariant: "grid" }}
      heroScrollTargetId="partners"
      heroVariant="home"
      showHeroScrollCue
      headerContent={
        <div className="absolute left-0 right-0 top-1/2 z-20 flex -translate-y-1/2 justify-center px-4">
          <div ref={searchRef} className="relative w-full max-w-[min(600px,calc(100vw-32px))]">
            <div className="primary-panel flex w-full min-w-0 items-center gap-2.5 overflow-hidden rounded-full border border-white/20 p-2 pl-3 shadow-[0_22px_48px_rgba(16,39,102,.28)]">
              <span className="hidden shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white sm:inline">
                Tôi muốn tìm hiểu thêm về khóa bồi dưỡng
              </span>
              <Input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setSearchOpen(true)
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setSearchOpen(false)
                }}
                aria-label="Tìm kiếm khoá học"
                role="combobox"
                aria-expanded={dropdownOpen}
                aria-controls="home-course-search-listbox"
                aria-autocomplete="list"
                className="h-10 w-0 min-w-0 flex-1 border-0 bg-transparent px-1 text-sm text-white shadow-none placeholder:text-white/65 focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                placeholder="Nhập thông tin bạn muốn tìm kiếm..."
              />
              <Button
                size="icon"
                className="has-tooltip tooltip-bottom h-10 w-10 shrink-0 rounded-full bg-vtn-secondary text-vtn-ink hover:bg-vtn-secondary-deep"
                onClick={() => openChat()}
                aria-label="Mở tìm kiếm tư vấn"
                title="Mở tìm kiếm tư vấn"
                data-tooltip="Mở tìm kiếm tư vấn"
              >
                <Search className="h-5 w-5" />
              </Button>
            </div>
            {showResults ? (
              <ul
                id="home-course-search-listbox"
                role="listbox"
                aria-label="Kết quả tìm kiếm khoá học"
                className="surface-card absolute left-0 right-0 top-[calc(100%+10px)] z-30 max-h-80 overflow-y-auto rounded-2xl p-1.5 text-left shadow-[0_18px_40px_rgba(16,39,102,.3)]"
              >
                {searchResults.map(({ course, university }) => (
                  <li key={course.slug} role="option" aria-selected={false}>
                    <button
                      type="button"
                      onClick={() => goToCourse(course.slug)}
                      className="block w-full rounded-xl px-4 py-2.5 text-left transition hover:bg-vtn-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
                    >
                      <span className="block text-sm font-semibold text-vtn-ink">{course.title}</span>
                      {university ? (
                        <span className="block text-xs font-medium text-slate-600">
                          {university.fullName}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {showNoMatch ? (
              <div className="surface-card absolute left-0 right-0 top-[calc(100%+10px)] z-30 rounded-2xl p-4 text-left shadow-[0_18px_40px_rgba(16,39,102,.3)]">
                <p className="text-sm font-semibold text-vtn-ink">Không tìm thấy khoá phù hợp</p>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  Để Trợ lý tư vấn AI gợi ý khoá phù hợp cho bạn.
                </p>
                <button
                  type="button"
                  onClick={() => openChat(query.trim())}
                  className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-vtn-secondary px-4 py-2 text-xs font-extrabold text-vtn-ink transition hover:bg-vtn-secondary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
                >
                  Hỏi trợ lý AI
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-vtn-primary text-white">
                    <Sparkles className="h-3 w-3" />
                  </span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      }
    >
      <section id="partners" className="overflow-hidden py-16 md:py-20">
        <h2 className="section-title">Đối tác uy tín</h2>
        <div className="mt-8 overflow-hidden">
          <div className="marquee-track flex w-max items-center gap-4 [animation:marquee_44s_linear_infinite] will-change-transform sm:gap-7">
            {[...partnerBadges, ...partnerBadges, ...partnerBadges].map((partner, index) => {
              const i = index % partnerBadges.length
              return (
                <div key={index} className="contents">
                  <span
                    className="shrink-0 rounded-full"
                    style={{
                      width: i % 2 ? 22 : 18,
                      height: i % 2 ? 22 : 18,
                      background: i % 3 === 0 ? "#c6e217" : i % 3 === 1 ? "#f24535" : "#5246f2",
                    }}
                  />
                  <span
                    className="partner-badge grid shrink-0 place-items-center whitespace-pre-line rounded-full border-[3px] border-white text-center font-extrabold leading-tight text-white shadow-[0_8px_20px_rgba(15,23,42,.14)]"
                    style={{
                      background: partner.background,
                      "--partner-size": `${Math.round(partner.size * 1.25)}px`,
                      "--partner-font": `${Math.round(partner.fontSize * 1.14)}px`,
                    } as CSSProperties}
                  >
                    {partner.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="relative py-16 md:py-24">
        <h2 className="section-title">Khám phá các khoá học</h2>
        <p className="section-sub">
          Cập nhật thông tin các khoá học mới nhất của những lớp bồi dưỡng chứng chỉ
          ngôn ngữ được cung cấp từ nhiều trường Đại học, cao đẳng uy tín
        </p>
        <Container className="mt-12 max-w-5xl">
          <div className="grid items-stretch gap-5 lg:grid-cols-[196px_1fr]">
            <aside className="surface-card flex h-full flex-col self-stretch overflow-hidden rounded-2xl">
              <button
                className="has-tooltip grid w-full shrink-0 place-items-center p-2.5 text-vtn-primary transition hover:bg-vtn-bg disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.max(0, v - 1))}
                disabled={sidebarOffset === 0}
                aria-label="Xem nhóm khoá học phía trên"
                title="Xem nhóm khoá học phía trên"
                data-tooltip="Nhóm khoá học phía trên"
              >
                <ChevronUp className="h-5 w-5" />
              </button>
              <div className="flex flex-1 flex-col">
                {categories.slice(sidebarOffset, sidebarOffset + SIDEBAR_VISIBLE).map((category, index) => {
                  const globalIndex = sidebarOffset + index
                  return (
                    <button
                      key={category.id}
                      className={cn(
                        "flex min-h-[48px] w-full flex-1 items-center border-t border-blue-100/70 px-4 py-3 text-left text-[13px] font-semibold leading-snug transition",
                        sidebar === globalIndex ? "bg-vtn-bg text-vtn-primary shadow-[inset_3px_0_0_#5246f2]" : "text-slate-600 hover:bg-blue-50/70 hover:text-vtn-ink",
                      )}
                      onClick={() => selectCategory(globalIndex)}
                    >
                      {category.label}
                    </button>
                  )
                })}
              </div>
              <button
                className="has-tooltip mt-auto grid w-full shrink-0 place-items-center border-t border-blue-100 p-2.5 text-vtn-primary transition hover:bg-vtn-bg disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.min(categories.length - SIDEBAR_VISIBLE, v + 1))}
                disabled={sidebarOffset >= categories.length - SIDEBAR_VISIBLE}
                aria-label="Xem nhóm khoá học phía dưới"
                title="Xem nhóm khoá học phía dưới"
                data-tooltip="Nhóm khoá học phía dưới"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </aside>

            <Card className="surface-panel h-full min-w-0 overflow-hidden rounded-2xl">
              <div className="primary-panel flex min-w-0 items-center gap-2 p-3">
                <button
                  className="has-tooltip grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/12 text-white transition hover:bg-white hover:text-vtn-primary active:translate-y-px disabled:opacity-40"
                  onClick={() => setUniversity((v) => Math.max(0, v - 1))}
                  disabled={universityIndex === 0}
                  aria-label="Trường đại học trước"
                  title="Trường đại học trước"
                  data-tooltip="Trường trước"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1">
                  {availableUniversities.map((item, index) => (
                    <button
                      key={item.id}
                      className={cn(
                        "max-w-[220px] shrink-0 rounded-full px-4 py-2.5 text-xs font-semibold text-white/75 transition hover:bg-white/10 hover:text-white",
                        universityIndex === index && "font-extrabold text-vtn-secondary",
                      )}
                      onClick={() => setUniversity(index)}
                    >
                      {item.shortName.replace("\n", " ")}
                    </button>
                  ))}
                </div>
                <button
                  className="has-tooltip grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/12 text-white transition hover:bg-white hover:text-vtn-primary active:translate-y-px disabled:opacity-40"
                  onClick={() => setUniversity((v) => Math.min(availableUniversities.length - 1, v + 1))}
                  disabled={universityIndex >= availableUniversities.length - 1}
                  aria-label="Trường đại học tiếp theo"
                  title="Trường đại học tiếp theo"
                  data-tooltip="Trường tiếp theo"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="primary-panel grid min-w-0 gap-7 px-6 pb-7 pt-5 text-white md:grid-cols-[minmax(0,1fr)_260px] lg:px-7">
                <div className="min-w-0">
                  <h3 className="break-words text-lg font-extrabold text-white">
                    {homeCourse.title}
                    {homeCohort ? ` (Khóa ${homeCohort.code})` : ""}
                  </h3>
                  <div className="mt-4 text-sm leading-7 text-white/86">
                    <Markdown source={homeCourse.instructors} className="space-y-1" />
                    {homeCohort ? (
                      <p className="mt-2">
                        <strong>Thời gian:</strong> {homeCohort.schedule}
                      </p>
                    ) : null}
                    <p className="mt-2">{homeCourse.summary}</p>
                  </div>
                  <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
                    <Button
                      className="btn-lime h-auto justify-self-start"
                      onClick={openModal}
                    >
                      NHẬN TƯ VẤN NGAY
                    </Button>
                    <div className="min-w-0">
                      <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-white/72">
                        Còn lại
                      </p>
                      <div className="flex items-start gap-2">
                        {[
                          { value: countdown.days, label: "ngày" },
                          { value: countdown.hours, label: "giờ" },
                          { value: countdown.minutes, label: "phút" },
                          { value: countdown.seconds, label: "giây" },
                        ].map((seg) => (
                          <div key={seg.label} className="flex flex-col items-center gap-1">
                            <span className="tabular flex min-w-[2.75rem] items-center justify-center rounded-lg bg-vtn-accent px-2 py-1.5 text-lg font-extrabold text-white shadow-[0_8px_18px_rgba(229,72,61,.24)]">
                              {seg.value}
                            </span>
                            <span className="text-[0.65rem] font-semibold text-white/72">
                              {seg.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <img
                  src={homeCourse.image}
                  alt={homeCourse.title}
                  className="min-h-[210px] w-full rounded-xl object-cover"
                />
              </div>
            </Card>
          </div>
        </Container>
      </section>

      <section className="relative py-16 md:py-24">
        <h2 className="section-title">Hôm nay có gì mới?</h2>
        <p className="section-sub">
          Tin tức tuyển sinh, kinh nghiệm ôn luyện và những câu chuyện học viên
          được cập nhật liên tục mỗi tuần
        </p>
        <div className="no-scrollbar mt-8 flex justify-start gap-2 overflow-x-auto px-4 sm:justify-center">
          {newsTabs.map((tab, index) => (
            <button
              key={tab.id}
              className={cn(
                "rounded-full border border-vtn-primary/20 bg-white/90 px-4 py-2.5 text-xs font-semibold text-vtn-primary shadow-[0_8px_20px_rgba(30,64,175,.08)] transition hover:border-vtn-primary/35 hover:bg-vtn-bg",
                newsTab === index && "bg-vtn-primary text-white shadow-[0_10px_24px_rgba(30,64,175,.18)] hover:bg-vtn-primary",
              )}
              onClick={() => setNewsTab(index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <Container className="relative mt-8 max-w-5xl">
          <div className="grid min-w-0 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.slice(0, 6).map((post) => (
              <Card key={post.slug} className="group interactive-lift surface-card cursor-pointer overflow-hidden rounded-2xl" onClick={() => setSelectedPost(post)}>
                <div className="h-44 w-full overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 bg-white/95 p-5 text-vtn-ink">
                  <h3 className="min-h-[48px] overflow-hidden text-sm font-bold leading-snug text-vtn-ink">{post.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{post.excerpt}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">{formatDate(post.publishedAt)}</span>
                    <span className="rounded-full bg-vtn-secondary px-3 py-1 text-xs font-bold text-vtn-ink">
                      {categoryLabel(post.categoryId)}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button asChild className="btn-red h-auto">
              <Link href="/blog">Xem thêm</Link>
            </Button>
          </div>
        </Container>
      </section>

      <section className="relative py-16 md:py-24">
        <h2 className="section-title">Ưu đãi đang chạy</h2>
        <p className="section-sub">
          Học phí ưu đãi và quà tặng có thời hạn — đăng ký sớm để giữ suất với
          mức tốt nhất
        </p>
        <Container className="mt-12 max-w-5xl">
          <div className="grid auto-rows-fr gap-5 md:grid-cols-3">
            {hotOffers.slice(0, 3).map((offer) => (
              <OfferCard
                key={offer.slug}
                title={offer.title}
                imageUrl={offer.image}
                className=""
                aria-label={`Mở ưu đãi ${offer.title}`}
                onClick={() => setSelectedPost(offer)}
              />
            ))}
          </div>
        </Container>
      </section>

      <section className="section-dark py-20 md:py-28">
        <h2 className="section-title">500+ học viên chọn Việt Tinh Nguyên</h2>
        <div className="mx-auto mt-14 grid w-[calc(100%-32px)] max-w-[1320px] gap-10 sm:grid-cols-3 sm:gap-14">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="text-center">
                <div className="relative mx-auto grid h-24 w-24 place-items-center">
                  <div className="absolute h-20 w-20 rounded-full bg-vtn-secondary/20" />
                  <Icon className="relative h-14 w-14 text-vtn-secondary" strokeWidth={1.6} />
                </div>
                <div className="tabular mt-4 text-5xl font-extrabold text-white sm:text-6xl">
                  <StatCounter value={stat.value} />
                </div>
                <div className="mt-2 text-base font-semibold text-white/70 sm:text-lg">{stat.label}</div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="overflow-hidden py-16 md:py-24">
        <h2 className="section-title">Đăng ký dễ dàng, học tập an tâm</h2>
        <p className="section-sub">
          Sáu bước rõ ràng từ lúc đăng ký đến khi cầm chứng chỉ trên tay — bạn
          luôn biết mình đang ở đâu trên lộ trình
        </p>
        <div className="mx-auto mt-12 w-full max-w-[1480px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {learningSteps.map((item, index) => (
              <div key={item.seed} className="group interactive-lift surface-card relative h-[340px] min-w-0 overflow-hidden rounded-2xl">
                <img
                  src={item.image}
                  alt={item.label}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-vtn-primary/90 text-sm font-extrabold text-white shadow-[0_8px_18px_rgba(15,23,42,.28)] ring-1 ring-white/30 backdrop-blur-sm">
                  {index + 1}
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 pt-12">
                  <p className="text-sm font-bold text-white">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </SitePageShell>
  )
}
