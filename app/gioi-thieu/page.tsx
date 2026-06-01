import type { Metadata } from "next"
import Link from "next/link"
import { BadgeCheck, BookOpen, Building2, GraduationCap, Handshake, ShieldCheck, Users } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { ConsultButton } from "@/components/site/consult-button"
import { SitePageShell } from "@/components/site/site-page-shell"
import { partnerBadges, siteImages } from "@/lib/site-data"

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Giới thiệu về Việt Tinh Nguyên và cộng đồng học tập.",
}

const commitments = [
  {
    icon: ShieldCheck,
    title: "Tư vấn đúng nhu cầu",
    text: "Không đẩy khóa bằng mọi giá; ưu tiên đối chiếu mục tiêu chứng chỉ, thời gian và hồ sơ của học viên.",
  },
  {
    icon: BookOpen,
    title: "Thông tin dễ hiểu",
    text: "Lịch học, học phí, chứng chỉ và hồ sơ được trình bày rõ để học viên chủ động quyết định.",
  },
  {
    icon: Users,
    title: "Đồng hành tới cuối khóa",
    text: "Đội ngũ học vụ hỗ trợ nhắc lịch, tài liệu và các bước hoàn thiện chứng chỉ sau lớp học.",
  },
]

const metrics = [
  { value: "15+", label: "Đối tác liên kết" },
  { value: "54+", label: "Khóa học đang mở" },
  { value: "500+", label: "Khóa đã tổ chức" },
]

export default function AboutPage() {
  return (
    <SitePageShell
      headerClassName="bg-white"
      headerProps={{ logoVariant: "grid" }}
      headerContent={
        <Container className="grid gap-10 pb-14 pt-10 lg:grid-cols-[.92fr_1.08fr] lg:items-end">
          <div>
            <span className="eyebrow">
              <GraduationCap className="h-4 w-4" />
              Việt Tinh Nguyên
            </span>
            <h1 className="mt-6 max-w-3xl text-[38px] font-black leading-tight text-slate-950 sm:text-[54px]">
              Đồng hành cùng người học hoàn thiện năng lực nghề nghiệp.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
              Chúng tôi kết nối học viên với các chương trình bồi dưỡng nghiệp vụ, chứng chỉ
              và khóa học ngắn hạn có lộ trình rõ ràng, phù hợp nhu cầu thực tế.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ConsultButton className="btn-primary h-auto">Nhận tư vấn ngay</ConsultButton>
              <Link href="/khoa-hoc" className="btn-secondary inline-flex items-center justify-center">
                Xem khóa học
              </Link>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-lg bg-slate-100 shadow-[0_24px_70px_rgba(15,23,42,.12)]">
            <img src={siteImages.aboutCommunity.src} alt={siteImages.aboutCommunity.alt} className="h-[360px] w-full object-cover sm:h-[470px]" />
          </div>
        </Container>
      }
    >
      <section className="section-band bg-slate-950 text-white">
        <Container>
          <div className="grid gap-5 sm:grid-cols-3">
            {metrics.map((item) => (
              <div key={item.label} className="rounded-lg border border-white/10 bg-white/10 p-6 text-center">
                <div className="text-4xl font-black">{item.value}</div>
                <p className="mt-2 text-sm font-semibold text-white/65">{item.label}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-band">
        <h2 className="section-title">Khát vọng xây dựng cộng đồng học tập</h2>
        <p className="section-sub">
          Một hệ sinh thái nơi người học, giảng viên và đối tác tuyển sinh cùng có thông tin
          rõ ràng, hỗ trợ kịp thời và mục tiêu đào tạo thực tế.
        </p>
        <Container className="mt-9">
          <div className="grid gap-6 lg:grid-cols-[1fr_.9fr]">
            <div className="grid gap-5">
              {commitments.map((item) => {
                const Icon = item.icon
                return (
                  <Card key={item.title} className="soft-card p-6">
                    <div className="flex gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-indigo-50 text-vtn-purple">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-lg font-black text-slate-950">{item.title}</h3>
                        <p className="mt-2 text-sm leading-7 text-slate-600">{item.text}</p>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              <img src={siteImages.aboutClass.src} alt={siteImages.aboutClass.alt} className="h-[260px] w-full rounded-lg object-cover" />
              <img src={siteImages.aboutSupport.src} alt={siteImages.aboutSupport.alt} className="h-[260px] w-full rounded-lg object-cover" />
            </div>
          </div>
        </Container>
      </section>

      <section className="section-band bg-white">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[.95fr_1.05fr] lg:items-center">
            <div>
              <span className="eyebrow">
                <BadgeCheck className="h-4 w-4" />
                Mạng lưới đào tạo
              </span>
              <h2 className="mt-5 text-3xl font-black leading-tight text-slate-950">
                Nhiều khóa học đến từ các đối tác uy tín phục vụ nhu cầu thực tế.
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Việt Tinh Nguyên chú trọng tính nhất quán của thông tin tuyển sinh, khả năng
                hỗ trợ học viên và sự rõ ràng trong từng bước tư vấn.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {partnerBadges.map((partner) => (
                <div key={partner.label} className="soft-card grid min-h-[108px] place-items-center p-4">
                  <span
                    className="grid h-16 w-16 place-items-center whitespace-pre-line rounded-full text-center text-[10px] font-black leading-tight text-white"
                    style={{ background: partner.background }}
                  >
                    {partner.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="section-band">
        <Container>
          <div className="surface-card grid gap-8 p-7 sm:p-9 lg:grid-cols-[1fr_320px] lg:items-center">
            <div>
              <span className="eyebrow">
                <Handshake className="h-4 w-4" />
                Hợp tác tuyển sinh
              </span>
              <h2 className="mt-5 text-3xl font-black leading-tight text-slate-950">
                Cùng đưa thông tin khóa học đến đúng người cần.
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Chúng tôi đồng hành cùng các đơn vị đào tạo, cộng tác viên và đối tác tuyển
                sinh để tư vấn minh bạch, cập nhật lịch học kịp thời và hỗ trợ học viên trọn vẹn.
              </p>
            </div>
            <div className="rounded-lg bg-slate-950 p-6 text-white">
              <Building2 className="h-8 w-8 text-vtn-lime" />
              <p className="mt-5 text-sm leading-7 text-white/75">
                Liên hệ hợp tác: 0785.427.056
                <br />
                Email: doitac.ctv@vietinhnguyen.com
              </p>
              <ConsultButton className="btn-accent mt-6 w-full h-auto">Nhận tư vấn hợp tác</ConsultButton>
            </div>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
