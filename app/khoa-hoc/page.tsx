"use client"

import { FormEvent, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Search, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/site/container"
import { Markdown } from "@/components/site/markdown"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { useChatModal } from "@/components/site/chat-modal"
import { resolveCourseSelection, searchCourses } from "@/lib/course-search"
import { categories, companyInfo, courses, universities } from "@/lib/site-data"
import type { Course } from "@/lib/types"
import { cn } from "@/lib/utils"

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

const defaultCourse = courses.find((c) => c.categoryId === "van-thu-luu-tru") ?? courses[0]

export default function CoursesPage() {
  const { openModal } = useConsultModal()
  const { openChat } = useChatModal()
  const [categoryId, setCategoryId] = useState(defaultCourse.categoryId)
  const [universityId, setUniversityId] = useState(defaultCourse.universityId)
  const [cohortCode, setCohortCode] = useState(defaultCourse.cohorts[0]?.code ?? "")
  const [gender, setGender] = useState("Nam")
  const [openInfo, setOpenInfo] = useState(true)
  const [openSyllabus, setOpenSyllabus] = useState(true)
  const [status, setStatus] = useState("")
  const [query, setQuery] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const detailRef = useRef<HTMLElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  const hasQuery = query.trim().length > 0
  const searchResults = hasQuery
    ? searchCourses(query, { courses, categories, universities })
    : []
  const dropdownOpen = searchOpen && hasQuery
  const showResults = dropdownOpen && searchResults.length > 0
  const showNoMatch = dropdownOpen && searchResults.length === 0

  // Deep-link: đọc ?course=<slug> lúc mount để pre-select đúng khoá (ADR-0002).
  // Dùng window.location thay vì useSearchParams để trang vẫn prerender static.
  // Áp lựa chọn sau frame đầu (rAF) để tránh setState đồng bộ trong effect.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("course")
    if (!slug) return
    const selection = resolveCourseSelection(slug, courses)
    if (!selection) return
    requestAnimationFrame(() => {
      setCategoryId(selection.categoryId)
      setUniversityId(selection.universityId)
      setCohortCode(selection.cohortCode)
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }, [])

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

  function selectCourse(course: Course) {
    setCategoryId(course.categoryId)
    setUniversityId(course.universityId)
    setCohortCode(course.cohorts[0]?.code ?? "")
    setQuery("")
    setSearchOpen(false)
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  const categoryIndex = categories.findIndex((c) => c.id === categoryId)
  const selectedCourse = courses.find(
    (c) => c.categoryId === categoryId && c.universityId === universityId,
  )
  const selectedCohort =
    selectedCourse?.cohorts.find((c) => c.code === cohortCode) ?? selectedCourse?.cohorts[0]

  const related = courses.filter((c) => c.categoryId === categoryId && c.slug !== selectedCourse?.slug)
  const relatedCourses = (related.length ? related : courses.filter((c) => c.slug !== selectedCourse?.slug)).slice(0, 3)
  const isErrorStatus = status.startsWith("Vui lòng")

  function rotateCategory(dir: number) {
    const next = (categoryIndex + dir + categories.length) % categories.length
    setCategoryId(categories[next].id)
  }

  function rotateUniversity(dir: number) {
    const index = universities.findIndex((item) => item.id === universityId)
    const next = (index + dir + universities.length) % universities.length
    setUniversityId(universities[next].id)
  }

  function rotateCohort(dir: number) {
    const cohorts = selectedCourse?.cohorts ?? []
    if (!cohorts.length) return
    const index = cohorts.findIndex((item) => item.code === selectedCohort?.code)
    const next = (index + dir + cohorts.length) % cohorts.length
    setCohortCode(cohorts[next].code)
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!form.get("name") || !form.get("phone") || !form.get("email")) {
      setStatus("Vui lòng nhập họ tên, số điện thoại và email.")
      return
    }
    event.currentTarget.reset()
    setStatus("Đã ghi nhận đăng ký demo. Tư vấn viên sẽ liên hệ trong bản tích hợp thật.")
  }

  return (
    <SitePageShell
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerContent={
        <Container className="hero-page-content flex-col gap-5">
          <h1 className="hero-page-title">Danh mục khoá học</h1>
          <div ref={searchRef} className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-vtn-primary" />
            <Input
              type="search"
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
              aria-controls="course-search-listbox"
              aria-autocomplete="list"
              placeholder="Tìm khoá học..."
              className="h-12 rounded-full border-transparent bg-white pl-11 pr-4 text-sm font-semibold text-vtn-ink shadow-[0_14px_30px_rgba(30,64,175,.18)] placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-vtn-secondary"
            />
            {showResults ? (
              <ul
                id="course-search-listbox"
                role="listbox"
                aria-label="Kết quả tìm kiếm khoá học"
                className="surface-card absolute left-0 right-0 top-[calc(100%+8px)] z-20 max-h-80 overflow-y-auto rounded-2xl p-1.5 text-left shadow-[0_18px_40px_rgba(30,64,175,.22)]"
              >
                {searchResults.map(({ course, university }) => (
                  <li key={course.slug} role="option" aria-selected={false}>
                    <button
                      type="button"
                      onClick={() => selectCourse(course)}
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
              <div className="surface-card absolute left-0 right-0 top-[calc(100%+8px)] z-20 rounded-2xl p-4 text-left shadow-[0_18px_40px_rgba(30,64,175,.22)]">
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
        </Container>
      }
    >
      <section className="section-dark py-4">
        <Container className="space-y-2">
          <div className="flex items-center justify-between gap-4 px-1 text-xs font-extrabold text-white/80">
            {/* <span id="course-category-filter">Danh mục khoá học</span> */}
            {/* <span className="font-semibold text-white/45">Vuốt để xem thêm</span> */}
          </div>
          <div className="flex items-center gap-3 overflow-hidden">
            <button className="has-tooltip grid h-9 w-9 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary" onClick={() => rotateCategory(-1)} aria-label="Danh mục trước" title="Danh mục trước" data-tooltip="Danh mục trước">
              <ChevronLeft className="h-6 w-6" />
            </button>
            <div className="no-scrollbar flex min-h-[64px] flex-1 items-center justify-start overflow-x-auto scroll-smooth" aria-labelledby="course-category-filter">
              {categories.map((item) => (
                <button
                  key={item.id}
                  className={cn(
                    "h-[56px] w-[124px] shrink-0 border-l border-white/15 px-3 text-xs font-semibold leading-tight text-white/64 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary",
                    categoryId === item.id && "bg-white/8 font-bold text-vtn-secondary shadow-[inset_0_-3px_0_#c6e217]",
                  )}
                  onClick={() => setCategoryId(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button className="has-tooltip grid h-9 w-9 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary" onClick={() => rotateCategory(1)} aria-label="Danh mục tiếp theo" title="Danh mục tiếp theo" data-tooltip="Danh mục tiếp theo">
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </Container>
      </section>

      <section className="py-12">
        <Container className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            {/* <div className="px-1 text-xs font-extrabold text-vtn-primary">Trường cấp chứng chỉ</div> */}
            <div className="primary-panel no-scrollbar flex h-14 w-full items-center gap-1 overflow-x-auto rounded-full p-1 text-white">
              <button className="has-tooltip grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/10" onClick={() => rotateUniversity(-1)} aria-label="Trường trước" title="Trường trước" data-tooltip="Trường trước">
                <ChevronLeft className="h-4 w-4" />
              </button>
              {universities.map((item) => (
                <button
                  key={item.id}
                  className={cn(
                    "h-full min-w-[120px] shrink-0 whitespace-pre-line rounded-full px-4 text-xs font-semibold leading-tight text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary",
                    universityId === item.id && "bg-white/8 font-extrabold text-vtn-secondary",
                  )}
                  onClick={() => setUniversityId(item.id)}
                >
                  {item.shortName}
                </button>
              ))}
              <button className="has-tooltip grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/10" onClick={() => rotateUniversity(1)} aria-label="Trường tiếp theo" title="Trường tiếp theo" data-tooltip="Trường tiếp theo">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="space-y-2">
            {/* <div className="px-1 text-xs font-extrabold text-vtn-primary">Khoá khai giảng</div> */}
            <div className="no-scrollbar flex h-14 w-full items-center gap-2 overflow-x-auto rounded-full border border-lime-300/70 bg-vtn-secondary p-1 shadow-[0_12px_28px_rgba(30,64,175,.12)]">
              <button className="has-tooltip grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-black/10" onClick={() => rotateCohort(-1)} aria-label="Khoá trước" title="Khoá trước" data-tooltip="Khoá trước">
                <ChevronLeft className="h-4 w-4" />
              </button>
              {(selectedCourse?.cohorts ?? []).map((item) => (
                <button
                  key={item.code}
                  className={cn(
                    "h-full flex-1 shrink-0 rounded-full px-3 text-xs font-bold text-vtn-ink/60 transition hover:bg-black/5 hover:text-vtn-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary",
                    selectedCohort?.code === item.code && "bg-vtn-primary font-extrabold text-white shadow-[0_6px_16px_rgba(30,64,175,.38)]",
                  )}
                  onClick={() => setCohortCode(item.code)}
                >
                  {item.code}
                </button>
              ))}
              <button className="has-tooltip grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-black/10" onClick={() => rotateCohort(1)} aria-label="Khoá tiếp theo" title="Khoá tiếp theo" data-tooltip="Khoá tiếp theo">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Container>
      </section>

      <section ref={detailRef} className="scroll-mt-24 pb-14">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <article>
              {selectedCourse && selectedCohort ? (
                <>
                  <div className="group h-[300px] w-full overflow-hidden rounded-2xl shadow-[0_14px_34px_rgba(30,64,175,.12)] ring-1 ring-blue-100/80">
                    <img
                      src={selectedCourse.image}
                      alt={selectedCourse.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <h2 className="mt-7 break-words text-[24px] font-extrabold leading-tight text-vtn-primary [overflow-wrap:anywhere]">
                    {selectedCourse.title} (Khóa {selectedCohort.code}) – Dự kiến khai giảng {formatDate(selectedCohort.startDate)}
                  </h2>
                  <div className="mt-5 space-y-2 text-[15px] leading-7 text-slate-700">
                    <Markdown source={selectedCourse.instructors} className="space-y-2" />
                    <p>
                      <strong>Thời gian học:</strong> {selectedCohort.schedule}
                    </p>
                  </div>

                  <button
                    className="mt-6 rounded-full border border-vtn-primary/20 bg-white/90 px-5 py-2.5 text-xs font-extrabold text-vtn-primary shadow-[0_8px_20px_rgba(30,64,175,.08)] transition hover:border-vtn-primary/35 hover:bg-vtn-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-expanded={openInfo}
                    aria-controls="course-info"
                    onClick={() => setOpenInfo((value) => !value)}
                  >
                    Thông tin khoá học
                  </button>
                  <div id="course-info" hidden={!openInfo} className="surface-card mt-4 space-y-3 rounded-2xl p-5 text-[15px] leading-7 text-slate-700">
                    <Markdown source={selectedCourse.info} />
                    <div className="space-y-1 border-t border-blue-100 pt-3">
                      <p><strong>Mọi thông tin liên hệ:</strong></p>
                      <p>{companyInfo.name}</p>
                      <p>{companyInfo.address}</p>
                      <p>Website: {companyInfo.website}</p>
                      <p>Hotline: {companyInfo.hotline}</p>
                    </div>
                  </div>

                  <button
                    className="mt-5 rounded-full border border-vtn-primary/20 bg-white/90 px-5 py-2.5 text-xs font-extrabold text-vtn-primary shadow-[0_8px_20px_rgba(30,64,175,.08)] transition hover:border-vtn-primary/35 hover:bg-vtn-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-expanded={openSyllabus}
                    aria-controls="course-syllabus"
                    onClick={() => setOpenSyllabus((value) => !value)}
                  >
                    Chương trình giảng dạy
                  </button>
                  <div id="course-syllabus" hidden={!openSyllabus} className="surface-card mt-4 space-y-3 rounded-2xl p-5 text-[15px] leading-7 text-slate-700">
                    <Markdown source={selectedCourse.syllabus} />
                  </div>
                </>
              ) : (
                <div className="surface-card grid h-[300px] place-items-center rounded-2xl border-dashed px-6 text-center text-sm font-semibold text-slate-500">
                  Khoá học cho lựa chọn này đang được cập nhật. Vui lòng chọn trường khác hoặc liên hệ tư vấn.
                </div>
              )}
            </article>

            <Card className="primary-panel h-fit rounded-2xl border border-blue-900/10 p-5 text-white">
              <h2 className="text-center text-lg font-extrabold">Đăng ký khoá học</h2>
              <p className="mt-2 text-center text-xs font-semibold leading-5 text-white/68">
                Các trường có dấu bắt buộc giúp tư vấn viên xác nhận lộ trình nhanh hơn.
              </p>
              <form className="mt-5 space-y-4" onSubmit={submitForm} noValidate>
                <div>
                  <Label htmlFor="name" className="text-sm font-semibold text-white">Họ và tên *</Label>
                  <Input id="name" name="name" required autoComplete="name" aria-invalid={isErrorStatus} className="mt-1.5 border-white/30 bg-white/10 text-white placeholder:text-white/50 focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ethnicity" className="text-sm font-semibold text-white">Dân tộc</Label>
                    <Input id="ethnicity" name="ethnicity" className="mt-1.5 border-white/30 bg-white/10 text-white focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-white">Giới tính</Label>
                    <div
                      className="mt-1.5 grid grid-cols-2 rounded-full border border-white/35 p-1"
                      role="radiogroup"
                      aria-label="Giới tính"
                    >
                      {["Nam", "Nữ"].map((item) => (
                        <button
                          type="button"
                          key={item}
                          role="radio"
                          aria-checked={gender === item}
                          className={cn("rounded-full py-2 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary", gender === item && "bg-vtn-secondary text-vtn-ink")}
                          onClick={() => setGender(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="birthday" className="text-sm font-semibold text-white">Ngày tháng năm sinh</Label>
                    <Input id="birthday" name="birthday" type="date" autoComplete="bday" className="mt-1.5 border-white/30 bg-white/10 text-white [color-scheme:dark] focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-sm font-semibold text-white">Số điện thoại *</Label>
                    <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={isErrorStatus} className="mt-1.5 border-white/30 bg-white/10 text-white focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="id-card" className="text-sm font-semibold text-white">Căn cước công dân</Label>
                    <Input id="id-card" name="id-card" inputMode="numeric" autoComplete="off" className="mt-1.5 border-white/30 bg-white/10 text-white focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
                  </div>
                  <div>
                    <Label htmlFor="issued-date" className="text-sm font-semibold text-white">Ngày cấp</Label>
                    <Input id="issued-date" name="issued-date" type="date" className="mt-1.5 border-white/30 bg-white/10 text-white [color-scheme:dark] focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email" className="text-sm font-semibold text-white">Email *</Label>
                  <Input id="email" name="email" type="email" inputMode="email" autoComplete="email" required aria-invalid={isErrorStatus} className="mt-1.5 border-white/30 bg-white/10 text-white focus-visible:bg-white/10 focus-visible:ring-vtn-secondary" />
                </div>
                <Button className="w-full rounded-full bg-vtn-secondary font-extrabold text-vtn-ink hover:bg-vtn-secondary-deep">GỬI ĐĂNG KÝ</Button>
                {status ? (
                  <p
                    className={cn("status-message", isErrorStatus ? "status-message-error" : "status-message-success")}
                    role="status"
                    aria-live="polite"
                  >
                    {status}
                  </p>
                ) : null}
              </form>
            </Card>
          </div>
        </Container>
      </section>

      <Container className="-mt-5">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-wrap items-center justify-between gap-8">
            <Button className="btn-red h-auto" onClick={openModal}>NHẬN TƯ VẤN NGAY</Button>
            <a className="inline-flex items-center gap-3 rounded-lg text-sm font-extrabold text-vtn-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href="#related">
              Tìm hiểu thêm <span className="grid h-8 w-8 place-items-center rounded-full bg-vtn-secondary"><ChevronRight className="h-4 w-4" /></span>
            </a>
          </div>
        </div>
      </Container>

      <section id="related" className="py-16 md:py-24">
        <Container>
          <h2 className="section-title">Khoá học liên quan</h2>
          <p className="section-sub">
            Những khoá cùng nhóm chứng chỉ bạn có thể quan tâm — so sánh nhanh để
            chọn lộ trình phù hợp nhất
          </p>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {relatedCourses.map((item) => (
              <OfferCard key={item.slug} title={item.title} imageUrl={item.image} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button className="btn-red h-auto" onClick={openModal}>Khám phá thêm</Button>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
