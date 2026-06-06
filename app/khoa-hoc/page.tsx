"use client"

import { FormEvent, useState } from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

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
import { categories, companyInfo, courses, universities } from "@/lib/site-data"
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

  const categoryIndex = categories.findIndex((c) => c.id === categoryId)
  const selectedCourse = courses.find(
    (c) => c.categoryId === categoryId && c.universityId === universityId,
  )
  const selectedCohort =
    selectedCourse?.cohorts.find((c) => c.code === cohortCode) ?? selectedCourse?.cohorts[0]

  const related = courses.filter((c) => c.categoryId === categoryId && c.slug !== selectedCourse?.slug)
  const relatedCourses = (related.length ? related : courses.filter((c) => c.slug !== selectedCourse?.slug)).slice(0, 3)

  function rotateCategory(dir: number) {
    const next = (categoryIndex + dir + categories.length) % categories.length
    setCategoryId(categories[next].id)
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
          <button className="inline-flex min-h-11 items-center gap-3 rounded-full bg-vtn-lime px-5 py-2 text-xs font-extrabold text-vtn-dark shadow-lg transition hover:bg-[#bce600] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime" onClick={openChat}>
            Khoá học muốn tìm
            <span className="grid h-7 w-7 place-items-center rounded-full bg-vtn-purple text-white">
              <Search className="h-3 w-3" />
            </span>
          </button>
        </Container>
      }
    >
      <section className="bg-vtn-dark py-8">
        <Container className="flex items-center gap-4 overflow-hidden">
          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime" onClick={() => rotateCategory(-1)}>
            <ChevronLeft className="h-9 w-9" />
          </button>
          <div className="no-scrollbar flex min-h-[96px] flex-1 items-start justify-start overflow-x-auto scroll-smooth">
            {categories.map((item) => (
              <button
                key={item.id}
                className={cn(
                  "h-[72px] w-[124px] shrink-0 border-l border-white/15 px-3 text-xs font-semibold leading-tight text-white/58 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime",
                  categoryId === item.id && "bg-white/10 text-white",
                )}
                onClick={() => setCategoryId(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime" onClick={() => rotateCategory(1)}>
            <ChevronRight className="h-9 w-9" />
          </button>
        </Container>
      </section>

      <section className="py-8">
        <Container className="grid gap-4 md:grid-cols-2">
          <div className="no-scrollbar flex h-14 w-full items-center gap-1 overflow-x-auto rounded-full bg-vtn-purple p-1 text-white shadow-sm">
            <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/10">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {universities.map((item) => (
              <button
                key={item.id}
                className={cn(
                  "h-full min-w-[120px] shrink-0 whitespace-pre-line rounded-full px-4 text-xs font-semibold leading-tight text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime",
                  universityId === item.id && "bg-white font-extrabold text-vtn-purple",
                )}
                onClick={() => setUniversityId(item.id)}
              >
                {item.shortName}
              </button>
            ))}
            <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/10">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="no-scrollbar flex h-14 w-full items-center gap-2 overflow-x-auto rounded-full border border-lime-300 bg-vtn-lime p-1 shadow-sm">
            <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-black/10">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {(selectedCourse?.cohorts ?? []).map((item) => (
              <button
                key={item.code}
                className={cn(
                  "h-full flex-1 shrink-0 rounded-full px-3 text-xs font-bold text-vtn-dark/65 transition hover:bg-white/30 hover:text-vtn-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-purple",
                  selectedCohort?.code === item.code && "bg-white font-extrabold text-vtn-dark shadow-sm",
                )}
                onClick={() => setCohortCode(item.code)}
              >
                {item.code}
              </button>
            ))}
            <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-black/10">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </Container>
      </section>

      <section className="pb-14">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <article>
              {selectedCourse && selectedCohort ? (
                <>
                  <img
                    src={selectedCourse.image}
                    alt={selectedCourse.title}
                    className="h-[300px] w-full rounded-2xl object-cover shadow-sm ring-1 ring-blue-100"
                  />
                  <h2 className="mt-7 break-words text-[24px] font-extrabold leading-tight text-vtn-purple [overflow-wrap:anywhere]">
                    {selectedCourse.title} (Khóa {selectedCohort.code}) – Dự kiến khai giảng {formatDate(selectedCohort.startDate)}
                  </h2>
                  <div className="mt-5 space-y-2 text-[15px] leading-7 text-slate-700">
                    <Markdown source={selectedCourse.instructors} className="space-y-2" />
                    <p>
                      <strong>Thời gian học:</strong> {selectedCohort.schedule}
                    </p>
                  </div>

                  <button
                    className="mt-6 rounded-full border border-vtn-purple/25 bg-white px-5 py-2.5 text-xs font-extrabold text-vtn-purple shadow-sm transition hover:bg-vtn-lavender focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-expanded={openInfo}
                    aria-controls="course-info"
                    onClick={() => setOpenInfo((value) => !value)}
                  >
                    Thông tin khoá học
                  </button>
                  <div id="course-info" hidden={!openInfo} className="mt-4 space-y-3 rounded-2xl border border-blue-100 bg-white p-5 text-[15px] leading-7 text-slate-700 shadow-sm">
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
                    className="mt-5 rounded-full border border-vtn-purple/25 bg-white px-5 py-2.5 text-xs font-extrabold text-vtn-purple shadow-sm transition hover:bg-vtn-lavender focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-expanded={openSyllabus}
                    aria-controls="course-syllabus"
                    onClick={() => setOpenSyllabus((value) => !value)}
                  >
                    Chương trình giảng dạy
                  </button>
                  <div id="course-syllabus" hidden={!openSyllabus} className="mt-4 space-y-3 rounded-2xl border border-blue-100 bg-white p-5 text-[15px] leading-7 text-slate-700 shadow-sm">
                    <Markdown source={selectedCourse.syllabus} />
                  </div>
                </>
              ) : (
                <div className="grid h-[300px] place-items-center rounded-2xl border border-dashed border-blue-200 bg-white px-6 text-center text-sm font-semibold text-slate-500">
                  Khoá học cho lựa chọn này đang được cập nhật. Vui lòng chọn trường khác hoặc liên hệ tư vấn.
                </div>
              )}
            </article>

            <Card className="h-fit rounded-2xl border border-blue-900/10 bg-vtn-purple p-5 text-white shadow-xl">
              <h2 className="text-center text-lg font-extrabold">ĐĂNG KÝ KHOÁ HỌC</h2>
              <form className="mt-5 space-y-4" onSubmit={submitForm}>
                <div>
                  <Label htmlFor="name" className="text-sm font-semibold text-white">Họ và tên</Label>
                  <Input id="name" name="name" className="mt-1.5 border-white/30 bg-white/10 text-white placeholder:text-white/50 focus-visible:ring-vtn-lime" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ethnicity" className="text-sm font-semibold text-white">Dân tộc</Label>
                    <Input id="ethnicity" name="ethnicity" className="mt-1.5 border-white/30 bg-white/10 text-white focus-visible:ring-vtn-lime" />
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
                          className={cn("rounded-full py-2 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime", gender === item && "bg-vtn-lime text-vtn-dark")}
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
                    <Input id="birthday" name="birthday" type="date" className="mt-1.5 border-white/30 bg-white/10 text-white [color-scheme:dark] focus-visible:ring-vtn-lime" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-sm font-semibold text-white">Số điện thoại</Label>
                    <Input id="phone" name="phone" type="tel" className="mt-1.5 border-white/30 bg-white/10 text-white focus-visible:ring-vtn-lime" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="id-card" className="text-sm font-semibold text-white">Căn cước công dân</Label>
                    <Input id="id-card" name="id-card" className="mt-1.5 border-white/30 bg-white/10 text-white focus-visible:ring-vtn-lime" />
                  </div>
                  <div>
                    <Label htmlFor="issued-date" className="text-sm font-semibold text-white">Ngày cấp</Label>
                    <Input id="issued-date" name="issued-date" type="date" className="mt-1.5 border-white/30 bg-white/10 text-white [color-scheme:dark] focus-visible:ring-vtn-lime" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email" className="text-sm font-semibold text-white">Email</Label>
                  <Input id="email" name="email" type="email" className="mt-1.5 border-white/30 bg-white/10 text-white focus-visible:ring-vtn-lime" />
                </div>
                <Button className="w-full rounded-full bg-vtn-lime font-extrabold text-vtn-dark hover:bg-[#bce600]">GỬI ĐĂNG KÝ</Button>
                {status ? <p className="text-center text-xs font-bold text-white">{status}</p> : null}
              </form>
            </Card>
          </div>
        </Container>
      </section>

      <Container className="-mt-5">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-wrap items-center justify-between gap-8">
            <Button className="btn-red h-auto" onClick={openModal}>NHẬN TƯ VẤN NGAY</Button>
            <a className="inline-flex items-center gap-3 rounded-lg text-sm font-extrabold text-vtn-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href="#related">
              Tìm hiểu thêm <span className="grid h-8 w-8 place-items-center rounded-full bg-vtn-lime"><ChevronRight className="h-4 w-4" /></span>
            </a>
          </div>
        </div>
      </Container>

      <section id="related" className="py-14">
        <Container>
          <h2 className="section-title">Khoá học liên quan</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {relatedCourses.map((item) => (
              <OfferCard key={item.slug} title={item.title} imageUrl={item.image} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button className="btn-red h-auto">Khám phá thêm</Button>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
