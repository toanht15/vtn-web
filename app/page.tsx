"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  MessageCircle,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { useChatModal } from "@/components/site/chat-modal"
import { BlogPostModal } from "@/components/site/blog-post-modal"
import type { BlogPost } from "@/lib/types"
import { courseCategories, newsPosts, offers, partnerBadges, processSteps, siteImages } from "@/lib/site-data"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
const newsTabs = ["Mới nhất", "Sự kiện", "Ưu đãi", "Tin tức"]
const stats = [
  { label: "Đối tác liên kết", value: 15, icon: Users },
  { label: "Khoá học đang mở", value: 54, icon: GraduationCap },
  { label: "Khoá học đã tổ chức", value: 500, icon: Award },
]

function useCountdown(durationMs: number) {
  const [value, setValue] = useState("24:00:00")

  useEffect(() => {
    const target = Date.now() + durationMs
    const tick = () => {
      const diff = Math.max(0, target - Date.now())
      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setValue(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`)
    }
    tick()
    const interval = window.setInterval(tick, 1000)
    return () => window.clearInterval(interval)
  }, [durationMs])

  return value
}

function StatCounter({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const el = ref.current
    if (!el || !("IntersectionObserver" in window)) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let done = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || done) return
        done = true
        let current = 0
        const duration = value > 100 ? 1800 : 1200
        const step = value / (duration / 16)
        const timer = window.setInterval(() => {
          current = Math.min(value, current + step)
          setShown(Math.floor(current))
          if (current >= value) window.clearInterval(timer)
        }, 16)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [value])

  return <div ref={ref}>+{shown}</div>
}

export default function HomePage() {
  const { openModal } = useConsultModal()
  const { openChat } = useChatModal()
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null)
  const countdown = useCountdown(24 * 60 * 60 * 1000)
  const [category, setCategory] = useState(0)
  const [university, setUniversity] = useState(0)
  const [newsTab, setNewsTab] = useState(0)

  const filteredNews = useMemo(() => {
    const tab = newsTabs[newsTab]
    return tab === "Mới nhất" ? newsPosts : newsPosts.filter((post) => post.tag === tab)
  }, [newsTab])

  const activeCategory = courseCategories[category]?.label ?? courseCategories[0].label

  return (
    <SitePageShell
      headerClassName="relative min-h-[720px] overflow-hidden bg-slate-950 text-white"
      headerInnerClassName="relative z-10"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerBackground={
        <>
          <img src={siteImages.hero.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(15,23,42,.94)_0%,rgba(15,23,42,.78)_44%,rgba(15,23,42,.36)_100%)]" />
          <button
            type="button"
            className="absolute bottom-8 left-1/2 z-20 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
            onClick={() => document.getElementById("partners")?.scrollIntoView()}
            aria-label="Cuộn tới đối tác"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        </>
      }
      headerContent={
        <Container className="grid gap-10 pb-20 pt-14 lg:grid-cols-[1.04fr_.96fr] lg:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow border-white/15 bg-white/10 text-white backdrop-blur">
              <ShieldCheck className="h-4 w-4" />
              Chứng chỉ nghiệp vụ từ đối tác đào tạo uy tín
            </span>
            <h1 className="mt-6 text-[42px] font-black leading-[1.08] text-white sm:text-[56px] lg:text-[64px]">
              Lộ trình bồi dưỡng rõ ràng cho hồ sơ nghề nghiệp của bạn.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-white/75">
              Việt Tinh Nguyên giúp học viên chọn đúng khóa, theo sát lịch học online và
              hoàn thiện chứng chỉ với đội ngũ tư vấn phản hồi nhanh, dễ hiểu.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button className="btn-primary h-auto" onClick={openModal}>
                Nhận tư vấn khóa học
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button asChild className="btn-secondary h-auto border-white/25 bg-white/10 text-white hover:bg-white/20">
                <Link href="/khoa-hoc">Xem khóa học</Link>
              </Button>
            </div>
            <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-lg border border-white/15 bg-white/10 p-4 backdrop-blur">
                  <div className="text-2xl font-black text-white">+{stat.value}</div>
                  <div className="mt-1 text-xs font-semibold leading-5 text-white/65">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <Card className="surface-card overflow-hidden border-white/10 bg-white text-slate-950 shadow-2xl">
            <div className="grid gap-4 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-black uppercase text-vtn-purple">Tìm khóa phù hợp</span>
                  <h2 className="mt-2 text-2xl font-black leading-tight text-slate-950">Bạn muốn học chứng chỉ gì?</h2>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lime-100 text-vtn-purple">
                  <Search className="h-5 w-5" />
                </span>
              </div>
              <button
                type="button"
                onClick={openChat}
                className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 text-left transition hover:border-vtn-purple/40 hover:bg-white"
              >
                <Input
                  className="min-h-0 border-0 bg-transparent px-0 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:ring-0"
                  placeholder="Nhập nhu cầu học, chứng chỉ, lịch khai giảng..."
                  readOnly
                />
                <MessageCircle className="h-5 w-5 shrink-0 text-vtn-purple" />
              </button>
              <div className="grid gap-3 sm:grid-cols-2">
                {["Học online buổi tối", "Hồ sơ chứng chỉ", "Lịch khai giảng gần nhất", "Ưu đãi nhóm"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={openChat}
                    className="min-h-11 rounded-lg border border-slate-200 px-3 text-left text-sm font-bold text-slate-700 transition hover:border-vtn-purple/40 hover:bg-slate-50"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </Container>
      }
    >
      <section id="partners" className="overflow-hidden bg-white py-10">
        <h2 className="section-title text-[24px]">Đối tác uy tín</h2>
        <div className="mt-7 overflow-hidden">
          <div className="marquee-track flex w-max items-center gap-4 [animation:marquee_32s_linear_infinite] will-change-transform sm:gap-6">
            {[...partnerBadges, ...partnerBadges, ...partnerBadges].map((partner, index) => {
              const i = index % partnerBadges.length
              return (
                <div key={index} className="contents">
                  <span
                    className="shrink-0 rounded-full"
                    style={{
                      width: i % 2 ? 14 : 10,
                      height: i % 2 ? 14 : 10,
                      background: i % 3 === 0 ? "#d4f500" : i % 3 === 1 ? "#ef493d" : "#5142f3",
                    }}
                  />
                  <span
                    className="partner-badge grid shrink-0 place-items-center whitespace-pre-line rounded-full border-[3px] border-white text-center font-black leading-tight text-white shadow-[0_8px_28px_rgba(15,23,42,.16)]"
                    style={{
                      background: partner.background,
                      "--partner-size": `${partner.size}px`,
                      "--partner-font": `${partner.fontSize}px`,
                    } as CSSProperties}
                  >
                    {partner.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section-band">
        <h2 className="section-title">Khám phá các khoá học</h2>
        <p className="section-sub">
          Chọn nhanh nhóm khóa, đơn vị cấp chứng chỉ và nhận tư vấn lịch học phù hợp
          với hồ sơ hiện tại của bạn.
        </p>
        <Container className="mt-9">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
            {courseCategories.map((item, index) => (
              <button
                key={item.label}
                type="button"
                data-active={category === index}
                className="pill-tab shrink-0"
                onClick={() => setCategory(index)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <Card className="surface-card mt-6 grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap gap-2">
                {universities.map((item, index) => (
                  <button
                    key={item}
                    type="button"
                    data-active={university === index}
                    className="pill-tab"
                    onClick={() => setUniversity(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="mt-8">
                <span className="eyebrow">
                  <BookOpen className="h-4 w-4" />
                  {activeCategory}
                </span>
                <h3 className="mt-4 max-w-2xl text-3xl font-black leading-tight text-slate-950">
                  Nghiệp vụ Văn thư - Lưu trữ (Khóa 29)
                </h3>
                <div className="mt-5 grid gap-4 text-sm leading-7 text-slate-600 sm:grid-cols-2">
                  <p>
                    <strong className="text-slate-950">Giảng viên:</strong> ThS. Hoàng Quang Trường,
                    ThS. Lê Thị Thái, ThS. Nguyễn Trọng Tín.
                  </p>
                  <p>
                    <strong className="text-slate-950">Thời gian:</strong> 05/2026 - 07/2026, học
                    cuối tuần hoặc buổi tối theo lịch lớp.
                  </p>
                  <p>
                    <strong className="text-slate-950">Hình thức:</strong> Online qua Google Meet,
                    có hỗ trợ học vụ và tài liệu trước buổi học.
                  </p>
                  <p>
                    <strong className="text-slate-950">Chứng chỉ:</strong> Có giá trị sử dụng toàn
                    quốc theo quy định của đơn vị đào tạo.
                  </p>
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Button className="btn-primary h-auto" onClick={openModal}>
                    Nhận tư vấn ngay
                  </Button>
                  <div className="rounded-full bg-red-50 px-4 py-2 text-xs font-black text-vtn-red">
                    Còn {countdown} để giữ ưu đãi tư vấn sớm
                  </div>
                </div>
              </div>
            </div>
            <div className="relative min-h-[320px] overflow-hidden bg-slate-100">
              <img src={siteImages.coursePreview.src} alt={siteImages.coursePreview.alt} className="h-full w-full object-cover" />
            </div>
          </Card>
        </Container>
      </section>

      <section className="section-band bg-white">
        <h2 className="section-title">Hôm nay có gì mới?</h2>
        <div className="no-scrollbar mt-7 flex justify-start gap-2 overflow-x-auto px-4 sm:justify-center">
          {newsTabs.map((tab, index) => (
            <button
              key={tab}
              type="button"
              data-active={newsTab === index}
              className="pill-tab shrink-0"
              onClick={() => setNewsTab(index)}
            >
              {tab}
            </button>
          ))}
        </div>
        <Container className="relative mt-9">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.slice(0, 6).map((post) => (
              <button
                key={post.title}
                type="button"
                className="soft-card group overflow-hidden text-left"
                onClick={() => setSelectedPost(post)}
              >
                {post.image ? (
                  <img src={post.image.src} alt={post.image.alt} className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]" />
                ) : null}
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-black text-vtn-purple">{post.meta}</span>
                    {post.tag ? (
                      <span className="rounded-full bg-lime-100 px-3 py-1 text-[11px] font-black text-vtn-purple">
                        {post.tag}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-3 min-h-[54px] text-base font-black leading-snug text-slate-950">{post.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{post.excerpt}</p>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-9 text-center">
            <Button asChild className="btn-secondary h-auto">
              <Link href="/blog">Xem thêm bài viết</Link>
            </Button>
          </div>
        </Container>
      </section>

      <section className="section-band">
        <h2 className="section-title">Ưu đãi đang chạy</h2>
        <p className="section-sub">Các gói ưu đãi được cập nhật theo lịch khai giảng và số lượng học viên từng lớp.</p>
        <Container className="mt-9">
          <div className="grid gap-5 md:grid-cols-[1.4fr_1fr_1fr]">
            {offers.map((offer, index) => (
              <OfferCard
                key={offer.title}
                title={offer.title}
                image={offer.image}
                meta={offer.meta}
                tag={offer.tag}
                href="/khoa-hoc"
                variant={index === 0 ? "feature" : "default"}
              />
            ))}
          </div>
        </Container>
      </section>

      <section className="section-dark section-band">
        <h2 className="section-title">500+ học viên chọn Việt Tinh Nguyên</h2>
        <p className="section-sub text-white/70">
          Những con số này phản ánh cách chúng tôi ưu tiên tư vấn rõ ràng, lịch học linh hoạt và hỗ trợ học viên đến cuối khóa.
        </p>
        <div className="mx-auto mt-10 grid max-w-4xl gap-4 px-4 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="rounded-lg border border-white/10 bg-white/10 p-6 text-center">
                <Icon className="mx-auto h-9 w-9 text-vtn-lime" strokeWidth={1.8} />
                <div className="mt-4 text-4xl font-black text-white">
                  <StatCounter value={stat.value} />
                </div>
                <div className="mt-2 text-sm font-semibold text-white/60">{stat.label}</div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="section-band overflow-hidden bg-white">
        <h2 className="section-title">Đăng ký dễ dàng, học tập an tâm</h2>
        <p className="section-sub">Một quy trình ngắn, rõ việc cần làm và có người theo sát ở từng bước.</p>
        <Container className="mt-9">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((item, index) => (
              <Card key={item.label} className="soft-card overflow-hidden">
                <div className="relative h-44">
                  <img src={item.image.src} alt={item.image.alt} className="h-full w-full object-cover" />
                  <span className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white text-sm font-black text-vtn-purple shadow-sm">
                    {index + 1}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-vtn-purple">
                    {index === 0 ? <CheckCircle2 className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}
                    <h3 className="text-base font-black text-slate-950">{item.label}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </SitePageShell>
  )
}
