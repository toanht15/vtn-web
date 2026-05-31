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
    setStatus("Đã ghi nhận đăng ký. Tư vấn viên sẽ liên hệ trong vòng 24 giờ.")
  }

  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-purple"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerBackground={
        <>
          <div className="hero-dots absolute inset-0" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-vtn-lime/20 blur-[70px]" />
        </>
      }
      headerContent={
        <Container className="pb-10 pt-3 text-white">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-1.5 text-[11px] font-bold">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-vtn-lime" />
                Đang mở đăng ký
              </span>
              <h1 className="mt-3 text-[clamp(24px,4vw,38px)] font-black leading-tight">
                Danh mục khoá học
              </h1>
            </div>
            <button
              className="inline-flex items-center gap-2 rounded-full bg-vtn-lime px-5 py-2.5 text-[12px] font-black text-vtn-dark transition hover:bg-[#c8ee00]"
              onClick={openChat}
            >
              Tìm khoá học phù hợp
              <Search className="h-3.5 w-3.5" />
            </button>
          </div>
        </Container>
      }
    >
      {/* Category browser */}
      <section className="bg-vtn-dark py-6">
        <Container className="flex items-center gap-3 overflow-hidden">
          <button
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/10"
            onClick={() => rotateCategory(-1)}
            aria-label="Danh mục trước"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="no-scrollbar flex flex-1 items-center overflow-x-auto">
            {courseCategories.map((item, index) => (
              <button
                key={item.label}
                className={cn(
                  "shrink-0 border-l border-white/15 px-4 py-3 text-[12px] font-bold leading-tight transition",
                  category === index
                    ? "text-vtn-lime"
                    : "text-white/50 hover:text-white",
                )}
                onClick={() => setCategory(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/10"
            onClick={() => rotateCategory(1)}
            aria-label="Danh mục tiếp theo"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </Container>
      </section>

      {/* University + Code selectors */}
      <section className="bg-vtn-lavender py-5">
        <Container className="grid gap-4 md:grid-cols-2">
          {/* University selector */}
          <div className="flex h-14 w-full items-center overflow-hidden rounded-full bg-vtn-purple p-1 text-white shadow-[0_2px_12px_rgba(81,66,243,.2)]">
            <button
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:bg-white/15"
              onClick={() => setUniversity((v) => (v - 1 + universities.length) % universities.length)}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {universities.map((item, index) => (
              <button
                key={item}
                className={cn(
                  "h-full flex-1 whitespace-pre-line rounded-full px-3 text-[11px] font-bold leading-tight transition",
                  university === index ? "text-white" : "text-white/55 hover:text-white",
                )}
                onClick={() => setUniversity(index)}
              >
                {item}
              </button>
            ))}
            <button
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:bg-white/15"
              onClick={() => setUniversity((v) => (v + 1) % universities.length)}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Code selector */}
          <div className="no-scrollbar flex h-14 w-full items-center gap-1 overflow-x-auto rounded-full bg-vtn-lime p-1 shadow-[0_2px_12px_rgba(212,245,0,.3)]">
            <button
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:bg-black/10"
              onClick={() => setCode((v) => Math.max(0, v - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {codes.map((item, index) => (
              <button
                key={item}
                className={cn(
                  "h-full flex-1 shrink-0 rounded-full px-3 text-xs font-bold transition",
                  code === index
                    ? "bg-vtn-dark text-white font-black"
                    : "text-vtn-dark/55 hover:text-vtn-dark",
                )}
                onClick={() => setCode(index)}
              >
                {item}
              </button>
            ))}
            <button
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:bg-black/10"
              onClick={() => setCode((v) => Math.min(codes.length - 1, v + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </Container>
      </section>

      {/* Course detail + registration form */}
      <section className="py-10">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <article>
              <img
                src="https://picsum.photos/seed/course-detail/900/600"
                alt="Hình ảnh khoá học"
                className="h-[300px] w-full rounded-2xl object-cover shadow-[0_4px_20px_rgba(0,0,0,.1)]"
              />
              <h2 className="mt-6 text-[clamp(18px,2.5vw,22px)] font-black leading-snug text-vtn-purple">
                Phương pháp giảng dạy Giá trị sống và Kỹ năng sống - Tổ chức hoạt động trải nghiệm
                và hoạt động giáo dục ngoài giờ (Khóa 34) - Dự kiến khai giảng 29/06/2026
              </h2>
              <div className="mt-5 space-y-2 rounded-2xl bg-vtn-lavender p-5 text-sm leading-7">
                <p>
                  <strong>Giảng viên:</strong> PGS.TS Nguyễn Văn Tường, TS. Nguyễn Viên Thông,
                  TS. Phan Công Khanh
                </p>
                <p><strong>Thời gian học:</strong> 14 buổi · 18h30–21h30 · Thứ 2, 4, 6</p>
              </div>

              {/* Course info toggle */}
              <button
                className="mt-5 rounded-full border-2 border-vtn-purple bg-white px-5 py-2 text-xs font-black text-vtn-purple transition hover:bg-vtn-purple hover:text-white"
                aria-expanded={openInfo}
                aria-controls="course-info"
                onClick={() => setOpenInfo((v) => !v)}
              >
                {openInfo ? "Ẩn" : "Xem"} thông tin khoá học
              </button>
              {openInfo && (
                <div
                  id="course-info"
                  className="mt-4 space-y-3 rounded-2xl bg-white p-5 text-sm leading-7 shadow-[0_2px_12px_rgba(0,0,0,.06)]"
                >
                  <p>
                    <strong>Đối tượng học:</strong> Người đang làm việc trong lĩnh vực văn thư -
                    lưu trữ chưa có văn bằng đúng chuyên ngành.
                  </p>
                  <p>
                    <strong>Chứng chỉ:</strong> do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị
                    toàn quốc.
                  </p>
                  <p><strong>Hình thức học:</strong> Trực tuyến qua Google Meet.</p>
                  <p>
                    <strong>Học phí:</strong> 3.000.000 đồng/học viên (giảm thêm 200.000 đồng
                    theo nhóm 2 người)
                  </p>
                  <p>
                    <strong>Hotline:</strong>{" "}
                    <a href="tel:0382602840" className="font-black text-vtn-purple hover:underline">
                      038.260.2840
                    </a>{" "}
                    (Phòng Đào tạo)
                  </p>
                </div>
              )}

              {/* Syllabus toggle */}
              <button
                className="mt-4 rounded-full border-2 border-vtn-purple bg-white px-5 py-2 text-xs font-black text-vtn-purple transition hover:bg-vtn-purple hover:text-white"
                aria-expanded={openSyllabus}
                aria-controls="course-syllabus"
                onClick={() => setOpenSyllabus((v) => !v)}
              >
                {openSyllabus ? "Ẩn" : "Xem"} chương trình giảng dạy
              </button>
              {openSyllabus && (
                <div
                  id="course-syllabus"
                  className="mt-4 space-y-3 rounded-2xl bg-white p-5 text-sm leading-7 shadow-[0_2px_12px_rgba(0,0,0,.06)]"
                >
                  <p><strong>Chuyên đề 1:</strong> Tổng quan về giá trị sống và kỹ năng sống.</p>
                  <p><strong>Chuyên đề 2:</strong> Phương pháp và kỹ thuật giảng dạy.</p>
                  <p><strong>Chuyên đề 3:</strong> Tổ chức hoạt động trải nghiệm và giáo dục ngoài giờ.</p>
                  <p><strong>Chuyên đề 4:</strong> Hướng dẫn thiết kế giáo án và thực hành.</p>
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <Button className="btn-red h-auto" onClick={openModal}>NHẬN TƯ VẤN NGAY</Button>
                <a href="#related" className="inline-flex items-center gap-2 text-sm font-black text-vtn-purple">
                  Khoá học liên quan
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-vtn-lime">
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </a>
              </div>
            </article>

            {/* Registration form */}
            <Card className="h-fit overflow-hidden rounded-2xl border-0 shadow-[0_8px_40px_rgba(81,66,243,.18)]">
              <div className="bg-vtn-purple px-6 py-5">
                <h2 className="text-center text-[15px] font-black text-white">ĐĂNG KÝ KHOÁ HỌC</h2>
                <p className="mt-1 text-center text-[11px] text-white/65">
                  Tư vấn viên sẽ liên hệ trong vòng 24 giờ
                </p>
              </div>
              <div className="bg-vtn-purple p-5">
                <form className="space-y-4" onSubmit={submitForm}>
                  <div>
                    <Label htmlFor="name" className="text-xs text-white/90">Họ và tên</Label>
                    <Input
                      id="name"
                      name="name"
                      className="mt-1 border-white/30 bg-white/10 text-white placeholder:text-white/40 focus-visible:border-white/60 focus-visible:ring-0"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="ethnicity" className="text-xs text-white/90">Dân tộc</Label>
                      <Input
                        id="ethnicity"
                        name="ethnicity"
                        className="mt-1 border-white/30 bg-white/10 text-white focus-visible:border-white/60 focus-visible:ring-0"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-white/90">Giới tính</Label>
                      <div
                        className="mt-1 grid grid-cols-2 rounded-full border border-white/30 p-1"
                        role="radiogroup"
                        aria-label="Giới tính"
                      >
                        {["Nam", "Nữ"].map((item) => (
                          <button
                            type="button"
                            key={item}
                            role="radio"
                            aria-checked={gender === item}
                            className={cn(
                              "rounded-full py-2 text-xs font-black transition",
                              gender === item ? "bg-vtn-lime text-vtn-dark" : "text-white/65 hover:text-white",
                            )}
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
                      <Label htmlFor="birthday" className="text-xs text-white/90">Ngày sinh</Label>
                      <Input
                        id="birthday"
                        name="birthday"
                        type="date"
                        className="mt-1 border-white/30 bg-white/10 text-white [color-scheme:dark] focus-visible:border-white/60 focus-visible:ring-0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-xs text-white/90">Số điện thoại</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        className="mt-1 border-white/30 bg-white/10 text-white focus-visible:border-white/60 focus-visible:ring-0"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="id-card" className="text-xs text-white/90">Căn cước công dân</Label>
                      <Input
                        id="id-card"
                        name="id-card"
                        className="mt-1 border-white/30 bg-white/10 text-white focus-visible:border-white/60 focus-visible:ring-0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="issued-date" className="text-xs text-white/90">Ngày cấp</Label>
                      <Input
                        id="issued-date"
                        name="issued-date"
                        type="date"
                        className="mt-1 border-white/30 bg-white/10 text-white [color-scheme:dark] focus-visible:border-white/60 focus-visible:ring-0"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-xs text-white/90">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      className="mt-1 border-white/30 bg-white/10 text-white focus-visible:border-white/60 focus-visible:ring-0"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full rounded-full bg-vtn-lime font-black text-vtn-dark hover:bg-[#c8ee00]"
                  >
                    GỬI ĐĂNG KÝ
                  </Button>
                  {status && (
                    <p className="rounded-xl bg-white/10 px-4 py-3 text-center text-xs font-bold text-white">
                      {status}
                    </p>
                  )}
                </form>
              </div>
            </Card>
          </div>
        </Container>
      </section>

      {/* Related courses */}
      <section id="related" className="bg-vtn-lavender py-14">
        <h2 className="section-title">Khoá học liên quan</h2>
        <Container className="mt-8">
          <div className="grid gap-5 md:grid-cols-3">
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
