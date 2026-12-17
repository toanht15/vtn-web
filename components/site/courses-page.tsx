"use client"

import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Container } from "@/components/site/container"
import { CourseDetail } from "@/components/site/course-detail"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { Headbanner } from "@/components/site/headbanner"
import { SiteSearch } from "@/components/site/site-search"
import { CallbackForm } from "@/components/site/callback-form"
import { leadSource } from "@/lib/lead"
import { useConsultModal } from "@/components/site/consult-modal"
import { courseBySlug, featuredCourse, listedCategories, relatedCourses } from "@/lib/course-catalog"
import { PagedSlider } from "@/components/site/paged-slider"
import type { Category, Course, HeadbannerSlide } from "@/lib/types"

type CoursesPageProps = {
  headbannerSlides: HeadbannerSlide[]
  /** <h1> ẩn của trang (đúng headline in trong ảnh Headbanner); sửa ở Trang quản trị → Banner. */
  headbannerTitle: string
  categories: Category[]
  courses: Course[]
}

export function CoursesPage({ headbannerSlides, headbannerTitle, categories, courses }: CoursesPageProps) {
  const barCategories = listedCategories(categories)
  const defaultCategoryId = barCategories[0]?.id ?? ""
  const { openModal } = useConsultModal()
  // Khoá đang xem — định danh bằng slug (ADR-0006). Danh mục đang chọn suy từ khoá,
  // hoặc là danh mục vừa bấm khi danh mục đó chưa có khoá (selectedSlug = null).
  const [categoryId, setCategoryId] = useState(defaultCategoryId)
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    () => featuredCourse(defaultCategoryId, courses)?.slug ?? null,
  )
  const detailRef = useRef<HTMLElement>(null)
  const categoryBarRef = useRef<HTMLDivElement>(null)

  // ?cat=<categoryId> (link "Khoá học nổi bật" ở chân trang) → chọn sẵn danh mục đó, đọc lúc mount.
  // Áp lựa chọn sau frame đầu (rAF) để tránh setState đồng bộ trong effect.
  // Link cũ ?course=<slug> không tới đây: app/(site)/khoa-hoc/page.tsx chuyển hướng 308 sang /khoa-hoc/<slug> (ADR-0011).
  useEffect(() => {
    const cat = barCategories.find((item) => item.id === new URLSearchParams(window.location.search).get("cat"))
    if (!cat) return
    requestAnimationFrame(() => {
      selectCategory(cat.id)
      categoryBarRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    })
    // Chỉ đọc URL một lần lúc mount; danh mục/khoá là props tĩnh của trang (server truyền).
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const related = selectedCourse ? relatedCourses(selectedCourse.slug, courses) : courses

  function rotateCategory(dir: number) {
    const next = (Math.max(0, categoryIndex) + dir + barCategories.length) % barCategories.length
    selectCategory(barCategories[next].id)
  }

  return (
    <SitePageShell>
      <Headbanner slides={headbannerSlides} title={headbannerTitle} />
      <SiteSearch className="-mt-[37px] max-[860px]:-mt-[48px]" />

      {/* COURSE-03 · Danh mục khoá học — một thanh danh mục (Feedback v1) */}
      <section className="vtn-section-lead">
        <Container>
          <h2 className="section-title text-center">Danh mục khoá học</h2>

          <div ref={categoryBarRef} className="catbar">
            <button className="catbar-arrow" onClick={() => rotateCategory(-1)} aria-label="Danh mục trước">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/course/arrowwhite-course03-slide.svg" alt="" aria-hidden="true" className="rotate-180" />
            </button>
            <div className="catbar-viewport no-scrollbar">
              {barCategories.map((item) => (
                <button key={item.id} aria-pressed={categoryId === item.id} className="catbar-item" onClick={() => selectCategory(item.id)}>
                  <span>{item.shortLabel ?? item.label}</span>
                </button>
              ))}
            </div>
            <button className="catbar-arrow" onClick={() => rotateCategory(1)} aria-label="Danh mục tiếp theo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/course/arrowwhite-course03-slide.svg" alt="" aria-hidden="true" />
            </button>
          </div>
        </Container>
      </section>

      {/* COURSE-04 · Chi tiết khoá học + COURSE-05 · Form gọi lại */}
      <section ref={detailRef} className="scroll-mt-24 pb-14">
        <Container>
          {selectedCourse ? (
            <CourseDetail key={selectedCourse.slug} course={selectedCourse} headingLevel={2} pagePath="/khoa-hoc" />
          ) : (
            <div className="course-detail-grid">
              <article className="min-w-0 text-[18px] leading-[1.6] text-vtn-ink">
                <div className="surface-card grid min-h-[300px] place-items-center gap-4 rounded-[25px] px-6 py-10 text-center">
                  <p className="text-[18px] font-bold text-vtn-ink">
                    Danh mục {selectedCategory?.label ?? ""} chưa có khoá học đang mở.
                  </p>
                  <p className="text-[18px] text-vtn-ink">Để lại thông tin, tư vấn viên sẽ báo bạn khi có lớp mới.</p>
                  <Button className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep" onClick={() => openModal({ position: "Danh mục trống", item: selectedCategory?.label })}>
                    NHẬN TƯ VẤN NGAY
                  </Button>
                </div>
              </article>
              <CallbackForm key={categoryId} source={leadSource("/khoa-hoc", "Form gọi lại")} />
            </div>
          )}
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
