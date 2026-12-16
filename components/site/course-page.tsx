"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"

import { Container } from "@/components/site/container"
import { CourseDetail } from "@/components/site/course-detail"
import { OfferCard } from "@/components/site/offer-card"
import { PagedSlider } from "@/components/site/paged-slider"
import { SitePageShell } from "@/components/site/site-page-shell"
import { coursePath } from "@/lib/course-catalog"
import type { Course } from "@/lib/types"

// Trang riêng của một Course: /khoa-hoc/[slug] (ADR-0011). Dùng lại Course Detail View; tên khoá là <h1>.

type CoursePageProps = {
  course: Course
  /** Khoá Ngừng tuyển — trang vẫn mở, ghi rõ đã ngừng tuyển + nút tư vấn. */
  stopped: boolean
  /** Khoá học liên quan (chỉ khoá đang tuyển, cùng danh mục lên đầu) — server đã chọn và cắt gọn. */
  related: Pick<Course, "slug" | "title" | "image">[]
}

export function CoursePage({ course, stopped, related }: CoursePageProps) {
  const router = useRouter()

  return (
    <SitePageShell>
      <section className="vtn-section-lead pb-14">
        <Container>
          <Link href="/khoa-hoc" className="mb-6 inline-flex items-center gap-2 font-bold text-vtn-primary">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Danh mục khoá học
          </Link>
          <CourseDetail course={course} stopped={stopped} headingLevel={1} pagePath={coursePath(course.slug)} />
        </Container>
      </section>

      {/* COURSE-06 · Khoá học liên quan — mỗi thẻ mở trang riêng của khoá đó */}
      {related.length > 0 ? (
        <section id="related" className="vtn-section">
          <Container>
            <h2 className="section-title !mx-0 !text-left max-sm:!mx-auto max-sm:!text-center">Khoá học liên quan</h2>
            <div className="-mx-3 mt-12">
              <PagedSlider
                items={related}
                itemKey={(item) => item.slug}
                unit="khoá"
                lastLabel="Chọn khoá học khác"
                onLast={() => router.push("/khoa-hoc")}
                renderItem={(item) => (
                  <OfferCard
                    title={item.title}
                    imageUrl={item.image}
                    iconSrc="/course/showmore-course06-button.svg"
                    tooltipTitle={`Xem khoá ${item.title}`}
                    aria-label={`Xem khoá ${item.title}`}
                    onClick={() => router.push(coursePath(item.slug))}
                  />
                )}
              />
            </div>
          </Container>
        </section>
      ) : null}
    </SitePageShell>
  )
}
