"use client"

import { FormEvent, useState } from "react"
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileText,
  GraduationCap,
  MessageCircle,
  Search,
  ShieldCheck,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { useChatModal } from "@/components/site/chat-modal"
import { courseCategories, offers, siteImages } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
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

  const selectedCategory = courseCategories[category]?.label ?? courseCategories[0].label

  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-slate-950 text-white"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerBackground={
        <>
          <img src={siteImages.courseDetail.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(15,23,42,.96),rgba(15,23,42,.72))]" />
        </>
      }
      headerContent={
        <Container className="relative z-10 grid min-h-[420px] gap-8 pb-14 pt-12 lg:grid-cols-[1fr_380px] lg:items-end">
          <div>
            <span className="eyebrow border-white/15 bg-white/10 text-white backdrop-blur">
              <GraduationCap className="h-4 w-4" />
              Bồi dưỡng nghiệp vụ giáo dục
            </span>
            <h1 className="mt-6 max-w-3xl text-[38px] font-black leading-tight text-white sm:text-[52px]">
              Danh mục khoá học rõ lịch, rõ hồ sơ, dễ đăng ký.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-white/75">
              Lọc nhanh theo nhóm nghiệp vụ, đơn vị đào tạo và mã khóa. Khi cần, tư vấn viên
              sẽ đối chiếu nhu cầu hồ sơ để gợi ý lộ trình phù hợp.
            </p>
          </div>
          <Card className="surface-card border-white/10 bg-white p-5 text-slate-950">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lime-100 text-vtn-purple">
                <Search className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-black">Chưa biết chọn khóa nào?</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Gửi nhu cầu học, thời gian rảnh và mục tiêu chứng chỉ để được tư vấn.
                </p>
              </div>
            </div>
            <Button className="btn-primary mt-5 w-full h-auto" onClick={openChat}>
              Hỏi tư vấn viên
              <MessageCircle className="h-4 w-4" />
            </Button>
          </Card>
        </Container>
      }
    >
      <section className="section-band pb-10">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">
                <FileText className="h-4 w-4" />
                Bộ lọc khóa học
              </span>
              <h2 className="mt-4 text-3xl font-black text-slate-950">Chọn nhanh chương trình</h2>
            </div>
            <button
              type="button"
              onClick={openChat}
              className="btn-secondary inline-flex items-center gap-2"
            >
              Tìm bằng nhu cầu
              <Search className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-7 grid gap-5">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
              {courseCategories.map((item, index) => (
                <button
                  key={item.label}
                  type="button"
                  data-active={category === index}
                  className="pill-tab shrink-0"
                  onClick={() => setCategory(index)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="soft-card flex flex-wrap gap-2 p-3">
                {universities.map((item, index) => (
                  <button
                    key={item}
                    type="button"
                    data-active={university === index}
                    className="pill-tab flex-1"
                    onClick={() => setUniversity(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="soft-card no-scrollbar flex gap-2 overflow-x-auto p-3">
                {codes.map((item, index) => (
                  <button
                    key={item}
                    type="button"
                    data-active={code === index}
                    className="pill-tab min-w-[74px] shrink-0"
                    onClick={() => setCode(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <article className="min-w-0">
              <div className="relative overflow-hidden rounded-lg bg-slate-100">
                <img
                  src={siteImages.courseDetail.src}
                  alt={siteImages.courseDetail.alt}
                  className="h-[320px] w-full object-cover sm:h-[420px]"
                />
                <div className="absolute left-4 top-4 rounded-full bg-white/90 px-4 py-2 text-xs font-black text-vtn-purple shadow-sm">
                  {selectedCategory}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-2">
                {[
                  "Online qua Google Meet",
                  "14 buổi học",
                  "Có hỗ trợ hồ sơ",
                  "Chứng chỉ giá trị toàn quốc",
                ].map((item) => (
                  <span key={item} className="eyebrow bg-white">
                    <CheckCircle2 className="h-4 w-4" />
                    {item}
                  </span>
                ))}
              </div>

              <h2 className="mt-6 text-[28px] font-black leading-tight text-slate-950 sm:text-[36px]">
                Phương pháp giảng dạy Giá trị sống và Kỹ năng sống - Tổ chức hoạt động
                trải nghiệm và hoạt động giáo dục ngoài giờ (Khóa {codes[code]})
              </h2>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: CalendarDays,
                    label: "Dự kiến khai giảng",
                    value: "29/06/2026, học tối thứ 2 - 4 - 6",
                  },
                  {
                    icon: ShieldCheck,
                    label: "Đơn vị đào tạo",
                    value: universities[university],
                  },
                  {
                    icon: GraduationCap,
                    label: "Giảng viên",
                    value: "PGS.TS Nguyễn Văn Tường, TS. Nguyễn Viên Thông và đội ngũ chuyên môn.",
                  },
                  {
                    icon: FileText,
                    label: "Học phí",
                    value: "3.000.000 đồng/học viên, có ưu đãi nhóm từ 2 người.",
                  },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <Card key={item.label} className="soft-card p-5">
                      <Icon className="h-5 w-5 text-vtn-purple" />
                      <h3 className="mt-3 text-sm font-black text-slate-950">{item.label}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{item.value}</p>
                    </Card>
                  )
                })}
              </div>

              <div className="mt-8 space-y-4">
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-4 text-left text-sm font-black text-slate-950 shadow-sm"
                  aria-expanded={openInfo}
                  aria-controls="course-info"
                  onClick={() => setOpenInfo((value) => !value)}
                >
                  Thông tin khoá học
                  <ChevronDown className={cn("h-4 w-4 transition-transform", openInfo && "rotate-180")} />
                </button>
                <div id="course-info" hidden={!openInfo} className="surface-card space-y-3 p-5 text-sm leading-7 text-slate-600">
                  <p><strong className="text-slate-950">Đối tượng học:</strong> người đang làm việc trong lĩnh vực giáo dục, hành chính, đào tạo hoặc cần bổ sung chứng chỉ nghiệp vụ để hoàn thiện hồ sơ.</p>
                  <p><strong className="text-slate-950">Chứng chỉ:</strong> do đơn vị đào tạo cấp, có giá trị sử dụng lâu dài trên toàn quốc theo quy định hiện hành.</p>
                  <p><strong className="text-slate-950">Hình thức học:</strong> trực tuyến, có nhắc lịch, tài liệu và hỗ trợ trong suốt quá trình học.</p>
                  <p><strong className="text-slate-950">Liên hệ:</strong> Hotline 038.260.2840 (Phòng Đào tạo) hoặc để lại thông tin ở form đăng ký.</p>
                </div>

                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-4 text-left text-sm font-black text-slate-950 shadow-sm"
                  aria-expanded={openSyllabus}
                  aria-controls="course-syllabus"
                  onClick={() => setOpenSyllabus((value) => !value)}
                >
                  Chương trình giảng dạy
                  <ChevronDown className={cn("h-4 w-4 transition-transform", openSyllabus && "rotate-180")} />
                </button>
                <div id="course-syllabus" hidden={!openSyllabus} className="surface-card space-y-3 p-5 text-sm leading-7 text-slate-600">
                  <p><strong className="text-slate-950">Chuyên đề 1:</strong> Tổng quan về giá trị sống và kỹ năng sống.</p>
                  <p><strong className="text-slate-950">Chuyên đề 2:</strong> Phương pháp và kỹ thuật giảng dạy giá trị sống và kỹ năng sống.</p>
                  <p><strong className="text-slate-950">Chuyên đề 3:</strong> Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ.</p>
                  <p><strong className="text-slate-950">Chuyên đề 4:</strong> Hướng dẫn thiết kế giáo án và thực hành.</p>
                </div>
              </div>
            </article>

            <Card className="surface-card h-fit p-5 lg:sticky lg:top-6">
              <span className="eyebrow">
                <ShieldCheck className="h-4 w-4" />
                Tư vấn miễn phí
              </span>
              <h2 className="mt-4 text-2xl font-black leading-tight text-slate-950">Đăng ký khoá học</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Điền thông tin chính để tư vấn viên xác nhận khóa, lịch học và hồ sơ cần chuẩn bị.
              </p>
              <form className="mt-5 space-y-4" onSubmit={submitForm}>
                <div>
                  <Label htmlFor="name" className="text-xs font-bold text-slate-700">Họ và tên</Label>
                  <Input id="name" name="name" className="mt-1 bg-white" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ethnicity" className="text-xs font-bold text-slate-700">Dân tộc</Label>
                    <Input id="ethnicity" name="ethnicity" className="mt-1 bg-white" />
                  </div>
                  <div>
                    <Label className="text-xs font-bold text-slate-700">Giới tính</Label>
                    <div className="mt-1 grid min-h-11 grid-cols-2 rounded-lg border border-slate-200 bg-white p-1" role="radiogroup" aria-label="Giới tính">
                      {["Nam", "Nữ"].map((item) => (
                        <button
                          type="button"
                          key={item}
                          role="radio"
                          aria-checked={gender === item}
                          className={cn("rounded-md text-xs font-black text-slate-600 transition", gender === item && "bg-lime-100 text-vtn-purple")}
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
                    <Label htmlFor="birthday" className="text-xs font-bold text-slate-700">Ngày sinh</Label>
                    <Input id="birthday" name="birthday" type="date" className="mt-1 bg-white" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-xs font-bold text-slate-700">Số điện thoại</Label>
                    <Input id="phone" name="phone" type="tel" className="mt-1 bg-white" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email" className="text-xs font-bold text-slate-700">Email</Label>
                  <Input id="email" name="email" type="email" className="mt-1 bg-white" />
                </div>
                <Button className="btn-primary w-full h-auto">Gửi đăng ký</Button>
                {status ? <p className="text-center text-xs font-bold text-slate-700" role="alert">{status}</p> : null}
              </form>
              <Button className="btn-secondary mt-4 w-full h-auto" onClick={openModal}>
                Nhận tư vấn nhanh
              </Button>
            </Card>
          </div>
        </Container>
      </section>

      <section id="related" className="section-band bg-white">
        <Container>
          <h2 className="section-title">Khóa học liên quan</h2>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {offers.map((item) => (
              <OfferCard key={item.title} title={item.title} image={item.image} meta={item.meta} tag={item.tag} href="/khoa-hoc" />
            ))}
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
