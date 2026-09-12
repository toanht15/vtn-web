"use client"

import { FormEvent, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/site/container"
import { Markdown } from "@/components/site/markdown"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { Headbanner } from "@/components/site/headbanner"
import { CourseSearchBar } from "@/components/site/course-search-bar"
import { useConsultModal } from "@/components/site/consult-modal"
import { resolveCourseSelection } from "@/lib/course-search"
import { categories, companyInfo, courseHeadbannerSlides, courses, universities } from "@/lib/site-data"
import type { Course } from "@/lib/types"
import { cn } from "@/lib/utils"

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

const defaultCourse = courses.find((c) => c.categoryId === "van-thu-luu-tru") ?? courses[0]

export default function CoursesPage() {
  const { openModal } = useConsultModal()
  const [categoryId, setCategoryId] = useState(defaultCourse.categoryId)
  const [universityId, setUniversityId] = useState(defaultCourse.universityId)
  const [cohortCode, setCohortCode] = useState(defaultCourse.cohorts[0]?.code ?? "")
  const [gender, setGender] = useState("Nam")
  const [openInfo, setOpenInfo] = useState(true)
  const [openSyllabus, setOpenSyllabus] = useState(true)
  const [status, setStatus] = useState("")
  const detailRef = useRef<HTMLElement>(null)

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

  function selectCourse(course: Course) {
    setCategoryId(course.categoryId)
    setUniversityId(course.universityId)
    setCohortCode(course.cohorts[0]?.code ?? "")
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
    <SitePageShell>
      <Headbanner slides={courseHeadbannerSlides} title="Danh mục khoá học" />
      <CourseSearchBar
        className="-mt-[38px]"
        onSelectCourse={(slug) => {
          const course = courses.find((item) => item.slug === slug)
          if (course) selectCourse(course)
        }}
      />

      {/* COURSE-03 · Danh mục khoá học — bộ chọn 3 tầng */}
      <section className="pt-16 md:pt-24">
        <Container>
          <h2 className="text-[25px] font-black text-vtn-primary">Danh mục khoá học</h2>

          {/* Tầng 1 — danh mục: thanh lime 1200x180 */}
          <div className="selector-bar selector-bar-category mt-8">
            <button
              className="selector-arrow"
              onClick={() => rotateCategory(-1)}
              aria-label="Danh mục trước"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/course/arrowblack-course03-slide.svg" alt="" aria-hidden="true" />
            </button>
            <div className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto scroll-smooth">
              {categories.map((item) => (
                <button
                  key={item.id}
                  aria-pressed={categoryId === item.id}
                  className={cn(
                    "shrink-0 rounded-[25px] px-5 py-3 text-[18px] font-bold text-vtn-ink transition",
                    categoryId === item.id ? "bg-white shadow-sm" : "hover:bg-white/45",
                  )}
                  onClick={() => setCategoryId(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              className="selector-arrow"
              onClick={() => rotateCategory(1)}
              aria-label="Danh mục tiếp theo"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/course/arrowblack-course03-slide.svg" alt="" aria-hidden="true" className="rotate-180" />
            </button>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[690fr_486fr]">
            {/* Tầng 2 — trường: thanh tím 690x99 */}
            <div className="selector-bar selector-bar-university">
              <button className="selector-arrow" onClick={() => rotateUniversity(-1)} aria-label="Trường trước">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/course/arrowwhite-course03-slide.svg" alt="" aria-hidden="true" />
              </button>
              <div className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto">
                {universities.map((item) => (
                  <button
                    key={item.id}
                    aria-pressed={universityId === item.id}
                    className={cn(
                      "h-[75px] shrink-0 whitespace-pre-line rounded-[25px] px-4 text-[18px] leading-tight text-white transition",
                      universityId === item.id ? "bg-white/20 font-black" : "font-medium hover:bg-white/10",
                    )}
                    onClick={() => setUniversityId(item.id)}
                  >
                    {item.shortName}
                  </button>
                ))}
              </div>
              <button className="selector-arrow" onClick={() => rotateUniversity(1)} aria-label="Trường tiếp theo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/course/arrowwhite-course03-slide.svg" alt="" aria-hidden="true" className="rotate-180" />
              </button>
            </div>

            {/* Tầng 3 — khoá (cohort): thanh lime 486x99, khoá đang chọn in đậm */}
            <div className="selector-bar selector-bar-cohort">
              <button className="selector-arrow" onClick={() => rotateCohort(-1)} aria-label="Khoá trước">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/course/arrowblack-course03-slide.svg" alt="" aria-hidden="true" />
              </button>
              <div className="no-scrollbar flex flex-1 items-center justify-around gap-1 overflow-x-auto">
                {(selectedCourse?.cohorts ?? []).map((item) => (
                  <button
                    key={item.code}
                    aria-pressed={selectedCohort?.code === item.code}
                    className={cn(
                      "shrink-0 rounded-[25px] px-4 py-2 text-[18px] text-vtn-ink transition",
                      selectedCohort?.code === item.code ? "font-black" : "font-medium hover:bg-black/5",
                    )}
                    onClick={() => setCohortCode(item.code)}
                  >
                    {item.code}
                  </button>
                ))}
              </div>
              <button className="selector-arrow" onClick={() => rotateCohort(1)} aria-label="Khoá tiếp theo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/course/arrowblack-course03-slide.svg" alt="" aria-hidden="true" className="rotate-180" />
              </button>
            </div>
          </div>
        </Container>
      </section>

      <section ref={detailRef} className="scroll-mt-24 pb-14">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[6fr_5fr] lg:items-start">
            <article>
              {selectedCourse && selectedCohort ? (
                <>
                  <div className="group h-[384px] w-full overflow-hidden rounded-[40px]">
                    <img
                      src={selectedCourse.image}
                      alt={selectedCourse.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <h2 className="mt-7 break-words text-[25px] font-black leading-tight text-vtn-ink [overflow-wrap:anywhere]">
                    {selectedCourse.title} (Khóa {selectedCohort.code}) – Dự kiến khai giảng {formatDate(selectedCohort.startDate)}
                  </h2>
                  <div className="mt-5 space-y-2 text-[18px] leading-7 text-vtn-ink">
                    <Markdown source={selectedCourse.instructors} className="space-y-2" />
                    <p>
                      <strong>Thời gian học:</strong> {selectedCohort.schedule}
                    </p>
                  </div>

                  <button
                    className="mt-6 h-[50px] rounded-[16px] border border-vtn-primary bg-vtn-bg px-6 text-[18px] font-bold text-vtn-primary transition hover:bg-vtn-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
                    aria-expanded={openInfo}
                    aria-controls="course-info"
                    onClick={() => setOpenInfo((value) => !value)}
                  >
                    Thông tin khoá học
                  </button>
                  <div id="course-info" hidden={!openInfo} className="surface-card mt-4 space-y-3 rounded-[18px] p-5 text-[18px] leading-7 text-vtn-ink">
                    <Markdown source={selectedCourse.info} />
                    <div className="space-y-1 border-t border-vtn-primary/15 pt-3">
                      <p><strong>Mọi thông tin liên hệ:</strong></p>
                      <p>{companyInfo.name}</p>
                      <p>{companyInfo.address}</p>
                      <p>Website: {companyInfo.website}</p>
                      <p>Hotline: {companyInfo.hotline}</p>
                    </div>
                  </div>

                  <button
                    className="mt-5 h-[50px] rounded-[16px] border border-vtn-primary bg-vtn-bg px-6 text-[18px] font-bold text-vtn-primary transition hover:bg-vtn-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
                    aria-expanded={openSyllabus}
                    aria-controls="course-syllabus"
                    onClick={() => setOpenSyllabus((value) => !value)}
                  >
                    Chương trình giảng dạy
                  </button>
                  <div id="course-syllabus" hidden={!openSyllabus} className="surface-card mt-4 space-y-3 rounded-[18px] p-5 text-[18px] leading-7 text-vtn-ink">
                    <Markdown source={selectedCourse.syllabus} />
                  </div>
                </>
              ) : (
                <div className="surface-card grid h-[300px] place-items-center rounded-2xl border-dashed px-6 text-center text-sm font-semibold text-slate-500">
                  Khoá học cho lựa chọn này đang được cập nhật. Vui lòng chọn trường khác hoặc liên hệ tư vấn.
                </div>
              )}
            </article>

            <Card className="primary-panel h-fit rounded-[40px] border-0 p-7 text-white lg:sticky lg:top-6">
              <h2 className="text-center text-[25px] font-black uppercase">Đăng ký khoá học</h2>
              <p className="mt-2 text-center text-xs font-semibold leading-5 text-white/68">
                Các trường có dấu bắt buộc giúp tư vấn viên xác nhận lộ trình nhanh hơn.
              </p>
              <form className="mt-5 space-y-4" onSubmit={submitForm} noValidate>
                <div>
                  <Label htmlFor="name" className="text-[18px] font-medium text-white">Họ và tên *</Label>
                  <Input id="name" name="name" required autoComplete="name" aria-invalid={isErrorStatus} className="mt-1.5 h-[50px] rounded-[15px] border-transparent bg-white text-vtn-ink placeholder:text-vtn-ink/50 focus-visible:ring-2 focus-visible:ring-vtn-secondary" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ethnicity" className="text-[18px] font-medium text-white">Dân tộc</Label>
                    <Input id="ethnicity" name="ethnicity" className="mt-1.5 h-[50px] rounded-[15px] border-transparent bg-white text-vtn-ink placeholder:text-vtn-ink/50 focus-visible:ring-2 focus-visible:ring-vtn-secondary" />
                  </div>
                  <div>
                    <Label className="text-[18px] font-medium text-white">Giới tính</Label>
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
                    <Label htmlFor="birthday" className="text-[18px] font-medium text-white">Ngày tháng năm sinh</Label>
                    <Input id="birthday" name="birthday" type="date" autoComplete="bday" className="mt-1.5 h-[50px] rounded-[15px] border-transparent bg-white text-vtn-ink placeholder:text-vtn-ink/50 focus-visible:ring-2 focus-visible:ring-vtn-secondary" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-[18px] font-medium text-white">Số điện thoại *</Label>
                    <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={isErrorStatus} className="mt-1.5 h-[50px] rounded-[15px] border-transparent bg-white text-vtn-ink placeholder:text-vtn-ink/50 focus-visible:ring-2 focus-visible:ring-vtn-secondary" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="id-card" className="text-[18px] font-medium text-white">Căn cước công dân</Label>
                    <Input id="id-card" name="id-card" inputMode="numeric" autoComplete="off" className="mt-1.5 h-[50px] rounded-[15px] border-transparent bg-white text-vtn-ink placeholder:text-vtn-ink/50 focus-visible:ring-2 focus-visible:ring-vtn-secondary" />
                  </div>
                  <div>
                    <Label htmlFor="issued-date" className="text-[18px] font-medium text-white">Ngày cấp</Label>
                    <Input id="issued-date" name="issued-date" type="date" className="mt-1.5 h-[50px] rounded-[15px] border-transparent bg-white text-vtn-ink placeholder:text-vtn-ink/50 focus-visible:ring-2 focus-visible:ring-vtn-secondary" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email" className="text-[18px] font-medium text-white">Email *</Label>
                  <Input id="email" name="email" type="email" inputMode="email" autoComplete="email" required aria-invalid={isErrorStatus} className="mt-1.5 h-[50px] rounded-[15px] border-transparent bg-white text-vtn-ink placeholder:text-vtn-ink/50 focus-visible:ring-2 focus-visible:ring-vtn-secondary" />
                </div>
                <div>
                  <Label htmlFor="interest" className="text-[18px] font-medium text-white">
                    Khoá học quan tâm
                  </Label>
                  {/* Auto-fill theo khoá đang xem; người dùng vẫn sửa được. */}
                  <Input
                    id="interest"
                    name="interest"
                    key={selectedCourse?.slug}
                    defaultValue={selectedCourse?.title ?? ""}
                    placeholder="Ghi rõ nhu cầu của bạn"
                    className="mt-1.5 h-[50px] rounded-[15px] border-transparent bg-white text-vtn-ink placeholder:text-vtn-ink/50 focus-visible:ring-2 focus-visible:ring-vtn-secondary"
                  />
                </div>
                <Button className="h-[50px] w-full rounded-[26px] bg-vtn-secondary text-[18px] font-black text-vtn-ink hover:bg-vtn-secondary-deep">
                  GỬI ĐĂNG KÝ
                </Button>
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
        <div className="grid gap-6 lg:grid-cols-[6fr_5fr] lg:items-start">
          <div className="flex flex-wrap items-center justify-between gap-8">
            <Button className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep" onClick={openModal}>NHẬN TƯ VẤN NGAY</Button>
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
              <OfferCard
                key={item.slug}
                title={item.title}
                imageUrl={item.image}
                iconSrc="/course/showmore-course06-button.svg"
                tooltipTitle={`Xem khoá ${item.title}`}
                aria-label={`Xem khoá ${item.title}`}
                onClick={() => selectCourse(item)}
              />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep" onClick={openModal}>Khám phá thêm</Button>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
