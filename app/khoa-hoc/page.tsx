"use client"

import { FormEvent, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/site/container"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { courseCategories, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn\nHồ Chí Minh", "Đại học Nhân văn\nHà Nội"]
const codes = ["K32", "K33", "K34", "K35", "K36"]

export default function CoursesPage() {
  const [category, setCategory] = useState(4)
  const [university, setUniversity] = useState(0)
  const [code, setCode] = useState(2)
  const [gender, setGender] = useState("Nam")
  const [openInfo, setOpenInfo] = useState(true)
  const [openSyllabus, setOpenSyllabus] = useState(true)
  const [status, setStatus] = useState("")

  const categoryTransforms = useMemo(() => {
    const maxAngle = 33
    const rad = (maxAngle * Math.PI) / 180
    const edgeDrop = 60
    const radius = edgeDrop / (1 - Math.cos(rad))
    return courseCategories.map((_, index) => {
      const t = (index - (courseCategories.length - 1) / 2) / ((courseCategories.length - 1) / 2)
      const theta = t * rad
      const y = radius * (1 - Math.cos(theta))
      const angle = t * maxAngle
      return `translateY(${y.toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`
    })
  }, [])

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
    <main>
      <section className="bg-vtn-purple text-white">
        <SiteHeader logoVariant="grid" lightLogo />
        <div className="flex min-h-[190px] flex-col items-center justify-center gap-5 px-4 pb-12 text-center">
          <h1 className="text-[34px] font-black">Danh mục khoá học</h1>
          <button className="inline-flex items-center gap-3 rounded-full bg-vtn-red px-5 py-2 text-xs font-black shadow-lg">
            Khoá học muốn tìm
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20">
              <Search className="h-3 w-3" />
            </span>
          </button>
        </div>
      </section>

      <section className="bg-vtn-dark py-8">
        <Container className="flex items-center gap-4 overflow-hidden">
          <button className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white hover:bg-white/10" onClick={() => rotateCategory(-1)}>
            <ChevronLeft />
          </button>
          <div className="flex min-h-[120px] flex-1 items-start justify-center gap-3 overflow-hidden">
            {courseCategories.map((item, index) => (
              <button
                key={item.label}
                className={cn(
                  "h-[58px] w-[116px] shrink-0 rounded-full border border-white/35 px-3 text-[11px] font-black leading-tight text-white transition",
                  category === index && "bg-vtn-lime text-vtn-dark",
                )}
                style={{ transform: categoryTransforms[index] }}
                onClick={() => setCategory(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white hover:bg-white/10" onClick={() => rotateCategory(1)}>
            <ChevronRight />
          </button>
        </Container>
      </section>

      <section className="py-8">
        <Container className="flex flex-wrap justify-center gap-4">
          <div className="flex overflow-hidden rounded-full bg-vtn-purple p-1 text-white">
            {universities.map((item, index) => (
              <button
                key={item}
                className={cn(
                  "whitespace-pre-line rounded-full px-5 py-2 text-[11px] font-black leading-tight",
                  university === index && "bg-white text-vtn-purple",
                )}
                onClick={() => setUniversity(index)}
              >
                {item}
              </button>
            ))}
            <span className="grid w-9 place-items-center">
              <ChevronRight className="h-4 w-4" />
            </span>
          </div>
          <div className="no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto rounded-full bg-vtn-lime p-1">
            <button className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/10">
              <ChevronLeft className="h-4 w-4" />
            </button>
            {codes.map((item, index) => (
              <button
                key={item}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-xs font-black",
                  code === index && "bg-vtn-dark text-vtn-lime",
                )}
                onClick={() => setCode(index)}
              >
                {item}
              </button>
            ))}
            <button className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/10">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </Container>
      </section>

      <section className="pb-14">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <article>
              <div className="placeholder-block h-[300px] rounded-[22px]" />
              <h2 className="mt-7 text-[22px] font-black leading-tight text-vtn-purple">
                Phương pháp giảng dạy Giá trị sống và Kỹ năng sống - Tổ chức hoạt động
                trải nghiệm và hoạt động giáo dục ngoài giờ (Khóa 34) - Dự kiến khai
                giảng 29/06/2026
              </h2>
              <div className="mt-5 space-y-2 text-sm leading-7">
                <p>
                  <strong>Giảng viên:</strong> PGS.TS Nguyễn Văn Tường, TS. Nguyễn Viên
                  Thông, TS. Phan Công Khanh, TS. Khổng Quang, TS. Hồ Văn Phúc.
                </p>
                <p>
                  <strong>Thời gian học:</strong> 14 buổi, (18g30 - 21g30) học vào thứ 2
                  - 4 - 6
                </p>
              </div>

              <button className="mt-6 rounded-full border border-vtn-purple bg-white px-5 py-2 text-xs font-black text-vtn-purple" onClick={() => setOpenInfo((value) => !value)}>
                Thông tin khoá học
              </button>
              {openInfo ? (
                <div className="mt-4 space-y-3 rounded-2xl bg-white p-5 text-sm leading-7 shadow-sm">
                  <p><strong>Đối tượng học:</strong> người đang làm việc trong lĩnh vực văn thư - lưu trữ chưa có văn bằng đúng chuyên ngành, sở quản chứng chỉ nghiệp vụ để hoàn thiện hồ sơ.</p>
                  <p><strong>Chứng chỉ:</strong> do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.</p>
                  <p><strong>Hình thức học:</strong> trực tuyến trên Google Meet.</p>
                  <p><strong>Học phí:</strong> 3.000.000 đồng/học viên (giảm thêm 200.000 đồng học phí theo nhóm 2 người).</p>
                  <p><strong>Mọi thông tin liên hệ:</strong><br />Công ty Giáo dục Việt Tinh Nguyên<br />Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hòa, TP. HCM<br />Website: https://www.viettinhnguyen.vn/<br />Hotline: 038.260.2840 (Phòng Đào tạo)</p>
                </div>
              ) : null}

              <button className="mt-5 rounded-full border border-vtn-purple bg-white px-5 py-2 text-xs font-black text-vtn-purple" onClick={() => setOpenSyllabus((value) => !value)}>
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
                  <Input id="name" name="name" className="mt-1 border-white/30 bg-transparent text-white placeholder:text-white/50" />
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
                    <Input id="birthday" name="birthday" placeholder="dd/mm/yyyy" className="mt-1 border-white/30 bg-transparent text-white placeholder:text-white/50" />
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
                    <Input id="issued-date" name="issued-date" placeholder="dd/mm/yyyy" className="mt-1 border-white/30 bg-transparent text-white placeholder:text-white/50" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email" className="text-xs text-white">Email</Label>
                  <Input id="email" name="email" type="email" className="mt-1 border-white/30 bg-transparent text-white" />
                </div>
                <Button className="w-full rounded-full bg-vtn-lime font-black text-vtn-dark hover:bg-[#c8ee00]">GỬI ĐĂNG KÝ</Button>
                {status ? <p className="text-center text-xs font-bold text-white">{status}</p> : null}
              </form>
            </Card>
          </div>
        </Container>
      </section>

      <div className="h-20 bg-[#c9c4ec]" />
      <div className="-mt-10 flex justify-center gap-8 px-4">
        <Button className="btn-lime h-auto hover:bg-[#c8ee00]">NHẬN TƯ VẤN NGAY</Button>
        <a className="inline-flex items-center gap-3 text-sm font-black" href="#related">
          Tìm hiểu thêm <span className="grid h-8 w-8 place-items-center rounded-full bg-vtn-lime"><ChevronRight className="h-4 w-4" /></span>
        </a>
      </div>

      <section id="related" className="py-14">
        <Container>
          <h2 className="section-title">Khoá học liên quan</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {offers.map((item, index) => (
              <Card key={index} className="overflow-hidden rounded-2xl border-0 shadow-md">
                <div className="placeholder-block h-40" />
                <div className="flex items-center justify-between bg-vtn-purple p-4 text-white">
                  <h3 className="text-sm font-black leading-snug">{item.title}</h3>
                  <span className="text-3xl leading-none">›</span>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button className="btn-red h-auto hover:bg-[#e03c31]">Khám phá thêm</Button>
          </div>
        </Container>
      </section>

      <SiteFooter />
    </main>
  )
}
