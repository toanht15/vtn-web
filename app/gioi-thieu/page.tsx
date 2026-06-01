import type { Metadata } from "next"
import type { SVGProps } from "react"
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

function RocketStairsIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 520 360" fill="none" aria-hidden="true" {...props}>
      <circle cx="214" cy="150" r="122" fill="#d4f500" />
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5">
        <path d="M132 291h224v-20h-190v-20h190v-20h-154v-20h154v-20h-119v-20h119v-20h-84v-20h84v-20h-50" />
        <path d="M145 223c-26 14-52 38-58 63 24-9 48-26 63-51" />
        <path d="M108 235c-22 2-44 15-58 35 19-4 35-2 49 6" />
        <path d="M96 267c-24 8-43 24-54 48 22-4 42-14 59-30" />
        <path d="M134 202l89-63c42-30 77-22 103 24-15 8-34 16-58 23l-91 28z" fill="#eff4ff" />
        <path d="M236 152c11-9 23-7 32 4 9 12 8 24-3 34-12 10-25 8-34-4-9-11-7-24 5-34z" fill="#d4f500" />
        <path d="M171 211l-36 34 54-18" />
        <path d="M188 164l-45-1 33 32" />
        <path d="M227 123c-2-30 8-48 29-54 16 17 25 38 28 64" />
        <path d="M250 67c-12 4-19 13-20 27 11-7 22-10 35-9" />
        <path d="M266 66c7 7 8 15 2 24" />
        <path d="M252 103l-2 28 25 6" />
        <path d="M225 111l-35 21 23 16" />
      </g>
    </svg>
  )
}

function HandshakeIllustration(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 260 170" fill="none" aria-hidden="true" {...props}>
      <circle cx="150" cy="84" r="68" fill="#d4f500" />
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="9">
        <path d="M37 49l36 18-31 63-36-18z" fill="#eff4ff" />
        <path d="M221 49l-36 18 31 63 36-18z" fill="#eff4ff" />
        <path d="M72 72l42-23 37 19" />
        <path d="M181 76l-33-17-45 43c13 11 32 8 46-7l14 16c9 10 25 8 31-4" />
        <path d="M76 119l19 21c8 8 20 8 27 0l5-5" />
        <path d="M99 134l13 14c8 8 21 7 27-2l5-7" />
      </g>
    </svg>
  )
}

export default function AboutPage() {
  return (
    <SitePageShell
      hero={{
        align: "left",
        eyebrow: "Về Việt Tinh Nguyên",
        title: (
          <>
            <span className="text-vtn-blue">Việt Tinh Nguyên</span> — bạn đồng hành
            phát triển sự nghiệp của bạn
          </>
        ),
        subtitle:
          "Nhiều khoá học đến từ các đối tác uy tín, phục vụ theo nhu cầu thực tế của người học trên toàn quốc.",
      }}
    >
      <section className="section pt-4">
        <Container>
          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
            <div className="grid max-w-md grid-cols-6 gap-3">
              {iconRows.map((Icon, index) => (
                <span key={index} className="grid h-12 w-12 place-items-center rounded-xl bg-vtn-tint text-vtn-blue">
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </span>
              ))}
            </div>
            <RocketStairsIllustration className="mx-auto h-[260px] w-full max-w-[460px] text-vtn-blue lg:h-[320px]" />
          </div>
        </Container>
      </section>

      <section className="section bg-white">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[360px_1fr] lg:items-start">
            <div>
              <span className="eyebrow">Tầm nhìn</span>
              <h2 className="mt-3 text-[clamp(24px,3vw,32px)] font-extrabold leading-tight text-vtn-ink">
                Khát vọng xây dựng <span className="text-vtn-blue">cộng đồng học tập</span>
              </h2>
              <p className="mt-3 max-w-sm text-[15px] leading-7 text-vtn-muted">
                Một không gian cùng trao đổi và học tập, phát triển kỹ năng — nơi người học
                và người dạy đến gần nhau hơn.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {[
                { seed: "about1", alt: "Không gian học tập" },
                { seed: "about2", alt: "Lớp học trực tuyến" },
                { seed: "about3", alt: "Cộng đồng học viên" },
                { seed: "about4", alt: "Học viên Việt Tinh Nguyên" },
              ].map((item) => (
                <img
                  key={item.seed}
                  src={`https://picsum.photos/seed/${item.seed}/570/420`}
                  alt={item.alt}
                  className="h-[220px] w-full rounded-2xl object-cover shadow-[var(--shadow-sm)]"
                  loading="lazy"
                />
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="section">
        <Container>
          <div className="grid items-center gap-8 rounded-3xl border border-vtn-line bg-white p-8 shadow-[var(--shadow-sm)] sm:grid-cols-[1fr_240px] sm:p-10">
            <div>
              <span className="eyebrow">Hợp tác</span>
              <h2 className="mt-3 text-[clamp(22px,2.6vw,28px)] font-extrabold leading-tight text-vtn-ink">
                Hợp tác tuyển sinh
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-7 text-vtn-muted">
                Việt Tinh Nguyên đồng hành cùng các đơn vị đào tạo, cộng tác viên và đối tác
                tuyển sinh để đưa thông tin khóa học đến đúng người học. Chúng tôi chú trọng
                sự rõ ràng, nhất quán và hỗ trợ bền bỉ trong từng bước tư vấn.
              </p>
            </div>
            <HandshakeIllustration className="mx-auto h-[150px] w-full text-vtn-blue" />
          </div>
        </Container>
      </section>

      <section className="px-4 pb-20">
        <Container>
          <div className="relative overflow-hidden rounded-[28px] bg-vtn-blue px-6 py-14 text-center text-white shadow-[var(--shadow-lg)]">
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-vtn-lime/20 blur-2xl" aria-hidden="true" />
            <h2 className="relative mx-auto max-w-2xl text-[clamp(22px,3vw,30px)] font-extrabold leading-tight">
              Việt Tinh Nguyên muốn người học và người dạy không còn rào cản
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm leading-7 text-white/85">
              Hãy để chúng tôi đồng hành cùng bạn trên hành trình hoàn thiện hồ sơ và phát
              triển chuyên môn.
            </p>
            <div className="relative mt-7 flex justify-center">
              <ConsultButton>Nhận tư vấn ngay</ConsultButton>
            </div>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
