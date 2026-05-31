import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronLeft, ChevronRight, Clock, GraduationCap, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { RegistrationForm } from "@/components/site/registration-form"
import { courses } from "@/lib/site-data"
import { cn } from "@/lib/utils"

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return courses.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const course = courses.find((c) => c.slug === slug)
  if (!course) return {}
  return {
    title: course.title,
    description: `${course.targetAudience.slice(0, 120)}...`,
  }
}

const COURSE_IMAGES: Record<string, string> = {
  "nghiep-vu-van-thu-luu-tru-k29": "1427504494785-3a9ca7044f45",
  "ky-nang-song-k34": "1503676260728-1c00da094a0b",
  "nghiep-vu-su-pham-k30": "1524178232363-1fb2b075b655",
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params
  const course = courses.find((c) => c.slug === slug)
  if (!course) notFound()

  const imgId = COURSE_IMAGES[slug] ?? "1427504494785-3a9ca7044f45"
  const relatedCourses = courses.filter((c) => c.slug !== slug).slice(0, 3)

  return (
    <SitePageShell
      headerClassName="bg-vtn-blue text-white"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerContent={
        <Container className="pb-12 pt-6">
          <Link
            href="/khoa-hoc"
            className="inline-flex items-center gap-2 text-xs font-bold text-white/70 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
            Danh mục khoá học
          </Link>
          <div className="mt-4 inline-block rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">
            {course.category}
          </div>
          <h1 className="mt-3 max-w-2xl text-2xl font-black leading-tight text-white sm:text-3xl">
            {course.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-white/80">
            <span className="flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4" />
              {course.university}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {course.schedule}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              Khai giảng: {course.openDate}
            </span>
          </div>
        </Container>
      }
    >
      <section className="py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
            <article className="min-w-0">
              <div className="relative h-[320px] overflow-hidden rounded-2xl">
                <Image
                  src={`https://images.unsplash.com/photo-${imgId}?w=900&q=80`}
                  alt={course.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 700px"
                  priority
                />
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-vtn-blue p-5 text-white">
                  <p className="text-[11px] font-bold text-white/70">Học phí</p>
                  <p className="mt-1 text-xl font-black">
                    {course.tuition.toLocaleString("vi-VN")}đ
                  </p>
                  <p className="mt-1 text-[11px] text-white/60">
                    Nhóm 2+: -{course.groupDiscount.toLocaleString("vi-VN")}đ
                  </p>
                </div>
                <div className="rounded-2xl bg-vtn-lavender p-5">
                  <p className="text-[11px] font-bold text-vtn-dark/60">Hình thức</p>
                  <p className="mt-1 text-sm font-black text-vtn-dark">Trực tuyến</p>
                  <p className="mt-1 text-[11px] text-vtn-dark/60">Qua Google Meet</p>
                </div>
                <div className="rounded-2xl bg-vtn-lime p-5">
                  <p className="text-[11px] font-bold text-vtn-dark/60">Chứng chỉ</p>
                  <p className="mt-1 text-sm font-black text-vtn-dark">Bộ GD&ĐT</p>
                  <p className="mt-1 text-[11px] text-vtn-dark/60">Toàn quốc</p>
                </div>
              </div>

              <div className="mt-8">
                <h2 className="text-lg font-black text-vtn-blue">Đối tượng học viên</h2>
                <p className="mt-3 text-sm leading-7 text-vtn-dark/80">{course.targetAudience}</p>
              </div>

              <div className="mt-8">
                <h2 className="text-lg font-black text-vtn-blue">Giảng viên</h2>
                <ul className="mt-3 space-y-2">
                  {course.instructors.map((name) => (
                    <li key={name} className="flex items-center gap-2 text-sm text-vtn-dark/80">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-vtn-lime" />
                      {name}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <h2 className="text-lg font-black text-vtn-blue">Chương trình giảng dạy</h2>
                <div className="mt-4 space-y-3">
                  {course.syllabus.map((item, i) => (
                    <div key={i} className="flex gap-4 rounded-xl bg-white p-4 shadow-sm">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-vtn-blue text-[11px] font-black text-white">
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-sm font-black text-vtn-dark">{item.title}</p>
                        <p className="mt-1 text-xs leading-5 text-vtn-dark/65">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-vtn-blue/15 bg-vtn-lavender p-5 text-sm leading-6 text-vtn-dark/75">
                <span className="font-black text-vtn-blue">Chứng chỉ: </span>
                {course.certificateNote}
              </div>
            </article>

            <aside className="lg:sticky lg:top-6 lg:self-start">
              <RegistrationForm courseTitle={course.title} />
            </aside>
          </div>
        </Container>
      </section>

      {relatedCourses.length > 0 && (
        <section className="py-10">
          <h2 className="section-title">Khoá học liên quan</h2>
          <Container className="mt-8">
            <div className="grid gap-5 md:grid-cols-3">
              {relatedCourses.map((c) => (
                <Link key={c.slug} href={`/khoa-hoc/${c.slug}`}>
                  <div className="group overflow-hidden rounded-2xl border-0 shadow-md transition hover:shadow-lg">
                    <div className="relative h-[166px]">
                      <Image
                        src={`https://images.unsplash.com/photo-${COURSE_IMAGES[c.slug] ?? "1427504494785-3a9ca7044f45"}?w=500&q=75`}
                        alt={c.title}
                        fill
                        className="object-cover transition group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                    <div className="flex items-center gap-3 bg-vtn-blue p-4 text-white">
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-white/70">{c.category}</div>
                        <h3 className="mt-0.5 text-sm font-black leading-snug">{c.title}</h3>
                      </div>
                      <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[5px] bg-vtn-lime">
                        <ChevronRight className="h-3.5 w-3.5 text-vtn-blue" strokeWidth={2.5} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Button asChild className="btn-blue h-auto hover:bg-[#241f7a]">
                <Link href="/khoa-hoc">Khám phá thêm</Link>
              </Button>
            </div>
          </Container>
        </section>
      )}

      <div className="dark-divider" />
    </SitePageShell>
  )
}
