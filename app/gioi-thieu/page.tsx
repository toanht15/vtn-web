import type { Metadata } from "next"
import type { SVGProps } from "react"
import Link from "next/link"
import { ConsultButton } from "@/components/site/consult-button"
import { SitePageShell } from "@/components/site/site-page-shell"
import {
  ArrowLeft,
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
      <circle cx="214" cy="150" r="122" fill="#c7dd3c" />
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5">
        <path d="M132 291h224v-20h-190v-20h190v-20h-154v-20h154v-20h-119v-20h119v-20h-84v-20h84v-20h-50" />
        <path d="M145 223c-26 14-52 38-58 63 24-9 48-26 63-51" />
        <path d="M108 235c-22 2-44 15-58 35 19-4 35-2 49 6" />
        <path d="M96 267c-24 8-43 24-54 48 22-4 42-14 59-30" />
        <path d="M134 202l89-63c42-30 77-22 103 24-15 8-34 16-58 23l-91 28z" fill="#f1f6ff" />
        <path d="M236 152c11-9 23-7 32 4 9 12 8 24-3 34-12 10-25 8-34-4-9-11-7-24 5-34z" fill="#c7dd3c" />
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
      <circle cx="150" cy="84" r="68" fill="#c7dd3c" />
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="9">
        <path d="M37 49l36 18-31 63-36-18z" fill="#f1f6ff" />
        <path d="M221 49l-36 18 31 63 36-18z" fill="#f1f6ff" />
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
      mainClassName="min-h-screen overflow-hidden bg-vtn-lavender text-vtn-dark"
      headerProps={{ logoVariant: "grid" }}
      headerContent={
        <div className="hero-page-content">
          <div className="mx-auto max-w-3xl">
            <Link href="/" className="has-tooltip tooltip-bottom inline-flex items-center gap-2 rounded-lg text-xs font-bold text-white/85 transition hover:text-vtn-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime" title="Quay lại trang chủ" data-tooltip="Quay lại trang chủ">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-vtn-lime">
                <ArrowLeft className="h-4 w-4" />
              </span>
              Trang trước
            </Link>

            <h1 className="hero-page-title mt-6">
              <span className="block text-vtn-lime">Việt Tinh Nguyên</span>
              <span className="block">là bạn đồng hành</span>
              <span className="block">phát triển công việc</span>
              <span className="block">của bạn</span>
            </h1>
          </div>
        </div>
      }
    >
      <div className="mx-auto w-full max-w-[690px] px-6 pb-16 pt-16 sm:px-0">
        <section className="relative min-h-[560px] overflow-hidden sm:grid sm:min-h-[460px] sm:grid-cols-[160px_1fr]">
          <div className="absolute left-0 top-24 z-10 sm:relative sm:top-auto sm:flex sm:items-end sm:pb-8">
            <div className="mt-10 h-[310px] w-0.5 rounded-full bg-vtn-lime" />
          </div>

          <RocketStairsIllustration className="absolute left-1/2 top-8 h-[280px] w-[420px] -translate-x-1/2 text-vtn-purple sm:left-auto sm:right-[-170px] sm:top-8 sm:h-[430px] sm:w-[650px] sm:translate-x-0" />

          <div className="absolute bottom-0 left-0 right-0 grid items-end gap-5 pb-2 sm:bottom-5 sm:grid-cols-[140px_1fr] sm:gap-8 sm:pb-0">
            <p className="ml-6 max-w-[260px] text-xs font-bold leading-snug text-slate-700 sm:ml-0 sm:max-w-[150px]">
              Nhiều khóa học đến từ các đối tác uy tín phục vụ theo nhu cầu thực tế
            </p>
            <div className="grid max-w-[420px] grid-cols-4 gap-3 px-6 sm:grid-cols-6 sm:px-0">
              {iconRows.map((Icon, index) => (
                <span key={index} className="surface-card grid h-11 w-11 place-items-center rounded-2xl text-vtn-purple">
                  <Icon className="h-5 w-5" strokeWidth={2.3} />
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-20 grid gap-10 sm:grid-cols-[350px_285px] sm:justify-between">
          <div>
            <h2 className="text-[30px] font-extrabold leading-[1.1] text-vtn-purple">
              Khát vọng xây dựng
              <br />
              cộng đồng học tập
            </h2>
            <p className="mt-3 max-w-[300px] text-sm font-semibold leading-6 text-slate-600">
              Một không gian cùng trao đổi và học tập phát triển kỹ năng.
            </p>
          </div>

          <div className="grid gap-8">
            {[
              { seed: "about1", alt: "Không gian học tập" },
              { seed: "about2", alt: "Lớp học trực tuyến" },
              { seed: "about3", alt: "Cộng đồng học viên" },
            ].map((item) => (
              <img
                key={item.seed}
                src={`https://picsum.photos/seed/${item.seed}/570/860`}
                alt={item.alt}
                className="h-[430px] w-full rounded-2xl object-cover shadow-[0_14px_34px_rgba(30,64,175,.12)] ring-1 ring-blue-100/80"
              />
            ))}
          </div>
        </section>

        <section className="surface-panel mt-20 rounded-2xl p-9">
          <div className="grid items-center gap-8 sm:grid-cols-[1fr_260px]">
            <div>
              <h2 className="text-[26px] font-extrabold leading-tight text-vtn-purple">Hợp tác tuyển sinh</h2>
              <p className="mt-5 max-w-[390px] text-sm font-medium leading-7 text-slate-600">
                Việt Tinh Nguyên đồng hành cùng các đơn vị đào tạo, cộng tác viên và
                đối tác tuyển sinh để đưa thông tin khóa học đến đúng người học. Chúng
                tôi chú trọng sự rõ ràng, nhất quán và hỗ trợ bền bỉ trong từng bước tư
                vấn.
              </p>
            </div>
            <HandshakeIllustration className="h-[180px] w-full text-vtn-purple" />
          </div>
        </section>

        <section className="mt-20 grid items-center gap-10 sm:grid-cols-[350px_285px] sm:justify-between">
          <div>
            <p className="text-[18px] font-semibold leading-7 text-slate-700">
              Vì Việt Tinh Nguyên hiểu rằng có những chuyên gia, những tổ chức có một
              khoảng cách đến gần hơn với học viên.
            </p>
            <p className="mt-8 text-[18px] font-semibold leading-7 text-slate-700">
              Việt Tinh Nguyên muốn người học và người dạy dần không còn rào cản nữa.
            </p>
          </div>
          <img
            src="https://picsum.photos/seed/about4/570/860"
            alt="Học viên Việt Tinh Nguyên"
            className="h-[430px] w-full rounded-2xl object-cover shadow-[0_14px_34px_rgba(30,64,175,.12)] ring-1 ring-blue-100/80"
          />
        </section>

        <div className="mt-24 flex items-center justify-between">
          <div className="flex gap-3 text-vtn-purple">
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-vtn-purple">
              <FacebookIcon className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-vtn-purple">
              <GlobeIcon className="h-4 w-4" strokeWidth={2} />
            </span>
          </div>
          <ConsultButton className="has-tooltip rounded-full bg-vtn-red px-5 text-xs font-extrabold text-white hover:bg-[#d63b32]" title="Nhận tư vấn tuyển sinh" data-tooltip="Nhận tư vấn">
            NHẬN TƯ VẤN NGAY
          </ConsultButton>
        </div>
      </div>
    </SitePageShell>
  )
}
