import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Handshake,
  ShieldCheck,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ConsultButton } from "@/components/site/consult-button"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Giới thiệu về Việt Tinh Nguyên và cộng đồng học tập.",
}

const values = [
  {
    icon: ShieldCheck,
    title: "Minh bạch trước khi đăng ký",
    body: "Học viên được kiểm tra lịch học, học phí, đơn vị cấp chứng chỉ và hồ sơ cần chuẩn bị.",
  },
  {
    icon: ClipboardList,
    title: "Hỗ trợ theo từng bước",
    body: "Đội ngũ tư vấn và học vụ đồng hành từ lúc chọn khóa đến khi hoàn thiện chứng chỉ.",
  },
  {
    icon: Handshake,
    title: "Hợp tác đúng nhu cầu",
    body: "Thông tin tuyển sinh được kết nối với các chương trình bồi dưỡng phù hợp và có căn cứ.",
  },
]

const proof = [
  { icon: Users, label: "500+ học viên đã tham gia" },
  { icon: GraduationCap, label: "54 khóa bồi dưỡng" },
  { icon: BadgeCheck, label: "15 đối tác liên kết" },
  { icon: BookOpen, label: "Theo dõi học vụ trong khóa" },
]

export default function AboutPage() {
  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-blue text-white"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerContent={
        <Container className="grid min-h-[430px] items-end gap-8 pb-14 pt-12 lg:grid-cols-[1fr_360px]">
          <div>
            <p className="text-sm font-semibold text-white/75">Về Việt Tinh Nguyên</p>
            <h1 className="mt-3 max-w-3xl text-[clamp(32px,5vw,56px)] font-black leading-[1.08]">
              Một cầu nối học tập rõ ràng, có trách nhiệm và dễ tiếp cận.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-white/82">
              Chúng tôi hỗ trợ học viên tìm khóa bồi dưỡng phù hợp với nhu cầu nghề nghiệp,
              chuẩn bị hồ sơ đúng và nắm rõ thông tin trước khi quyết định đăng ký.
            </p>
          </div>
          <Card className="rounded-xl border-white/15 bg-white/10 p-5 text-white shadow-none">
            <p className="text-sm leading-7 text-white/85">
              “Accessible ethical” với Việt Tinh Nguyên nghĩa là tư vấn vừa đủ,
              không gây áp lực, ưu tiên thông tin đúng và hành trình học có người hỗ trợ.
            </p>
          </Card>
        </Container>
      }
    >
      <section className="py-14">
        <Container>
          <div className="grid gap-5 md:grid-cols-3">
            {values.map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.title} className="rounded-xl border-vtn-border bg-white p-6 shadow-sm">
                  <Icon className="h-9 w-9 text-vtn-blue" strokeWidth={1.8} />
                  <h2 className="mt-5 text-xl font-black leading-tight text-vtn-blue-ink">{item.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-vtn-muted">{item.body}</p>
                </Card>
              )
            })}
          </div>
        </Container>
      </section>

      <section className="bg-white py-14">
        <Container className="grid items-center gap-10 lg:grid-cols-[.95fr_1.05fr]">
          <div>
            <h2 className="section-title text-left">Khát vọng xây dựng cộng đồng học tập</h2>
            <p className="mt-4 max-w-xl text-base leading-8 text-vtn-muted">
              Việt Tinh Nguyên kết nối học viên với những chương trình bồi dưỡng ngắn hạn
              phục vụ công việc thực tế. Trọng tâm không chỉ là đăng ký khóa học, mà là giúp
              người học hiểu mình cần gì và chuẩn bị đúng ngay từ đầu.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ConsultButton className="btn-lime h-auto">Nhận tư vấn khóa phù hợp</ConsultButton>
              <Button asChild variant="outline" className="h-auto rounded-lg border-vtn-border bg-white px-5 py-3 text-vtn-blue hover:bg-vtn-blue-soft">
                <Link href="/khoa-hoc">
                  Xem danh mục khóa học <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <img
            src="https://picsum.photos/seed/about-learning/900/620"
            alt="Học viên trao đổi trong một buổi học trực tuyến"
            className="h-[360px] w-full rounded-xl object-cover saturate-[0.86]"
          />
        </Container>
      </section>

      <section className="py-14">
        <h2 className="section-title">Nền tảng hỗ trợ học viên</h2>
        <Container className="mt-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {proof.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.label} className="rounded-xl border border-vtn-border bg-white p-5">
                  <Icon className="h-8 w-8 text-vtn-blue" strokeWidth={1.8} />
                  <p className="mt-4 text-sm font-black leading-6 text-vtn-blue-ink">{item.label}</p>
                </div>
              )
            })}
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
