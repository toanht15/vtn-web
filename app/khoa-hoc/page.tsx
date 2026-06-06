"use client"

import { FormEvent, useState } from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { useChatModal } from "@/components/site/chat-modal"
import { courseCategories, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn\nHồ Chí Minh", "Đại học Nhân văn\nHà Nội"]
const codes = ["K32", "K33", "K34", "K35", "K36"]

export default function CoursesPage() {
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
            {courseCategories.map((item, index) => (
              <button
                key={item.label}
                className={cn(
                  "h-[72px] w-[124px] shrink-0 border-l border-white/15 px-3 text-xs font-semibold leading-tight text-white/58 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime",
                  category === index && "bg-white/10 text-white",
                )}
                onClick={() => setCategory(index)}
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
          <div className="flex h-14 w-full items-center overflow-hidden rounded-full bg-vtn-purple p-1 text-white shadow-sm">
            <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-white/10">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {universities.map((item, index) => (
              <button
                key={item}
                className={cn(
                  "h-full flex-1 whitespace-pre-line rounded-full px-4 text-xs font-semibold leading-tight text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime",
                  university === index && "bg-white font-extrabold text-vtn-purple",
                )}
                onClick={() => setUniversity(index)}
              >
                {item}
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
            {codes.map((item, index) => (
              <button
                key={item}
                className={cn(
                  "h-full flex-1 shrink-0 rounded-full px-3 text-xs font-bold text-vtn-dark/65 transition hover:bg-white/30 hover:text-vtn-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-purple",
                  code === index && "bg-white font-extrabold text-vtn-dark shadow-sm",
                )}
                onClick={() => setCode(index)}
              >
                {item}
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
              <img
                src="https://picsum.photos/seed/course-detail/900/600"
                alt="Hình ảnh khoá học"
                className="h-[300px] w-full rounded-2xl object-cover shadow-sm ring-1 ring-blue-100"
              />
              <h2 className="mt-7 break-words text-[24px] font-extrabold leading-tight text-vtn-purple [overflow-wrap:anywhere]">
                Phương pháp giảng dạy Giá trị sống và Kỹ năng sống - Tổ chức hoạt động
                trải nghiệm và hoạt động giáo dục ngoài giờ (Khóa 34) - Dự kiến khai
                giảng 29/06/2026
              </h2>
              <div className="mt-5 space-y-2 text-[15px] leading-7 text-slate-700">
                <p>
                  <strong>Giảng viên:</strong> PGS.TS Nguyễn Văn Tường, TS. Nguyễn Viên
                  Thông, TS. Phan Công Khanh, TS. Khổng Quang, TS. Hồ Văn Phúc.
                </p>
                <p>
                  <strong>Thời gian học:</strong> 14 buổi, (18g30 - 21g30) học vào thứ 2
                  - 4 - 6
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
                <p><strong>Đối tượng học:</strong> người đang làm việc trong lĩnh vực văn thư - lưu trữ chưa có văn bằng đúng chuyên ngành, sở quản chứng chỉ nghiệp vụ để hoàn thiện hồ sơ.</p>
                <p><strong>Chứng chỉ:</strong> do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.</p>
                <p><strong>Hình thức học:</strong> trực tuyến trên Google Meet.</p>
                <p><strong>Học phí:</strong> 3.000.000 đồng/học viên (giảm thêm 200.000 đồng học phí theo nhóm 2 người).</p>
                <p><strong>Mọi thông tin liên hệ:</strong><br />Công ty Giáo dục Việt Tinh Nguyên<br />Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hòa, TP. HCM<br />Website: https://www.viettinhnguyen.vn/<br />Hotline: 038.260.2840 (Phòng Đào tạo)</p>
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
                <p><strong>Chuyên đề 1:</strong> Tổng quan về giá trị sống và kỹ năng sống.</p>
                <p><strong>Chuyên đề 2:</strong> Phương pháp và kỹ thuật giảng dạy giá trị sống và kỹ năng sống.</p>
                <p><strong>Chuyên đề 3:</strong> Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ.</p>
                <p><strong>Chuyên đề 4:</strong> Hướng dẫn thiết kế giáo án và thực hành.</p>
              </div>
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
            {offers.map((item, index) => (
              <OfferCard key={index} title={item.title} imageUrl={item.imageUrl} />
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
