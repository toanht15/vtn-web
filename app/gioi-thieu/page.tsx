import type { Metadata } from "next"
import type { SVGProps } from "react"
import Image from "next/image"
import Link from "next/link"
import { ConsultButton } from "@/components/site/consult-button"
import { SitePageShell } from "@/components/site/site-page-shell"
import { socialLinks } from "@/lib/site-data"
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
  openGraph: {
    title: "Giới thiệu | Việt Tinh Nguyên",
    description: "Việt Tinh Nguyên đồng hành cùng người học, đối tác đào tạo và cộng đồng học tập.",
    url: "/gioi-thieu",
    images: ["/images/generated/about-gallery-community.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Giới thiệu | Việt Tinh Nguyên",
    description: "Cộng đồng học tập và hợp tác tuyển sinh của Việt Tinh Nguyên.",
    images: ["/images/generated/about-gallery-community.webp"],
  },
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

const aboutGallery = [
  {
    src: "/images/generated/about-gallery-community.webp",
    alt: "Cộng đồng học viên Việt Tinh Nguyên cùng trao đổi học tập",
  },
  {
    src: "/images/generated/about-gallery-partner.webp",
    alt: "Đối tác tuyển sinh trao đổi cùng đội ngũ Việt Tinh Nguyên",
  },
  {
    src: "/images/generated/about-gallery-support.webp",
    alt: "Tư vấn viên hỗ trợ học viên trong quá trình đăng ký",
  },
  {
    src: "/images/generated/about-gallery-workshop.webp",
    alt: "Giảng viên hướng dẫn học viên trong buổi workshop nghiệp vụ",
  },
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
      headerClassName="bg-vtn-lavender"
      headerProps={{ logoVariant: "grid" }}
      mainClassName="min-h-screen overflow-hidden bg-vtn-lavender text-vtn-dark"
    >
      <div className="mx-auto w-full max-w-[690px] px-6 pb-16 pt-8 sm:px-0">
        <section className="relative mt-12 grid min-h-[560px] gap-8 sm:grid-cols-[330px_1fr]">
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2 text-[10px] font-black text-vtn-purple">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-vtn-lime">
                <ArrowLeft className="h-4 w-4" />
              </span>
              Trang trước
            </Link>

            <h1 className="mt-11 text-[32px] font-black leading-[1.08] tracking-normal text-vtn-dark">
              <span className="block text-vtn-purple">Việt Tinh Nguyên</span>
              <span className="block">là bạn đồng hành</span>
              <span className="block">phát triển công việc</span>
              <span className="block">của bạn</span>
            </h1>

            <div className="mt-10 h-[310px] w-0.5 rounded-full bg-vtn-lime" />
          </div>

          <RocketStairsIllustration className="absolute right-[-210px] top-24 h-[350px] w-[530px] text-vtn-purple sm:right-[-170px] sm:top-8 sm:h-[430px] sm:w-[650px]" />

          <div className="absolute bottom-5 left-0 right-0 grid items-end gap-8 sm:grid-cols-[140px_1fr]">
            <p className="max-w-[140px] text-[11px] font-black leading-snug">
              Nhiều khóa học đến từ các đối tác uy tín phục vụ theo nhu cầu thực tế
            </p>
            <div className="grid max-w-[420px] grid-cols-6 gap-3">
              {iconRows.map((Icon, index) => (
                <span key={index} className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-purple">
                  <Icon className="h-5 w-5" strokeWidth={2.3} />
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-20 grid gap-10 sm:grid-cols-[350px_285px] sm:justify-between">
          <div>
            <h2 className="text-[30px] font-black leading-[1.08] text-vtn-purple">
              Khát vọng xây dựng
              <br />
              cộng đồng học tập
            </h2>
            <p className="mt-3 max-w-[300px] text-xs font-semibold leading-6 text-[#6b5eb8]">
              Một không gian cùng trao đổi và học tập phát triển kỹ năng.
            </p>
          </div>

          <div className="grid gap-8">
            {aboutGallery.slice(0, 3).map((item) => (
              <div key={item.src} className="relative h-[430px] overflow-hidden rounded-[14px] bg-vtn-lavender">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  className="object-cover"
                  sizes="(min-width: 640px) 285px, 100vw"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="mt-20 rounded-[14px] border-2 border-vtn-lime p-9">
          <div className="grid items-center gap-8 sm:grid-cols-[1fr_260px]">
            <div>
              <h2 className="text-[26px] font-black leading-tight text-vtn-purple">Hợp tác tuyển sinh</h2>
              <p className="mt-5 max-w-[390px] text-[11px] font-semibold leading-5 text-[#5d5a6f]">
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
            <p className="text-[18px] font-bold leading-7 text-[#5b5870]">
              Vì Việt Tinh Nguyên hiểu rằng có những chuyên gia, những tổ chức có một
              khoảng cách đến gần hơn với học viên.
            </p>
            <p className="mt-8 text-[18px] font-bold leading-7 text-[#5b5870]">
              Việt Tinh Nguyên muốn người học và người dạy dần không còn rào cản nữa.
            </p>
          </div>
          <div className="relative h-[430px] overflow-hidden rounded-[14px] bg-vtn-lavender">
            <Image
              src={aboutGallery[3].src}
              alt={aboutGallery[3].alt}
              fill
              className="object-cover"
              sizes="(min-width: 640px) 285px, 100vw"
            />
          </div>
        </section>

        <div className="mt-24 flex items-center justify-between">
          <div className="flex gap-3 text-vtn-purple">
            <a
              href={socialLinks[0].href}
              aria-label={socialLinks[0].label}
              target="_blank"
              rel="noreferrer"
              className="grid h-8 w-8 place-items-center rounded-full border-2 border-vtn-purple"
            >
              <FacebookIcon className="h-4 w-4" strokeWidth={2} />
            </a>
            <a
              href={socialLinks[1].href}
              aria-label={socialLinks[1].label}
              target="_blank"
              rel="noreferrer"
              className="grid h-8 w-8 place-items-center rounded-full border-2 border-vtn-purple"
            >
              <GlobeIcon className="h-4 w-4" strokeWidth={2} />
            </a>
          </div>
          <ConsultButton className="rounded-full bg-vtn-lime px-5 text-[11px] font-black text-vtn-dark hover:bg-[#c8ee00]">
            NHẬN TƯ VẤN NGAY
          </ConsultButton>
        </div>
      </div>
    </SitePageShell>
  )
}
