"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Container } from "@/components/site/container"
import { Markdown } from "@/components/site/markdown"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { Headbanner } from "@/components/site/headbanner"
import { SiteSearch } from "@/components/site/site-search"
import { CallbackForm } from "@/components/site/callback-form"
import { leadSource } from "@/lib/lead"
import { useConsultModal } from "@/components/site/consult-modal"
import { courseBySlug, courseDisplayTitle, currentCohort, featuredCourse, listedCategories, relatedCourses } from "@/lib/course-catalog"
import { PagedSlider } from "@/components/site/paged-slider"
import { categories, companyInfo, courseHeadbannerSlides, courses } from "@/lib/site-data"
import { useToday } from "@/lib/use-today"
import { vnNoBreak } from "@/lib/vn-text"
import type { Course } from "@/lib/types"
import { cn } from "@/lib/utils"

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

const barCategories = listedCategories(categories)
const defaultCategoryId = barCategories[0]?.id ?? ""

export default function CoursesPage() {
  const { openModal } = useConsultModal()
  const today = useToday()
  // Khoá đang xem — định danh bằng slug (ADR-0006). Danh mục đang chọn suy từ khoá,
  // hoặc là danh mục vừa bấm khi danh mục đó chưa có khoá (selectedSlug = null).
  const [categoryId, setCategoryId] = useState(defaultCategoryId)
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    () => featuredCourse(defaultCategoryId, courses)?.slug ?? null,
  )
  const [showMore, setShowMore] = useState(false)
  const detailRef = useRef<HTMLElement>(null)
  const categoryBarRef = useRef<HTMLDivElement>(null)

  // Deep-link: đọc ?course=<slug> lúc mount để pre-select đúng khoá (ADR-0002, ADR-0006).
  // Dùng window.location thay vì useSearchParams để trang vẫn prerender static.
  // Áp lựa chọn sau frame đầu (rAF) để tránh setState đồng bộ trong effect.
  // ?cat=<categoryId> (link "Khoá học nổi bật" ở chân trang) → chọn sẵn danh mục đó.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const course = courseBySlug(params.get("course") ?? "", courses)
    const cat = barCategories.find((item) => item.id === params.get("cat"))
    if (!course && !cat) return
    requestAnimationFrame(() => {
      if (course) selectCourse(course)
      else if (cat) {
        selectCategory(cat.id)
        categoryBarRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
      }
    })
  }, [])

  function selectCourse(course: Course) {
    setCategoryId(course.categoryId)
    setSelectedSlug(course.slug)
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  // Bấm danh mục → hiện khoá đại diện của danh mục đó (hoặc trạng thái trống).
  function selectCategory(id: string) {
    setCategoryId(id)
    setSelectedSlug(featuredCourse(id, courses)?.slug ?? null)
  }

  const categoryIndex = barCategories.findIndex((c) => c.id === categoryId)
  const selectedCategory = categories.find((c) => c.id === categoryId)
  const selectedCourse = courseBySlug(selectedSlug ?? "", courses)
  const selectedCohort = selectedCourse ? currentCohort(selectedCourse, today) : null

  const related = selectedCourse ? relatedCourses(selectedCourse.slug, courses) : courses

  function rotateCategory(dir: number) {
    const next = (Math.max(0, categoryIndex) + dir + barCategories.length) % barCategories.length
    selectCategory(barCategories[next].id)
  }

  return (
    <SitePageShell>
      <Headbanner slides={courseHeadbannerSlides} title="Danh mục khoá học" />
      <SiteSearch
        className="-mt-[37px] max-[860px]:-mt-[48px]"
        onSelectCourse={(slug) => {
          const course = courses.find((item) => item.slug === slug)
          if (course) selectCourse(course)
        }}
      />

      {/* COURSE-03 · Danh mục khoá học — một thanh danh mục (Feedback v1) */}
      <section className="vtn-section-lead">
        <Container>
          <h2 className="section-title text-center">Danh mục khoá học</h2>

          <div ref={categoryBarRef} className="selector-bar selector-bar-category mt-8">
            <button className="selector-arrow" onClick={() => rotateCategory(-1)} aria-label="Danh mục trước">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/course/arrowwhite-course03-slide.svg" alt="" aria-hidden="true" className="rotate-180" />
            </button>
            <div className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto scroll-smooth">
              {barCategories.map((item) => (
                <button
                  key={item.id}
                  aria-pressed={categoryId === item.id}
                  className={cn(
                    "shrink-0 rounded-[25px] px-5 py-3 text-[18px] font-bold transition-colors duration-150 hover:text-vtn-secondary",
                    categoryId === item.id ? "text-vtn-secondary" : "text-white",
                  )}
                  onClick={() => selectCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button className="selector-arrow" onClick={() => rotateCategory(1)} aria-label="Danh mục tiếp theo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/course/arrowwhite-course03-slide.svg" alt="" aria-hidden="true" />
            </button>
          </div>
        </Container>
      </section>

      {/* COURSE-04 · Chi tiết khoá học + COURSE-05 · Form gọi lại */}
      <section ref={detailRef} className="scroll-mt-24 pb-14 pt-[60px]">
        <Container>
          {selectedCourse ? (
            <div className="aspect-[3/1] w-full overflow-hidden rounded-[25px] max-[600px]:aspect-[4/3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selectedCourse.image} alt={selectedCourse.title} className="h-full w-full object-cover" />
            </div>
          ) : null}
          <div className="mt-10 grid gap-10 lg:grid-cols-[6fr_5fr] lg:items-start">
            <article className="min-w-0 text-[18px] leading-[1.6] text-vtn-ink">
              {selectedCourse ? (
                <>
                  <h2 className="break-words text-[25px] font-bold leading-tight [overflow-wrap:anywhere]">
                    {vnNoBreak(
                      courseDisplayTitle(selectedCourse, today) +
                        (selectedCohort ? ` – Dự kiến khai giảng ${formatDate(selectedCohort.startDate)}` : ""),
                    )}
                  </h2>
                  <div className="mt-5 space-y-1">
                    <Markdown source={selectedCourse.instructors} className="space-y-1" />
                    {selectedCohort ? (
                      <>
                        <p><strong>Số buổi học:</strong> {selectedCohort.sessionCount} buổi</p>
                        <p><strong>Thời gian học:</strong> {selectedCohort.schedule}</p>
                      </>
                    ) : null}
                  </div>

                  <CourseSection title="Thông tin khoá học" id="course-info">
                    {selectedCourse.certificate ? <p><strong>Chứng chỉ:</strong> {selectedCourse.certificate}</p> : null}
                    <Markdown source={selectedCourse.info} className="space-y-1" />
                    <p className="pt-2">
                      <strong>Mọi thông tin liên hệ:</strong>
                      <br />
                      {companyInfo.name}
                      <br />
                      {companyInfo.address}
                      <br />
                      Website: {companyInfo.website}
                      <br />
                      Hotline: {companyInfo.hotline}
                    </p>
                  </CourseSection>

                  <CourseSection title="Chương trình giảng dạy" id="course-syllabus">
                    <Markdown source={selectedCourse.syllabus} className="space-y-1" />
                  </CourseSection>

                  <Collapse open={showMore} id="course-more">
                    <div className="space-y-1 pt-6">
                      {selectedCourse.audience ? <p><strong>Đối tượng học:</strong> {selectedCourse.audience}</p> : null}
                      <p>{selectedCourse.summary}</p>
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
                        className={cn("h-7 w-7 transition-transform duration-300", showMore && "rotate-180")}
                      />
                    </button>
                    <Button
                      className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep max-sm:w-full"
                      onClick={() => openModal({ course: courseDisplayTitle(selectedCourse, today), position: "Chi tiết khoá học", item: selectedCourse.slug })}
                    >
                      NHẬN TƯ VẤN NGAY
                    </Button>
                  </div>
                </>
              ) : (
                <div className="surface-card grid min-h-[300px] place-items-center gap-4 rounded-[25px] px-6 py-10 text-center">
                  <p className="text-[18px] font-bold text-vtn-ink">
                    Danh mục {selectedCategory?.label ?? ""} chưa có khoá học đang mở.
                  </p>
                  <p className="text-[18px] text-vtn-ink">Để lại thông tin, tư vấn viên sẽ báo bạn khi có lớp mới.</p>
                  <Button className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep" onClick={() => openModal({ position: "Danh mục trống", item: selectedCategory?.label })}>
                    NHẬN TƯ VẤN NGAY
                  </Button>
                </div>
              )}
            </article>

            <CallbackForm
              key={selectedCourse?.slug ?? categoryId}
              courseLabel={selectedCourse ? courseDisplayTitle(selectedCourse, today) : undefined}
              source={leadSource("/khoa-hoc", "Form gọi lại", selectedCourse?.slug)}
            />
          </div>
        </Container>
      </section>

      {/* COURSE-06 · Khoá học liên quan — trượt theo trang tại chỗ */}
      <section id="related" className="vtn-section">
        <Container>
          <h2 className="section-title !mx-0 !text-left max-sm:!mx-auto max-sm:!text-center">Khoá học liên quan</h2>
          <div className="-mx-3 mt-12">
            <PagedSlider
              key={selectedCourse?.slug ?? categoryId}
              items={related}
              itemKey={(item) => item.slug}
              unit="khoá"
              lastLabel="Chọn khoá học khác"
              onLast={() => categoryBarRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
              renderItem={(item) => (
                <OfferCard
                  title={item.title}
                  imageUrl={item.image}
                  iconSrc="/course/showmore-course06-button.svg"
                  tooltipTitle={`Xem khoá ${item.title}`}
                  aria-label={`Xem khoá ${item.title}`}
                  onClick={() => selectCourse(item)}
                />
              )}
            />
          </div>
        </Container>
      </section>
    </SitePageShell>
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
        className="inline-flex h-[50px] items-center gap-3 rounded-[16px] border border-vtn-primary px-6 text-[18px] font-bold text-vtn-primary transition hover:bg-vtn-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"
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
