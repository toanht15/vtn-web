import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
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
import { FacebookIcon, GlobeIcon } from "@/components/site/icons"
import { SitePageShell } from "@/components/site/site-page-shell"
import { educationImages } from "@/lib/site-data"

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
  BookOpenCheck,
  Building2,
  FileText,
  Users,
  ShieldCheck,
]

export default function AboutPage() {
  return (
    <SitePageShell
      mainClassName="site-surface"
      headerClassName="premium-hero"
      headerInnerClassName="min-h-[720px] pb-16 pt-32 md:pt-36"
      headerProps={{ logoVariant: "grid" }}
      headerContent={
        <Container className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr]">
          <div data-reveal>
            <span className="eyebrow">Về Việt Tinh Nguyên</span>
            <h1 className="mt-6 max-w-4xl text-[44px] font-black leading-[1.04] text-vtn-dark md:text-[72px]">
              Đồng hành cùng người học trong từng bước phát triển nghề nghiệp.
            </h1>
            <p className="mt-6 max-w-2xl text-base font-medium leading-8 text-vtn-dark/70">
              Việt Tinh Nguyên kết nối người học với các khóa bồi dưỡng ngắn hạn, chứng
              chỉ nghiệp vụ và hệ thống hỗ trợ hồ sơ rõ ràng, tận tâm.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ConsultButton className="magnetic-button group h-auto bg-vtn-blue text-white hover:bg-vtn-blue-deep">
                Nhận tư vấn
                <span className="button-orb bg-white/15 text-white">
                  <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
                </span>
              </ConsultButton>
              <Link href="/khoa-hoc" className="magnetic-button group bg-white text-vtn-blue ring-1 ring-vtn-blue/10 hover:bg-vtn-lavender">
                Xem khóa học
                <span className="button-orb bg-vtn-lime text-vtn-blue">
                  <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
                </span>
              </Link>
            </div>
          </div>
          <div className="bezel" data-reveal>
            <div className="bezel-core overflow-hidden">
              <Image
                src={educationImages.aboutCommunity}
                alt="Cộng đồng học viên cùng trao đổi"
                width={1100}
                height={820}
                priority
                unoptimized
                className="h-[520px] w-full object-cover"
              />
            </div>
          </div>
        </Container>
      }
    >
      <section className="py-24 md:py-32">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div data-reveal>
              <span className="eyebrow">Khát vọng</span>
              <h2 className="section-title mt-5">Xây dựng cộng đồng học tập rõ ràng và bền bỉ</h2>
              <p className="section-sub">
                Chúng tôi tin rằng người học cần một nơi vừa có thông tin đáng tin, vừa có
                người hướng dẫn cụ thể khi chuẩn bị hồ sơ, lịch học và chứng chỉ.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                "Tư vấn đúng nhu cầu hồ sơ",
                "Lịch học phù hợp người đi làm",
                "Đồng hành trong suốt khóa học",
                "Thông tin chứng chỉ minh bạch",
              ].map((item, index) => (
                <div key={item} className="bezel" data-reveal style={{ transitionDelay: `${index * 70}ms` }}>
                  <div className="bezel-core p-5">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-blue">
                      <BadgeCheck className="h-5 w-5" strokeWidth={1.45} />
                    </span>
                    <p className="mt-5 text-lg font-black leading-snug text-vtn-dark">{item}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="py-24 md:py-32">
        <Container>
          <div className="grid gap-5 lg:grid-cols-[1fr_0.72fr]">
            <div className="bezel" data-reveal>
              <div className="bezel-core overflow-hidden">
                <Image
                  src={educationImages.aboutOnline}
                  alt="Học trực tuyến và hỗ trợ tài liệu"
                  width={1000}
                  height={1000}
                  unoptimized
                  className="h-[560px] w-full object-cover"
                />
              </div>
            </div>
            <div className="grid gap-5">
              <div className="bezel blue-bezel" data-reveal>
                <div className="bezel-core p-7">
                  <span className="eyebrow bg-white/10 text-vtn-lime">Hệ sinh thái hỗ trợ</span>
                  <h2 className="mt-5 text-3xl font-black leading-tight text-white">
                    Nhiều khóa học từ đối tác uy tín, phục vụ nhu cầu thực tế.
                  </h2>
                  <div className="mt-7 grid grid-cols-4 gap-3">
                    {iconRows.map((Icon, index) => (
                      <span key={index} className="grid h-12 w-12 place-items-center rounded-full bg-white/10 text-vtn-lime">
                        <Icon className="h-5 w-5" strokeWidth={1.35} />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="bezel" data-reveal>
                <div className="bezel-core p-7">
                  <h2 className="text-2xl font-black leading-tight text-vtn-blue">Hợp tác tuyển sinh</h2>
                  <p className="mt-5 text-sm font-medium leading-7 text-vtn-dark/70">
                    Việt Tinh Nguyên đồng hành cùng các đơn vị đào tạo, cộng tác viên và đối
                    tác tuyển sinh để đưa thông tin khóa học đến đúng người học, đúng nhu cầu.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-24 md:py-32">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div data-reveal>
              <span className="eyebrow">Niềm tin vận hành</span>
              <p className="mt-6 text-[28px] font-black leading-tight text-vtn-dark md:text-[44px]">
                Vì có những chuyên gia, tổ chức và người học chỉ cần một cây cầu rõ ràng hơn để đến gần nhau.
              </p>
              <p className="mt-6 text-base font-medium leading-8 text-vtn-dark/65">
                Chúng tôi muốn việc học chứng chỉ trở nên ít rào cản hơn: dễ hiểu, dễ chuẩn bị,
                có người theo sát và có kết quả cụ thể.
              </p>
              <div className="mt-8 flex gap-3 text-vtn-blue">
                <a className="grid h-10 w-10 place-items-center rounded-full bg-vtn-blue text-white motion-smooth hover:-translate-y-1 hover:bg-vtn-blue-deep" href="https://www.facebook.com/vietinhnguyen" target="_blank" rel="noopener noreferrer" aria-label="Facebook Việt Tinh Nguyên">
                  <FacebookIcon className="h-4 w-4" strokeWidth={1.45} />
                </a>
                <a className="grid h-10 w-10 place-items-center rounded-full bg-vtn-blue text-white motion-smooth hover:-translate-y-1 hover:bg-vtn-blue-deep" href="https://www.viettinhnguyen.vn" target="_blank" rel="noopener noreferrer" aria-label="Website Việt Tinh Nguyên">
                  <GlobeIcon className="h-4 w-4" strokeWidth={1.45} />
                </a>
              </div>
            </div>
            <div className="bezel" data-reveal>
              <div className="bezel-core overflow-hidden">
                <Image
                  src={educationImages.aboutCertificate}
                  alt="Tài liệu và chứng chỉ học tập"
                  width={1000}
                  height={820}
                  unoptimized
                  className="h-[520px] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
