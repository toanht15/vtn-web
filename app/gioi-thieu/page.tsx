import type { Metadata } from "next"
import Image from "next/image"
import {
  BadgeCheck,
  BookOpen,
  Building2,
  Calendar,
  ClipboardList,
  FileText,
  Globe2,
  GraduationCap,
  Newspaper,
  School,
  ShieldCheck,
  Users,
} from "lucide-react"

import { Card } from "@/components/ui/card"
import { ConsultButton } from "@/components/site/consult-button"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Giới thiệu về Việt Tinh Nguyên và cộng đồng học tập.",
}

const iconRows = [
  BadgeCheck,
  ClipboardList,
  GraduationCap,
  Calendar,
  School,
  Newspaper,
  Globe2,
  BookOpen,
  Building2,
  FileText,
  Users,
  ShieldCheck,
]

const principles = [
  {
    title: "Thông tin rõ trước khi đăng ký",
    text: "Học viên được kiểm tra lịch học, học phí, hồ sơ và đơn vị cấp chứng chỉ trước khi quyết định.",
  },
  {
    title: "Học online có hỗ trợ",
    text: "Đội ngũ học vụ nhắc lịch, hướng dẫn hồ sơ và đồng hành trong quá trình học.",
  },
  {
    title: "Tư vấn không gây áp lực",
    text: "Người học có quyền hỏi thêm, so sánh khóa học hoặc dừng trao đổi khi chưa sẵn sàng.",
  },
]

export default function AboutPage() {
  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-lavender"
      headerBackground={
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#eff6ff_0%,#f8fafc_72%,#fff7ed_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-vtn-graybar/70" />
        </>
      }
      headerProps={{ logoVariant: "grid" }}
      headerContent={
        <Container className="relative z-10 grid gap-10 pb-14 pt-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <span className="inline-flex rounded-full border border-vtn-blue/20 bg-white px-3 py-1.5 text-xs font-bold text-vtn-blue">
              Việt Tinh Nguyên
            </span>
            <h1 className="mt-5 max-w-3xl text-[clamp(34px,6vw,58px)] font-black leading-[1.07] text-vtn-dark">
              Đồng hành để người học ra quyết định sáng rõ hơn.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-700">
              Chúng tôi kết nối học viên với các khóa bồi dưỡng nghiệp vụ phù hợp, ưu
              tiên sự minh bạch, khả năng tiếp cận và hỗ trợ bền bỉ.
            </p>
          </div>
          <Card className="surface-card border-vtn-blue/10 p-5 shadow-none">
            <h2 className="text-base font-black text-vtn-dark">Cam kết tư vấn</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Không biến câu hỏi của học viên thành áp lực đăng ký. Mỗi quyết định học
              cần dựa trên thông tin có thể kiểm tra.
            </p>
          </Card>
        </Container>
      }
    >
      <section className="section-block bg-white">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center">
            <div>
              <h2 className="section-title text-left">Khát vọng xây dựng cộng đồng học tập</h2>
              <p className="mt-4 text-sm leading-7 text-slate-700">
                Việt Tinh Nguyên hướng tới một không gian học tập nơi người đang đi làm,
                giáo viên, cán bộ hành chính và các đơn vị đào tạo có thể tiếp cận thông
                tin khóa học một cách dễ hiểu.
              </p>
              <div className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-6">
                {iconRows.map((Icon, index) => (
                  <span key={index} className="grid h-11 w-11 place-items-center rounded-full bg-vtn-soft text-vtn-blue">
                    <Icon className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
                  </span>
                ))}
              </div>
            </div>
            <div className="media-frame relative min-h-[420px]">
              <Image
                src="https://picsum.photos/seed/about-community/720/860"
                alt="Cộng đồng học viên Việt Tinh Nguyên trao đổi trong lớp học trực tuyến"
                fill
                sizes="(min-width: 1024px) 420px, 100vw"
                className="media-img"
              />
            </div>
          </div>
        </Container>
      </section>

      <section className="section-block bg-vtn-lavender">
        <Container>
          <h2 className="section-title">Nguyên tắc làm việc</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {principles.map((item) => (
              <Card key={item.title} className="surface-card border-vtn-blue/10 p-6 shadow-none">
                <h3 className="text-base font-black text-vtn-dark">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.text}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-block bg-white">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-center">
            <div className="media-frame relative min-h-[430px]">
              <Image
                src="https://picsum.photos/seed/about-learning/570/860"
                alt="Học viên theo dõi tài liệu trong quá trình học trực tuyến"
                fill
                sizes="(min-width: 1024px) 360px, 100vw"
                className="media-img"
              />
            </div>
            <div>
              <h2 className="section-title text-left">Hợp tác tuyển sinh có trách nhiệm</h2>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-slate-700">
                Việt Tinh Nguyên đồng hành cùng các đơn vị đào tạo, cộng tác viên và đối
                tác tuyển sinh để đưa thông tin khóa học đến đúng người học. Chúng tôi
                chú trọng sự rõ ràng, nhất quán và hỗ trợ trong từng bước tư vấn.
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-slate-700">
                Mục tiêu không phải là tạo thêm rào cản, mà là giúp người học hiểu rõ
                lựa chọn của mình: học gì, học khi nào, cần chuẩn bị gì và chứng chỉ
                được xác nhận ra sao.
              </p>
              <ConsultButton className="btn-red mt-7 h-11 px-5">
                Nhận tư vấn minh bạch
              </ConsultButton>
            </div>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
