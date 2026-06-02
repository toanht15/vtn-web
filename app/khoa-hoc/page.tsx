"use client"

import { type FormEvent, useState } from "react"
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  MessageCircle,
  Search,
  ShieldCheck,
} from "lucide-react"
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
import { courseCategories, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
const codes = ["K32", "K33", "K34", "K35", "K36"]

const courseFacts = [
  {
    label: "Lịch học dự kiến",
    value: "14 buổi, 18g30 - 21g30 vào thứ 2 - 4 - 6",
    icon: CalendarDays,
  },
  {
    label: "Hình thức",
    value: "Học trực tuyến, có hỗ trợ nhắc lịch và hướng dẫn hồ sơ",
    icon: BookOpen,
  },
  {
    label: "Chứng chỉ",
    value: "Thông tin đơn vị cấp được gửi để học viên kiểm tra trước khi đăng ký",
    icon: GraduationCap,
  },
]

const transparentNotes = [
  "Tư vấn không đồng nghĩa với giữ chỗ hay yêu cầu thanh toán.",
  "Học phí, lịch học và hồ sơ cần chuẩn bị được xác nhận bằng nội dung rõ ràng.",
  "Bạn có thể hỏi thêm hoặc dừng trao đổi bất cứ lúc nào.",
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

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!form.get("name") || !form.get("phone") || !form.get("email")) {
      setStatus("Vui lòng nhập họ tên, số điện thoại và email.")
      return
    }
    event.currentTarget.reset()
    setStatus("Đã ghi nhận thông tin. Tư vấn viên sẽ liên hệ để xác nhận nhu cầu trước khi đăng ký.")
  }

  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-lavender"
      headerBackground={
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#eff6ff_0%,#f8fafc_74%,#fff7ed_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-vtn-graybar/70" />
        </>
      }
      headerProps={{ logoVariant: "grid" }}
      headerContent={
        <Container className="relative z-10 grid gap-8 pb-14 pt-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-vtn-blue/20 bg-white px-3 py-1.5 text-xs font-bold text-vtn-blue">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Chọn khóa học bằng thông tin rõ ràng
            </div>
            <h1 className="mt-5 max-w-3xl text-[clamp(34px,6vw,58px)] font-black leading-[1.07] text-vtn-dark">
              Danh mục khoá học
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-700">
              Xem nhóm nghiệp vụ, lịch học và điều kiện chứng chỉ trước khi để lại thông tin.
              Việt Tinh Nguyên ưu tiên tư vấn minh bạch thay vì thúc ép đăng ký nhanh.
            </p>
          </div>
          <Card className="surface-card border-vtn-blue/10 p-5 shadow-none">
            <h2 className="text-base font-black text-vtn-dark">Bạn chưa biết chọn khóa nào?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Mô tả hồ sơ hiện tại, tư vấn viên sẽ gợi ý nhóm khóa phù hợp để bạn kiểm tra.
            </p>
            <Button className="btn-red mt-5 h-11 px-5" onClick={openChat}>
              <Search className="h-4 w-4" aria-hidden="true" />
              Hỏi khóa học phù hợp
            </Button>
          </Card>
        </Container>
      }
    >
      <section className="section-block bg-white">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="section-title">Chọn nhóm nghiệp vụ</h2>
            <p className="section-sub">
              Danh mục được hiển thị tĩnh để dễ đọc bằng bàn phím và màn hình nhỏ.
            </p>
          </div>
          <div className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {courseCategories.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-pressed={category === index}
                className={cn(
                  "rounded-[8px] border px-4 py-3 text-left text-sm font-bold leading-snug transition-colors duration-200",
                  category === index
                    ? "border-vtn-blue bg-vtn-blue text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-vtn-blue/40 hover:bg-vtn-blue/5",
                )}
                onClick={() => setCategory(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-block bg-vtn-lavender">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <article>
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="surface-card border-vtn-blue/10 p-4 shadow-none">
                  <h2 className="text-sm font-black text-vtn-dark">Đơn vị liên kết</h2>
                  <div className="mt-3 grid gap-2">
                    {universities.map((item, index) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={university === index}
                        className={cn(
                          "rounded-full border px-4 py-2 text-sm font-bold transition-colors duration-200",
                          university === index
                            ? "border-vtn-blue bg-vtn-blue text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-vtn-blue/40 hover:bg-vtn-blue/5",
                        )}
                        onClick={() => setUniversity(index)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </Card>
                <Card className="surface-card border-vtn-blue/10 p-4 shadow-none">
                  <h2 className="text-sm font-black text-vtn-dark">Mã khóa dự kiến</h2>
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {codes.map((item, index) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={code === index}
                        className={cn(
                          "rounded-full border px-3 py-2 text-xs font-bold transition-colors duration-200",
                          code === index
                            ? "border-vtn-blue bg-vtn-blue text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-vtn-blue/40 hover:bg-vtn-blue/5",
                        )}
                        onClick={() => setCode(index)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </Card>
              </div>

              <div className="media-frame relative mt-6 min-h-[300px] w-full">
                <Image
                  src="https://picsum.photos/seed/course-detail/900/600"
                  alt="Học viên theo dõi lớp bồi dưỡng nghiệp vụ trực tuyến"
                  fill
                  sizes="(min-width: 1024px) 760px, 100vw"
                  className="media-img"
                />
              </div>

              <h2 className="mt-7 text-[24px] font-black leading-tight text-vtn-dark">
                Phương pháp giảng dạy Giá trị sống và Kỹ năng sống - Tổ chức hoạt động
                trải nghiệm và hoạt động giáo dục ngoài giờ ({codes[code]})
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-700">
                Nhóm khóa <strong>{courseCategories[category].label}</strong> được tư vấn
                theo kế hoạch của <strong>{universities[university]}</strong>. Lịch khai
                giảng dự kiến 29/06/2026 và sẽ được xác nhận lại trước khi học viên đăng ký.
              </p>

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                {courseFacts.map((fact) => {
                  const Icon = fact.icon
                  return (
                    <Card key={fact.label} className="surface-card border-vtn-blue/10 p-4 shadow-none">
                      <Icon className="h-5 w-5 text-vtn-blue" aria-hidden="true" />
                      <h3 className="mt-3 text-sm font-black text-vtn-dark">{fact.label}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{fact.value}</p>
                    </Card>
                  )
                })}
              </div>

              <button
                type="button"
                className="mt-6 rounded-full border border-vtn-blue/30 bg-white px-5 py-2 text-xs font-black text-vtn-blue hover:bg-vtn-blue/5"
                aria-expanded={openInfo}
                aria-controls="course-info"
                onClick={() => setOpenInfo((value) => !value)}
              >
                Thông tin khoá học
              </button>
              <div id="course-info" hidden={!openInfo} className="soft-panel mt-4 space-y-3 bg-white p-5 text-sm leading-7 text-slate-700">
                <p><strong>Đối tượng học:</strong> người đang làm việc trong lĩnh vực giáo dục hoặc hành chính cần bổ sung nghiệp vụ để hoàn thiện hồ sơ.</p>
                <p><strong>Chứng chỉ:</strong> đơn vị cấp, giá trị sử dụng và điều kiện nhận chứng chỉ sẽ được gửi để học viên tự kiểm tra.</p>
                <p><strong>Hình thức học:</strong> trực tuyến trên Google Meet, có đội ngũ học vụ nhắc lịch.</p>
                <p><strong>Học phí:</strong> tư vấn viên xác nhận mức phí, ưu đãi và điều kiện áp dụng trước khi học viên thanh toán.</p>
              </div>

              <button
                type="button"
                className="mt-5 rounded-full border border-vtn-blue/30 bg-white px-5 py-2 text-xs font-black text-vtn-blue hover:bg-vtn-blue/5"
                aria-expanded={openSyllabus}
                aria-controls="course-syllabus"
                onClick={() => setOpenSyllabus((value) => !value)}
              >
                Chương trình giảng dạy
              </button>
              <div id="course-syllabus" hidden={!openSyllabus} className="soft-panel mt-4 space-y-3 bg-white p-5 text-sm leading-7 text-slate-700">
                <p><strong>Chuyên đề 1:</strong> Tổng quan về giá trị sống và kỹ năng sống.</p>
                <p><strong>Chuyên đề 2:</strong> Phương pháp và kỹ thuật giảng dạy giá trị sống và kỹ năng sống.</p>
                <p><strong>Chuyên đề 3:</strong> Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ.</p>
                <p><strong>Chuyên đề 4:</strong> Hướng dẫn thiết kế giáo án và thực hành.</p>
              </div>
            </article>

            <Card className="surface-card h-fit border-vtn-blue/10 p-5 shadow-none">
              <h2 className="text-center text-lg font-black text-vtn-dark">Nhận tư vấn khóa học</h2>
              <p className="mt-2 text-center text-sm leading-6 text-slate-600">
                Form này chỉ ghi nhận nhu cầu để tư vấn viên liên hệ lại.
              </p>
              <form className="mt-5 space-y-4" onSubmit={submitForm}>
                <div>
                  <Label htmlFor="name" className="text-xs font-bold text-vtn-dark">Họ và tên</Label>
                  <Input id="name" name="name" className="mt-1 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ethnicity" className="text-xs font-bold text-vtn-dark">Dân tộc</Label>
                    <Input id="ethnicity" name="ethnicity" className="mt-1 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
                  </div>
                  <div>
                    <Label className="text-xs font-bold text-vtn-dark">Giới tính</Label>
                    <div className="mt-1 grid grid-cols-2 rounded-[8px] border border-slate-300 bg-white p-1" role="radiogroup" aria-label="Giới tính">
                      {["Nam", "Nữ"].map((item) => (
                        <button
                          type="button"
                          key={item}
                          role="radio"
                          aria-checked={gender === item}
                          className={cn(
                            "rounded-[6px] py-2 text-xs font-bold transition-colors duration-200",
                            gender === item ? "bg-vtn-blue text-white" : "text-slate-600 hover:bg-vtn-blue/5",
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
                    <Label htmlFor="birthday" className="text-xs font-bold text-vtn-dark">Ngày tháng năm sinh</Label>
                    <Input id="birthday" name="birthday" type="date" className="mt-1 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-xs font-bold text-vtn-dark">Số điện thoại</Label>
                    <Input id="phone" name="phone" type="tel" className="mt-1 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="id-card" className="text-xs font-bold text-vtn-dark">Căn cước công dân</Label>
                    <Input id="id-card" name="id-card" className="mt-1 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
                  </div>
                  <div>
                    <Label htmlFor="issued-date" className="text-xs font-bold text-vtn-dark">Ngày cấp</Label>
                    <Input id="issued-date" name="issued-date" type="date" className="mt-1 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email" className="text-xs font-bold text-vtn-dark">Email</Label>
                  <Input id="email" name="email" type="email" className="mt-1 rounded-[8px] border-slate-300 bg-white text-vtn-dark" />
                </div>
                <ul className="space-y-2 rounded-[8px] bg-vtn-soft p-4 text-xs leading-5 text-slate-700">
                  {transparentNotes.map((note) => (
                    <li key={note} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vtn-blue" aria-hidden="true" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
                <Button className="btn-red w-full">Gửi nhu cầu tư vấn</Button>
                {status ? <p className="text-center text-xs font-bold text-vtn-blue" role="status">{status}</p> : null}
              </form>
            </Card>
          </div>
        </Container>
      </section>

      <section id="related" className="section-block bg-white">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="section-title text-left">Khoá học liên quan</h2>
              <p className="section-sub mx-0 text-left">Các ưu đãi và khóa liên quan cần được xác nhận điều kiện trước khi đăng ký.</p>
            </div>
            <Button className="btn-red h-11 px-5" onClick={openModal}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Nhận tư vấn miễn phí
            </Button>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {offers.map((item) => (
              <OfferCard key={item.title} title={item.title} imageUrl={item.imageUrl} />
            ))}
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
