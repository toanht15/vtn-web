"use client"

import { FormEvent, useState } from "react"
import Image from "next/image"
import { ArrowRight, BookOpenCheck, CheckCircle2, ChevronLeft, ChevronRight, Search, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { useChatModal } from "@/components/site/chat-modal"
import { courseCategories, educationImages, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
const codes = ["K32", "K33", "K34", "K35", "K36"]
const highlights = [
  "14 buổi học, lịch tối thứ 2 - 4 - 6",
  "Tài liệu học tập gửi trước từng chuyên đề",
  "Hỗ trợ hồ sơ đến khi hoàn tất chứng chỉ",
]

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
      mainClassName="site-surface"
      headerClassName="premium-hero"
      headerInnerClassName="min-h-[540px] pb-16 pt-32 md:pt-36"
      headerProps={{ logoVariant: "grid" }}
      headerBackground={<div className="absolute inset-y-0 right-0 hidden w-[38%] bg-vtn-blue/10 [clip-path:polygon(24%_0,100%_0,100%_100%,0_100%)] lg:block" />}
      headerContent={
        <Container className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
          <div data-reveal>
            <span className="eyebrow">Danh mục khóa học</span>
            <h1 className="mt-6 max-w-4xl text-[44px] font-black leading-[1.04] text-vtn-dark md:text-[70px]">
              Chọn đúng chương trình, đúng chứng chỉ, đúng thời điểm.
            </h1>
            <p className="mt-6 max-w-2xl text-base font-medium leading-8 text-vtn-dark/70">
              Tra cứu nhóm nghiệp vụ, khóa khai giảng và hình thức học phù hợp với hồ sơ công việc của bạn.
            </p>
          </div>
          <button className="magnetic-button group bg-vtn-blue text-white hover:bg-vtn-blue-deep" onClick={openChat} data-reveal>
            Tìm khóa học
            <span className="button-orb bg-white/15 text-white">
              <Search className="h-4 w-4" strokeWidth={1.45} />
            </span>
          </button>
        </Container>
      }
    >
      <section className="py-10">
        <Container className="bezel" data-reveal>
          <div className="bezel-core flex items-center gap-3 overflow-hidden p-3">
            <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-vtn-lavender text-vtn-blue motion-smooth hover:bg-vtn-blue hover:text-white" onClick={() => rotateCategory(-1)} aria-label="Danh mục trước">
              <ChevronLeft className="h-5 w-5" strokeWidth={1.45} />
            </button>
            <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
              {courseCategories.map((item, index) => (
                <button
                  key={item.label}
                  className={cn(
                    "min-h-12 shrink-0 rounded-full px-5 text-xs font-black motion-smooth",
                    category === index
                      ? "bg-vtn-blue text-white"
                      : "bg-vtn-lavender text-vtn-dark/65 hover:bg-vtn-blue hover:text-white",
                  )}
                  onClick={() => setCategory(index)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-vtn-lavender text-vtn-blue motion-smooth hover:bg-vtn-blue hover:text-white" onClick={() => rotateCategory(1)} aria-label="Danh mục tiếp theo">
              <ChevronRight className="h-5 w-5" strokeWidth={1.45} />
            </button>
          </div>
        </Container>
      </section>

      <section className="py-12 md:py-20">
        <Container>
          <div className="grid gap-5 md:grid-cols-2" data-reveal>
            <div className="bezel">
              <div className="bezel-core flex min-h-16 items-center gap-2 overflow-hidden p-2">
                {universities.map((item, index) => (
                  <button
                    key={item}
                    className={cn(
                      "h-12 flex-1 rounded-full px-4 text-xs font-black motion-smooth",
                      university === index ? "bg-vtn-blue text-white" : "text-vtn-dark/60 hover:bg-vtn-lavender",
                    )}
                    onClick={() => setUniversity(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="bezel">
              <div className="bezel-core no-scrollbar flex min-h-16 items-center gap-2 overflow-x-auto p-2">
                {codes.map((item, index) => (
                  <button
                    key={item}
                    className={cn(
                      "h-12 min-w-20 flex-1 rounded-full px-3 text-xs font-black motion-smooth",
                      code === index ? "bg-vtn-lime text-vtn-dark" : "text-vtn-dark/60 hover:bg-vtn-lavender",
                    )}
                    onClick={() => setCode(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px]">
            <article data-reveal>
              <div className="bezel">
                <div className="bezel-core overflow-hidden">
                  <Image
                    src={educationImages.courseDetail}
                    alt="Không gian lớp học và giảng viên"
                    width={1200}
                    height={720}
                    unoptimized
                    className="h-[360px] w-full object-cover"
                  />
                </div>
              </div>

              <div className="mt-8">
                <span className="eyebrow">Tổng quan khóa học</span>
                <h2 className="mt-5 text-[30px] font-black leading-tight text-vtn-blue md:text-[44px]">
                  Phương pháp giảng dạy Giá trị sống và Kỹ năng sống (Khóa 34)
                </h2>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {highlights.map((item) => (
                    <div key={item} className="bezel">
                      <div className="bezel-core p-4">
                        <CheckCircle2 className="h-5 w-5 text-vtn-blue" strokeWidth={1.45} />
                        <p className="mt-3 text-xs font-bold leading-5 text-vtn-dark/65">{item}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-7 space-y-3 text-sm leading-7 text-vtn-dark/70">
                  <p>
                    <strong>Giảng viên:</strong> PGS.TS Nguyễn Văn Tường, TS. Nguyễn Viên Thông, TS. Phan Công Khanh, TS. Khổng Quang, TS. Hồ Văn Phúc.
                  </p>
                  <p>
                    <strong>Thời gian học:</strong> 14 buổi, 18g30 - 21g30 vào thứ 2 - 4 - 6. Dự kiến khai giảng 29/06/2026.
                  </p>
                </div>
              </div>

              <button
                className="mt-8 magnetic-button group bg-white text-vtn-blue ring-1 ring-vtn-blue/10 hover:bg-vtn-lavender"
                aria-expanded={openInfo}
                aria-controls="course-info"
                onClick={() => setOpenInfo((value) => !value)}
              >
                Thông tin khóa học
                <span className="button-orb bg-vtn-lime text-vtn-blue">
                  <BookOpenCheck className="h-4 w-4" strokeWidth={1.45} />
                </span>
              </button>
              <div id="course-info" hidden={!openInfo} className="mt-4 bezel">
                <div className="bezel-core space-y-3 p-6 text-sm leading-7 text-vtn-dark/70">
                  <p><strong>Đối tượng học:</strong> người đang làm việc trong lĩnh vực văn thư, lưu trữ, giáo dục hoặc hành chính cần hoàn thiện hồ sơ nghiệp vụ.</p>
                  <p><strong>Chứng chỉ:</strong> do đơn vị đào tạo uy tín cấp, có giá trị sử dụng lâu dài trên toàn quốc.</p>
                  <p><strong>Hình thức học:</strong> trực tuyến qua Google Meet, có hỗ trợ học vụ trong suốt khóa.</p>
                  <p><strong>Học phí:</strong> 3.000.000 đồng/học viên, có ưu đãi theo nhóm từ 2 người.</p>
                </div>
              </div>

              <button
                className="mt-5 magnetic-button group bg-white text-vtn-blue ring-1 ring-vtn-blue/10 hover:bg-vtn-lavender"
                aria-expanded={openSyllabus}
                aria-controls="course-syllabus"
                onClick={() => setOpenSyllabus((value) => !value)}
              >
                Chương trình giảng dạy
                <span className="button-orb bg-vtn-lime text-vtn-blue">
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.45} />
                </span>
              </button>
              <div id="course-syllabus" hidden={!openSyllabus} className="mt-4 bezel">
                <div className="bezel-core space-y-3 p-6 text-sm leading-7 text-vtn-dark/70">
                  <p><strong>Chuyên đề 1:</strong> Tổng quan về giá trị sống và kỹ năng sống.</p>
                  <p><strong>Chuyên đề 2:</strong> Phương pháp và kỹ thuật giảng dạy giá trị sống và kỹ năng sống.</p>
                  <p><strong>Chuyên đề 3:</strong> Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ.</p>
                  <p><strong>Chuyên đề 4:</strong> Hướng dẫn thiết kế giáo án và thực hành.</p>
                </div>
              </div>
            </article>

            <aside className="bezel blue-bezel h-fit lg:sticky lg:top-28" data-reveal style={{ transitionDelay: "120ms" }}>
              <div className="bezel-core p-6">
                <h2 className="text-center text-xl font-black text-white">Đăng ký khóa học</h2>
                <form className="mt-6 space-y-4" onSubmit={submitForm}>
                  <div>
                    <Label htmlFor="name" className="text-xs font-bold text-white">Họ và tên</Label>
                    <Input id="name" name="name" className="mt-2 bg-white/10 text-white ring-white/20 placeholder:text-white/40 focus-visible:ring-vtn-lime" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="ethnicity" className="text-xs font-bold text-white">Dân tộc</Label>
                      <Input id="ethnicity" name="ethnicity" className="mt-2 bg-white/10 text-white ring-white/20 focus-visible:ring-vtn-lime" />
                    </div>
                    <div>
                      <Label className="text-xs font-bold text-white">Giới tính</Label>
                      <div className="mt-2 grid grid-cols-2 rounded-full bg-white/10 p-1 ring-1 ring-white/20" role="radiogroup" aria-label="Giới tính">
                        {["Nam", "Nữ"].map((item) => (
                          <button
                            type="button"
                            key={item}
                            role="radio"
                            aria-checked={gender === item}
                            className={cn("rounded-full py-2 text-xs font-black motion-smooth", gender === item ? "bg-vtn-lime text-vtn-dark" : "text-white/70 hover:text-white")}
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
                      <Label htmlFor="birthday" className="text-xs font-bold text-white">Ngày sinh</Label>
                      <Input id="birthday" name="birthday" type="date" className="mt-2 bg-white/10 text-white ring-white/20 [color-scheme:dark] focus-visible:ring-vtn-lime" />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-xs font-bold text-white">Số điện thoại</Label>
                      <Input id="phone" name="phone" type="tel" className="mt-2 bg-white/10 text-white ring-white/20 focus-visible:ring-vtn-lime" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-xs font-bold text-white">Email</Label>
                    <Input id="email" name="email" type="email" className="mt-2 bg-white/10 text-white ring-white/20 focus-visible:ring-vtn-lime" />
                  </div>
                  <Button className="magnetic-button group h-auto w-full bg-vtn-lime text-vtn-dark hover:bg-[#bdeb21]">
                    Gửi đăng ký
                    <span className="button-orb bg-vtn-blue text-white">
                      <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
                    </span>
                  </Button>
                  {status ? <p className="text-center text-xs font-bold text-white/80">{status}</p> : null}
                </form>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <Container className="pb-10">
        <div className="bezel" data-reveal>
          <div className="bezel-core flex flex-wrap items-center justify-between gap-5 p-6">
            <div>
              <p className="text-xs font-black text-vtn-blue">Bạn chưa chắc khóa này phù hợp?</p>
              <p className="mt-1 text-sm text-vtn-dark/65">Gửi nhu cầu để được rà soát nhanh trước khi đăng ký.</p>
            </div>
            <Button className="magnetic-button group h-auto bg-vtn-blue text-white hover:bg-vtn-blue-deep" onClick={openModal}>
              Nhận tư vấn ngay
              <span className="button-orb bg-white/15 text-white">
                <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
              </span>
            </Button>
          </div>
        </div>
      </Container>

      <section id="related" className="py-20 md:py-28">
        <Container>
          <div className="mx-auto max-w-3xl text-center" data-reveal>
            <span className="eyebrow">Khóa học liên quan</span>
            <h2 className="section-title centered mt-5">Có thể bạn cũng quan tâm</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {offers.map((item, index) => (
              <div key={item.title} data-reveal style={{ transitionDelay: `${index * 80}ms` }}>
                <OfferCard title={item.title} imageUrl={item.imageUrl} meta={item.meta} />
              </div>
            ))}
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
