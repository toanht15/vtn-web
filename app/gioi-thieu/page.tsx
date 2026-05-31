import type { Metadata } from "next"
import type { SVGProps } from "react"
import Link from "next/link"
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
import { SitePageShell } from "@/components/site/site-page-shell"
import { FacebookIcon, GlobeIcon } from "@/components/site/icons"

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
        <path d="M134 202l89-63c42-30 77-22 103 24-15 8-34 16-58 23l-91 28z" fill="#f2f0ff" />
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
        <path d="M37 49l36 18-31 63-36-18z" fill="#f2f0ff" />
        <path d="M221 49l-36 18 31 63 36-18z" fill="#f2f0ff" />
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
      headerClassName="relative overflow-hidden bg-vtn-purple"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerBackground={
        <>
          <div className="hero-dots absolute inset-0" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-vtn-lime/25 blur-[70px]" />
        </>
      }
      headerContent={
        <div className="pb-10 pt-3 text-center text-white">
          <h1 className="text-[clamp(26px,4vw,42px)] font-black tracking-tight">Về chúng tôi</h1>
          <p className="mt-2 text-[14px] text-white/70">
            Đồng hành cùng hàng nghìn học viên trên hành trình phát triển nghề nghiệp
          </p>
        </div>
      }
    >
      <div className="mx-auto w-full max-w-[720px] px-6 pb-16 pt-10">

        {/* Hero editorial section */}
        <section className="relative grid min-h-[480px] gap-8 sm:grid-cols-[300px_1fr]">
          <div className="relative z-10">
            <h2 className="text-[clamp(26px,4vw,34px)] font-black leading-[1.1] tracking-tight text-vtn-dark">
              <span className="text-vtn-purple">Việt Tinh Nguyên</span>
              <span className="block">là bạn đồng hành</span>
              <span className="block">phát triển công việc</span>
              <span className="block">của bạn</span>
            </h2>

            <p className="mt-6 max-w-xs text-[13px] font-semibold leading-6 text-vtn-dark/60">
              Nhiều khóa học đến từ các đối tác uy tín phục vụ theo nhu cầu thực tế của học viên.
            </p>

            {/* Vertical lime accent */}
            <div className="mt-8 h-[180px] w-0.5 rounded-full bg-vtn-lime" />
          </div>

          {/* Illustration — only visible on desktop */}
          <RocketStairsIllustration className="absolute right-[-180px] top-8 hidden h-[380px] w-[560px] text-vtn-purple sm:block" />

          {/* Icon grid */}
          <div className="absolute bottom-0 left-0 right-0 sm:grid sm:grid-cols-[140px_1fr] sm:items-end sm:gap-8">
            <div className="hidden sm:block" />
            <div className="grid max-w-[360px] grid-cols-6 gap-3">
              {iconRows.map((Icon, index) => (
                <span
                  key={index}
                  className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-purple shadow-[0_2px_8px_rgba(212,245,0,.35)] transition hover:bg-[#c8ee00]"
                >
                  <Icon className="h-5 w-5" strokeWidth={2.2} />
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Vision section */}
        <section className="mt-20">
          <div className="grid gap-8 sm:grid-cols-[1fr_260px] sm:items-start">
            <div>
              <h2 className="text-[clamp(24px,3.5vw,32px)] font-black leading-[1.1] text-vtn-purple">
                Khát vọng xây dựng
                <br />
                cộng đồng học tập
              </h2>
              <p className="mt-4 max-w-xs text-[13px] font-semibold leading-6 text-vtn-dark/55">
                Một không gian cùng trao đổi và học tập phát triển kỹ năng nghiệp vụ.
              </p>

              {/* Stats row */}
              <div className="mt-8 flex gap-6">
                {[
                  { value: "500+", label: "Khóa học" },
                  { value: "15+", label: "Đối tác" },
                  { value: "10+", label: "Năm kinh nghiệm" },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="text-2xl font-black text-vtn-purple">{s.value}</div>
                    <div className="text-[11px] text-vtn-dark/50">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4">
              {[
                { seed: "about1", alt: "Không gian học tập" },
                { seed: "about2", alt: "Lớp học trực tuyến" },
              ].map((item) => (
                <img
                  key={item.seed}
                  src={`https://picsum.photos/seed/${item.seed}/570/860`}
                  alt={item.alt}
                  className="h-[200px] w-full rounded-2xl object-cover"
                />
              ))}
            </div>
          </div>

          {/* Full-width image */}
          <img
            src="https://picsum.photos/seed/about3/1200/600"
            alt="Cộng đồng học viên"
            className="mt-6 h-[280px] w-full rounded-2xl object-cover shadow-[0_4px_20px_rgba(0,0,0,.1)]"
          />
        </section>

        {/* Partnership section */}
        <section className="mt-16 overflow-hidden rounded-2xl border-2 border-vtn-lime bg-white p-8 shadow-[0_2px_16px_rgba(212,245,0,.15)]">
          <div className="grid items-center gap-8 sm:grid-cols-[1fr_240px]">
            <div>
              <h2 className="text-[clamp(20px,3vw,26px)] font-black leading-tight text-vtn-purple">
                Hợp tác tuyển sinh
              </h2>
              <p className="mt-4 text-[13px] font-semibold leading-6 text-vtn-dark/60">
                Việt Tinh Nguyên đồng hành cùng các đơn vị đào tạo, cộng tác viên và đối tác
                tuyển sinh để đưa thông tin khóa học đến đúng người học. Chúng tôi chú trọng sự
                rõ ràng, nhất quán và hỗ trợ bền bỉ trong từng bước tư vấn.
              </p>
              <Link
                href="/lien-he"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-vtn-purple px-5 py-2.5 text-[12px] font-black text-white transition hover:bg-[#4636e8]"
              >
                Tìm hiểu thêm
              </Link>
            </div>
            <HandshakeIllustration className="h-[160px] w-full text-vtn-purple" />
          </div>
        </section>

        {/* Mission statement */}
        <section className="mt-16 grid gap-8 sm:grid-cols-[1fr_260px] sm:items-start">
          <div className="space-y-6">
            <p className="border-l-4 border-vtn-lime pl-5 text-[17px] font-bold leading-8 text-vtn-dark/75">
              Vì Việt Tinh Nguyên hiểu rằng có những chuyên gia, những tổ chức có một khoảng cách
              đến gần hơn với học viên.
            </p>
            <p className="border-l-4 border-vtn-purple pl-5 text-[17px] font-bold leading-8 text-vtn-dark/75">
              Việt Tinh Nguyên muốn người học và người dạy dần không còn rào cản nữa.
            </p>
          </div>
          <img
            src="https://picsum.photos/seed/about4/570/860"
            alt="Học viên Việt Tinh Nguyên"
            className="h-[300px] w-full rounded-2xl object-cover shadow-[0_4px_20px_rgba(0,0,0,.1)]"
          />
        </section>

        {/* Footer bar */}
        <div className="mt-16 flex items-center justify-between border-t border-[#e8e4ff] pt-8">
          <div className="flex gap-3">
            <a
              href="https://www.facebook.com/vietinhnguyen"
              target="_blank"
              rel="noopener noreferrer"
              className="grid h-9 w-9 place-items-center rounded-full border-2 border-vtn-purple text-vtn-purple transition hover:bg-vtn-purple hover:text-white"
              aria-label="Facebook"
            >
              <FacebookIcon className="h-4 w-4" strokeWidth={2} />
            </a>
            <a
              href="https://www.viettinhnguyen.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="grid h-9 w-9 place-items-center rounded-full border-2 border-vtn-purple text-vtn-purple transition hover:bg-vtn-purple hover:text-white"
              aria-label="Website"
            >
              <GlobeIcon className="h-4 w-4" strokeWidth={2} />
            </a>
          </div>
          <ConsultButton className="rounded-full bg-vtn-lime px-6 py-2.5 text-[12px] font-black text-vtn-dark hover:bg-[#c8ee00]">
            NHẬN TƯ VẤN NGAY
          </ConsultButton>
        </div>
      </div>
    </SitePageShell>
  )
}
