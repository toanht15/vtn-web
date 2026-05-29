import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, BookOpen, Calendar, Globe2, GraduationCap, ShieldCheck, Star, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { LogoMark } from "@/components/site/icons"

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Giới thiệu về Việt Tinh Nguyên và cộng đồng học tập.",
}

const iconRows = [BookOpen, AwardIcon, Calendar, Users, Calendar, ShieldCheck, BookOpen, Globe2, Star, GraduationCap]

function AwardIcon(props: React.ComponentProps<typeof Star>) {
  return <Star {...props} />
}

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-vtn-lavender">
      <div className="relative mx-auto max-w-[560px] px-7 pb-12">
        <div className="absolute left-0 right-0 top-3 h-px bg-vtn-purple/20" />
        <header className="flex justify-center gap-2 pt-6">
          <LogoMark compact />
          <span className="text-[10px] font-black text-vtn-purple">Việt Tinh Nguyên</span>
        </header>

        <Link href="/" className="mt-7 inline-flex items-center gap-2 text-[10px] font-black text-vtn-purple">
          <span className="grid h-4 w-4 place-items-center rounded-full bg-vtn-lime">
            <ArrowLeft className="h-2.5 w-2.5" />
          </span>
          Trở lại trang chủ
        </Link>

        <section className="relative mt-5 min-h-[310px]">
          <h1 className="relative z-10 text-[22px] font-black leading-tight">
            <span className="block text-vtn-purple">Việt Tinh Nguyên</span>
            <span className="block">đồng hành cùng</span>
            <span className="block">hành trình học tập</span>
          </h1>
          <div className="absolute left-5 top-32 h-32 w-0.5 rounded bg-vtn-lime" />
          <p className="absolute left-8 top-[275px] max-w-[110px] text-[9px] font-black leading-snug">
            Tư vấn tận tâm, học tập linh hoạt, chứng chỉ uy tín.
          </p>
          <div className="absolute right-[-42px] top-0 h-[270px] w-[340px]">
            <div className="absolute right-[130px] top-0 h-[175px] w-[175px] rounded-full bg-vtn-lime" />
            <svg className="absolute inset-0 h-full w-full text-vtn-purple" viewBox="0 0 340 270" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M210 160l42-84 42 84" />
              <path d="M226 130h52" />
              <path d="M96 224h146" />
              <path d="M110 206h106M124 188h70M138 170h38" />
              <path d="M170 34c36 18 60 48 70 90" />
              <path d="M160 44l-8 52 40-34z" />
              <circle cx="164" cy="62" r="7" />
              <path d="M150 98l-26 34M180 84l34 22" />
            </svg>
          </div>
        </section>

        <section className="mt-3 flex items-center gap-4">
          <p className="max-w-[92px] text-[9.5px] font-black leading-snug">
            Các khóa bồi dưỡng nghiệp vụ được tổ chức linh hoạt
          </p>
          <div className="grid flex-1 grid-cols-5 gap-2">
            {iconRows.map((Icon, index) => (
              <span key={index} className="grid h-8 w-8 place-items-center rounded-full bg-white text-vtn-purple shadow-sm">
                <Icon className="h-3.5 w-3.5" />
              </span>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-[22px] font-black leading-tight text-vtn-purple">
            Khát vọng xây dựng
            <br />
            cộng đồng học tập
          </h2>
          <p className="mt-2 max-w-[260px] text-xs font-semibold leading-6 text-[#6b5eb8]">
            Một không gian cùng trao đổi và học tập phát triển kỹ năng.
          </p>
          <div className="mt-7 grid gap-3 pl-28">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="placeholder-block h-[74px] rounded-[18px]" />
            ))}
          </div>
        </section>

        <section className="mt-12 rounded-[24px] bg-white p-6 shadow-[0_10px_30px_rgba(81,66,243,.12)]">
          <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
            <div>
              <h2 className="text-lg font-black text-vtn-purple">Đối tác đào tạo uy tín</h2>
              <p className="mt-3 text-xs leading-6 text-[#655f87]">
                Việt Tinh Nguyên kết nối học viên với các chương trình bồi dưỡng chứng chỉ
                phù hợp, chú trọng sự rõ ràng trong hồ sơ, lịch học và quá trình hỗ trợ.
              </p>
            </div>
            <div className="relative h-28">
              <div className="absolute right-4 top-2 h-20 w-20 rounded-full bg-vtn-lime" />
              <GraduationCap className="absolute bottom-4 right-8 h-16 w-16 text-vtn-purple" />
            </div>
          </div>
        </section>

        <section className="mt-10 grid grid-cols-[1fr_120px] items-center gap-5">
          <div>
            <h2 className="text-lg font-black text-vtn-purple">Sẵn sàng tư vấn</h2>
            <p className="mt-2 text-xs leading-6 text-[#655f87]">
              Đội ngũ tư vấn hỗ trợ học viên chọn khóa, hoàn thiện hồ sơ và theo dõi tiến độ.
            </p>
          </div>
          <div className="placeholder-block h-24 rounded-2xl" />
        </section>

        <div className="mt-10 flex items-center justify-between">
          <div className="flex gap-2 text-vtn-purple">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-vtn-purple">
              <Globe2 className="h-3 w-3" />
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-full border border-vtn-purple">
              <Users className="h-3 w-3" />
            </span>
          </div>
          <Button className="rounded-full bg-vtn-red px-5 text-[11px] font-black text-white hover:bg-[#e03c31]">
            NHẬN TƯ VẤN NGAY
          </Button>
        </div>
      </div>
    </main>
  )
}
