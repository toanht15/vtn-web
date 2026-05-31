"use client"

import { FormEvent, useState } from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { useChatModal } from "@/components/site/chat-modal"
import { courseCatalog, courseCategories, courseCodes, universities } from "@/lib/site-data"
import { cn } from "@/lib/utils"

export function CoursesClient() {
  const { openModal } = useConsultModal()
  const { openChat } = useChatModal()
  const [category, setCategory] = useState(4)
  const [university, setUniversity] = useState(0)
  const [code, setCode] = useState(2)
  const [gender, setGender] = useState("Nam")
  const [openInfo, setOpenInfo] = useState(true)
  const [openSyllabus, setOpenSyllabus] = useState(true)
  const [status, setStatus] = useState("")

  function rotateCategory(dir: number) {
    setCategory((value) => (value + dir + courseCategories.length) % courseCategories.length)
  }

  function rotateCode(dir: number) {
    setCode((value) => (value + dir + courseCodes.length) % courseCodes.length)
  }

  function rotateUniversity(dir: number) {
    setUniversity((value) => (value + dir + universities.length) % universities.length)
  }

  const selectedCategory = courseCategories[category]?.label ?? courseCategories[0].label
  const selectedUniversity = universities[university] ?? universities[0]
  const selectedCode = courseCodes[code] ?? courseCodes[0]
  const selectedCourse =
    courseCatalog.find(
      (course) =>
        course.category === selectedCategory &&
        course.university === selectedUniversity &&
        course.code === selectedCode,
    ) ??
    courseCatalog.find((course) => course.category === selectedCategory && course.university === selectedUniversity) ??
    courseCatalog.find((course) => course.category === selectedCategory) ??
    courseCatalog.find((course) => course.code === selectedCode) ??
    courseCatalog[0]
  const hasExactCourse =
    selectedCourse.category === selectedCategory &&
    selectedCourse.university === selectedUniversity &&
    selectedCourse.code === selectedCode
  const relatedCourses = courseCatalog
    .filter((course) => course.slug !== selectedCourse.slug)
    .filter((course) => course.category === selectedCourse.category || course.university === selectedCourse.university)
    .slice(0, 3)

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!form.get("name") || !form.get("phone") || !form.get("email")) {
      setStatus("Vui lòng nhập họ tên, số điện thoại và email.")
      return
    }
    event.currentTarget.reset()
    setStatus(`Đã ghi nhận đăng ký ${selectedCourse.title}. Tư vấn viên sẽ liên hệ trong bản tích hợp thật.`)
  }

  return (
    <SitePageShell
      headerClassName="bg-vtn-purple text-white"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerContent={
        <Container className="flex min-h-[380px] flex-wrap items-end justify-between gap-5 pb-12">
          <h1 className="text-[34px] font-black">Danh mục khoá học</h1>
          <button type="button" className="inline-flex items-center gap-3 rounded-full bg-vtn-lime px-5 py-2 text-xs font-black text-vtn-dark shadow-lg" onClick={openChat}>
            Khoá học muốn tìm
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20">
              <Search className="h-3 w-3" />
            </span>
          </button>
        </Container>
      }
    >
      <section className="bg-vtn-dark py-8">
        <Container className="flex items-center gap-4 overflow-hidden">
          <button type="button" aria-label="Danh mục trước" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white hover:bg-white/10" onClick={() => rotateCategory(-1)}>
            <ChevronLeft className="h-9 w-9" />
          </button>
          <div className="flex min-h-[96px] flex-1 items-start justify-center overflow-hidden">
            {courseCategories.map((item, index) => (
              <button
                key={item.label}
                type="button"
                className={cn(
                  "h-[64px] w-[118px] shrink-0 border-l border-white/20 px-3 text-[11px] font-black leading-tight text-white/55 transition hover:text-white",
                  category === index && "text-white",
                )}
                onClick={() => setCategory(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button type="button" aria-label="Danh mục tiếp theo" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white hover:bg-white/10" onClick={() => rotateCategory(1)}>
            <ChevronRight className="h-9 w-9" />
          </button>
        </Container>
      </section>

      <section className="py-8">
        <Container className="grid gap-4 md:grid-cols-2">
          <div className="flex h-14 w-full items-center overflow-hidden rounded-full bg-vtn-purple p-1 text-white">
            <button type="button" aria-label="Trường đại học trước" className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/10" onClick={() => rotateUniversity(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            {universities.map((item, index) => (
              <button
                key={item}
                type="button"
                className={cn(
                  "h-full flex-1 whitespace-pre-line rounded-full px-4 text-[11px] font-bold leading-tight text-white/75 transition hover:text-white",
                  university === index && "font-black text-white",
                )}
                onClick={() => setUniversity(index)}
              >
                {item.replace(" Hồ Chí Minh", "\nHồ Chí Minh").replace(" Hà Nội", "\nHà Nội")}
              </button>
            ))}
            <button type="button" aria-label="Trường đại học tiếp theo" className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/10" onClick={() => rotateUniversity(1)}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="no-scrollbar flex h-14 w-full items-center gap-2 overflow-x-auto rounded-full bg-vtn-lime p-1">
            <button type="button" aria-label="Mã khóa trước" className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-black/10" onClick={() => rotateCode(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            {courseCodes.map((item, index) => (
              <button
                key={item}
                type="button"
                className={cn(
                  "h-full flex-1 shrink-0 rounded-full px-3 text-xs font-bold text-vtn-dark/55 transition hover:text-vtn-dark",
                  code === index && "font-black text-vtn-dark",
                )}
                onClick={() => setCode(index)}
              >
                {item}
              </button>
            ))}
            <button type="button" aria-label="Mã khóa tiếp theo" className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-black/10" onClick={() => rotateCode(1)}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </Container>
      </section>

      <section className="pb-14">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <article>
              <div className="relative h-[300px] overflow-hidden rounded-[22px] bg-vtn-lavender">
                <Image
                  src={selectedCourse.image}
                  alt={selectedCourse.imageAlt}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 720px, 100vw"
                />
              </div>
              <h2 className="mt-7 text-[22px] font-black leading-tight text-vtn-purple">
                {selectedCourse.title}
              </h2>
              {!hasExactCourse ? (
                <p className="mt-3 rounded-2xl bg-vtn-lavender p-4 text-sm font-bold leading-6 text-vtn-purple">
                  Lịch khai giảng cho lựa chọn {selectedCategory} · {selectedUniversity} · {selectedCode} đang được cập nhật.
                  Dưới đây là khóa phù hợp gần nhất để bạn tham khảo.
                </p>
              ) : null}
              <div className="mt-5 space-y-2 text-sm leading-7">
                <p>
                  <strong>Giảng viên:</strong> {selectedCourse.teachers}
                </p>
                <p>
                  <strong>Thời gian học:</strong> {selectedCourse.schedule}
                </p>
              </div>

              <button type="button" className="mt-6 rounded-full border border-vtn-purple bg-white px-5 py-2 text-xs font-black text-vtn-purple" onClick={() => setOpenInfo((value) => !value)}>
                Thông tin khoá học
              </button>
              {openInfo ? (
                <div className="mt-4 space-y-3 rounded-2xl bg-white p-5 text-sm leading-7 shadow-sm">
                  <p><strong>Đối tượng học:</strong> {selectedCourse.audience}</p>
                  <p><strong>Chứng chỉ:</strong> {selectedCourse.certificate}</p>
                  <p><strong>Hình thức học:</strong> {selectedCourse.format}</p>
                  <p><strong>Học phí:</strong> {selectedCourse.tuition} (giảm thêm 200.000 đồng học phí theo nhóm 2 người).</p>
                  <p><strong>Mọi thông tin liên hệ:</strong><br />Công ty Giáo dục Việt Tinh Nguyên<br />Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hòa, TP. HCM<br />Website: https://www.viettinhnguyen.vn/<br />Hotline: 038.260.2840 (Phòng Đào tạo)</p>
                </div>
              ) : null}

              <button type="button" className="mt-5 rounded-full border border-vtn-purple bg-white px-5 py-2 text-xs font-black text-vtn-purple" onClick={() => setOpenSyllabus((value) => !value)}>
                Chương trình giảng dạy
              </button>
              {openSyllabus ? (
                <div className="mt-4 space-y-3 rounded-2xl bg-white p-5 text-sm leading-7 shadow-sm">
                  <p><strong>Chuyên đề 1:</strong> Tổng quan về giá trị sống và kỹ năng sống.</p>
                  <p><strong>Chuyên đề 2:</strong> Phương pháp và kỹ thuật giảng dạy giá trị sống và kỹ năng sống.</p>
                  <p><strong>Chuyên đề 3:</strong> Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ.</p>
                  <p><strong>Chuyên đề 4:</strong> Hướng dẫn thiết kế giáo án và thực hành.</p>
                </div>
              ) : null}
            </article>

            <Card className="h-fit rounded-[22px] border-0 bg-vtn-purple p-5 text-white shadow-xl">
              <h2 className="text-center text-lg font-black">ĐĂNG KÝ KHOÁ HỌC</h2>
              <form className="mt-5 space-y-4" onSubmit={submitForm}>
                <div>
                  <Label htmlFor="name" className="text-xs text-white">Họ và tên</Label>
                  <Input id="name" name="name" className="mt-1 border-white/30 bg-transparent text-white placeholder:text-white/70" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ethnicity" className="text-xs text-white">Dân tộc</Label>
                    <Input id="ethnicity" name="ethnicity" className="mt-1 border-white/30 bg-transparent text-white" />
                  </div>
                  <div>
                    <Label className="text-xs text-white">Giới tính</Label>
                    <div className="mt-1 grid grid-cols-2 rounded-full border border-white/35 p-1">
                      {["Nam", "Nữ"].map((item) => (
                        <button
                          type="button"
                          key={item}
                          className={cn("rounded-full py-2 text-xs font-black", gender === item && "bg-vtn-lime text-vtn-dark")}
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
                    <Label htmlFor="birthday" className="text-xs text-white">Ngày tháng năm sinh</Label>
                    <Input id="birthday" name="birthday" placeholder="dd/mm/yyyy" className="mt-1 border-white/30 bg-transparent text-white placeholder:text-white/70" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-xs text-white">Số điện thoại</Label>
                    <Input id="phone" name="phone" type="tel" className="mt-1 border-white/30 bg-transparent text-white" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="id-card" className="text-xs text-white">Căn cước công dân</Label>
                    <Input id="id-card" name="id-card" className="mt-1 border-white/30 bg-transparent text-white" />
                  </div>
                  <div>
                    <Label htmlFor="issued-date" className="text-xs text-white">Ngày cấp</Label>
                    <Input id="issued-date" name="issued-date" placeholder="dd/mm/yyyy" className="mt-1 border-white/30 bg-transparent text-white placeholder:text-white/70" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email" className="text-xs text-white">Email</Label>
                  <Input id="email" name="email" type="email" className="mt-1 border-white/30 bg-transparent text-white" />
                </div>
                <Button variant="primary" className="w-full">GỬI ĐĂNG KÝ</Button>
                {status ? <p className="text-center text-xs font-bold text-white">{status}</p> : null}
              </form>
            </Card>
          </div>
        </Container>
      </section>

      <Container className="-mt-5">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-wrap items-center justify-between gap-8">
            <Button variant="primary" className="h-auto px-5 py-3" onClick={openModal}>NHẬN TƯ VẤN NGAY</Button>
            <a className="inline-flex items-center gap-3 text-sm font-black" href="#related">
              Tìm hiểu thêm <span className="grid h-8 w-8 place-items-center rounded-full bg-vtn-lime"><ChevronRight className="h-4 w-4" /></span>
            </a>
          </div>
        </div>
      </Container>

      <section id="related" className="py-14">
        <Container>
          <h2 className="section-title">Khoá học liên quan</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {(relatedCourses.length ? relatedCourses : courseCatalog.slice(0, 3)).map((item) => (
              <OfferCard key={item.slug} title={item.title} image={item.image} imageAlt={item.imageAlt} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button variant="secondary" className="h-auto px-6 py-2">Khám phá thêm</Button>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
