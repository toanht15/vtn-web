"use client"

import { FormEvent, useState } from "react"
import { Award, ChevronLeft, ChevronRight, Clock, MonitorPlay, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { courseCategories, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
const codes = ["K32", "K33", "K34", "K35", "K36"]
const highlights = [
  { icon: MonitorPlay, label: "Học trực tuyến qua Google Meet" },
  { icon: Clock, label: "14 buổi · Thứ 2 - 4 - 6 (18g30 - 21g30)" },
  { icon: Award, label: "Chứng chỉ giá trị toàn quốc" },
]

export default function CoursesPage() {
  const { openModal } = useConsultModal()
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
      hero={{
        eyebrow: "Danh mục khoá học",
        title: (
          <>
            Tìm khoá học <span className="text-vtn-blue">phù hợp với bạn</span>
          </>
        ),
        subtitle:
          "Đa dạng các khoá bồi dưỡng nghiệp vụ và chứng chỉ từ nhiều trường đại học uy tín. Lọc theo trường, mã khoá hoặc lĩnh vực bạn quan tâm.",
        actions: (
          <Button variant="lime" onClick={openModal}>
            Nhận tư vấn chọn khoá
          </Button>
        ),
      }}
    >
      {/* Category chips */}
      <section className="bg-white py-6">
        <Container className="flex items-center gap-3">
          <button
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-vtn-line text-vtn-muted transition hover:border-vtn-blue hover:text-vtn-blue"
            onClick={() => rotateCategory(-1)}
            aria-label="Danh mục trước"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
            {courseCategories.map((item, index) => (
              <button
                key={item.label}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-[12.5px] font-semibold transition",
                  category === index
                    ? "border-vtn-blue bg-vtn-blue text-white"
                    : "border-vtn-line text-vtn-muted hover:border-vtn-blue hover:text-vtn-blue",
                )}
                onClick={() => setCategory(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-vtn-line text-vtn-muted transition hover:border-vtn-blue hover:text-vtn-blue"
            onClick={() => rotateCategory(1)}
            aria-label="Danh mục tiếp theo"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </Container>
      </section>

      {/* Filters */}
      <section className="py-6">
        <Container className="grid gap-4 md:grid-cols-2">
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-vtn-muted">Trường cấp chứng chỉ</span>
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-vtn-line bg-white p-1.5">
              {universities.map((item, index) => (
                <button
                  key={item}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-[12.5px] font-semibold leading-tight transition",
                    university === index
                      ? "bg-vtn-blue text-white"
                      : "text-vtn-muted hover:bg-vtn-tint hover:text-vtn-blue",
                  )}
                  onClick={() => setUniversity(index)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-vtn-muted">Mã khoá học</span>
            <div className="flex gap-2 rounded-2xl border border-vtn-line bg-white p-1.5">
              {codes.map((item, index) => (
                <button
                  key={item}
                  className={cn(
                    "flex-1 rounded-xl px-3 py-2.5 text-sm font-bold transition",
                    code === index
                      ? "bg-vtn-lime text-vtn-dark"
                      : "text-vtn-muted hover:bg-vtn-tint hover:text-vtn-ink",
                  )}
                  onClick={() => setCode(index)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Course detail + sticky form */}
      <section className="pb-16">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <article>
              <img
                src="https://picsum.photos/seed/course-detail/900/600"
                alt="Hình ảnh khoá học"
                className="h-[300px] w-full rounded-2xl object-cover shadow-[var(--shadow-md)]"
              />
              <h1 className="mt-7 text-[clamp(20px,2.6vw,26px)] font-extrabold leading-tight text-vtn-ink">
                Phương pháp giảng dạy Giá trị sống và Kỹ năng sống - Tổ chức hoạt động
                trải nghiệm và hoạt động giáo dục ngoài giờ (Khóa 34)
              </h1>
              <p className="mt-2 text-sm font-semibold text-vtn-blue">
                Dự kiến khai giảng 29/06/2026
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {highlights.map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.label}
                      className="flex items-start gap-2.5 rounded-xl border border-vtn-line bg-white p-3.5"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-vtn-tint text-vtn-blue">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-[12.5px] font-medium leading-5 text-vtn-ink">{item.label}</span>
                    </div>
                  )
                })}
              </div>

              <div className="mt-6 space-y-2 text-[15px] leading-7 text-vtn-ink">
                <p>
                  <strong>Giảng viên:</strong> PGS.TS Nguyễn Văn Tường, TS. Nguyễn Viên
                  Thông, TS. Phan Công Khanh, TS. Khổng Quang, TS. Hồ Văn Phúc.
                </p>
                <p>
                  <strong>Thời gian học:</strong> 14 buổi, (18g30 - 21g30) học vào thứ 2
                  - 4 - 6.
                </p>
              </div>

              <button
                className="mt-6 flex w-full items-center justify-between rounded-xl border border-vtn-line bg-white px-5 py-3.5 text-sm font-bold text-vtn-ink transition hover:border-vtn-blue"
                aria-expanded={openInfo}
                aria-controls="course-info"
                onClick={() => setOpenInfo((value) => !value)}
              >
                Thông tin khoá học
                <ChevronRight className={cn("h-5 w-5 text-vtn-blue transition-transform", openInfo && "rotate-90")} />
              </button>
              <div id="course-info" hidden={!openInfo} className="mt-3 space-y-3 rounded-xl border border-vtn-line bg-white p-5 text-[15px] leading-7 text-vtn-ink">
                <p><strong>Đối tượng học:</strong> người đang làm việc trong lĩnh vực văn thư - lưu trữ chưa có văn bằng đúng chuyên ngành, cần chứng chỉ nghiệp vụ để hoàn thiện hồ sơ.</p>
                <p><strong>Chứng chỉ:</strong> do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.</p>
                <p><strong>Hình thức học:</strong> trực tuyến trên Google Meet.</p>
                <p><strong>Học phí:</strong> 3.000.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).</p>
                <p><strong>Liên hệ:</strong> Công ty Giáo dục Việt Tinh Nguyên · Hotline 038.260.2840 (Phòng Đào tạo).</p>
              </div>

              <button
                className="mt-4 flex w-full items-center justify-between rounded-xl border border-vtn-line bg-white px-5 py-3.5 text-sm font-bold text-vtn-ink transition hover:border-vtn-blue"
                aria-expanded={openSyllabus}
                aria-controls="course-syllabus"
                onClick={() => setOpenSyllabus((value) => !value)}
              >
                Chương trình giảng dạy
                <ChevronRight className={cn("h-5 w-5 text-vtn-blue transition-transform", openSyllabus && "rotate-90")} />
              </button>
              <div id="course-syllabus" hidden={!openSyllabus} className="mt-3 space-y-3 rounded-xl border border-vtn-line bg-white p-5 text-[15px] leading-7 text-vtn-ink">
                <p><strong>Chuyên đề 1:</strong> Tổng quan về giá trị sống và kỹ năng sống.</p>
                <p><strong>Chuyên đề 2:</strong> Phương pháp và kỹ thuật giảng dạy giá trị sống và kỹ năng sống.</p>
                <p><strong>Chuyên đề 3:</strong> Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ.</p>
                <p><strong>Chuyên đề 4:</strong> Hướng dẫn thiết kế giáo án và thực hành.</p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button variant="lime" onClick={openModal}>Nhận tư vấn ngay</Button>
                <a className="inline-flex items-center gap-2 text-sm font-bold text-vtn-blue" href="#related">
                  Khoá học liên quan
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-vtn-tint">
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </a>
              </div>
            </article>

            <div className="lg:sticky lg:top-6 lg:self-start">
              <Card className="rounded-2xl border-0 bg-vtn-blue p-6 text-white shadow-[var(--shadow-lg)]">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-vtn-lime" />
                  <h2 className="text-lg font-extrabold">Đăng ký khoá học</h2>
                </div>
                <p className="mt-1 text-xs text-white/70">Điền thông tin, chúng tôi sẽ liên hệ trong 24 giờ.</p>
                <form className="mt-5 space-y-4" onSubmit={submitForm}>
                  <div>
                    <Label htmlFor="name" className="text-xs text-white">Họ và tên</Label>
                    <Input id="name" name="name" className="mt-1 border-white/30 bg-white/10 text-white placeholder:text-white/50" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="ethnicity" className="text-xs text-white">Dân tộc</Label>
                      <Input id="ethnicity" name="ethnicity" className="mt-1 border-white/30 bg-white/10 text-white" />
                    </div>
                    <div>
                      <Label className="text-xs text-white">Giới tính</Label>
                      <div
                        className="mt-1 grid grid-cols-2 rounded-xl border border-white/30 p-1"
                        role="radiogroup"
                        aria-label="Giới tính"
                      >
                        {["Nam", "Nữ"].map((item) => (
                          <button
                            type="button"
                            key={item}
                            role="radio"
                            aria-checked={gender === item}
                            className={cn("rounded-lg py-2 text-xs font-black transition", gender === item ? "bg-vtn-lime text-vtn-dark" : "text-white/70 hover:text-white")}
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
                      <Label htmlFor="birthday" className="text-xs text-white">Ngày sinh</Label>
                      <Input id="birthday" name="birthday" type="date" className="mt-1 border-white/30 bg-white/10 text-white [color-scheme:dark]" />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-xs text-white">Số điện thoại</Label>
                      <Input id="phone" name="phone" type="tel" className="mt-1 border-white/30 bg-white/10 text-white" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-xs text-white">Email</Label>
                    <Input id="email" name="email" type="email" className="mt-1 border-white/30 bg-white/10 text-white" />
                  </div>
                  <Button variant="lime" className="w-full">Gửi đăng ký</Button>
                  {status ? <p className="text-center text-xs font-bold text-white">{status}</p> : null}
                </form>
              </Card>
            </div>
          </div>
        </Container>
      </section>

      <section id="related" className="section bg-white">
        <h2 className="section-title">
          Khoá học <span className="accent">liên quan</span>
        </h2>
        <Container className="mt-10 max-w-5xl">
          <div className="grid gap-5 md:grid-cols-3">
            {offers.map((item, index) => (
              <OfferCard key={index} title={item.title} imageUrl={item.imageUrl} />
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" className="h-11">
              <a href="#main-content">Khám phá thêm</a>
            </Button>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
