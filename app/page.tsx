"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { Award, ChevronDown, ChevronRight, ChevronUp, GraduationCap, PhoneCall, Search, Shield, Users } from "lucide-react"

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
import { courseCategories, newsPosts, offers, partnerBadges } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
const newsTabs = ["Mới nhất", "Sự kiện", "Ưu đãi", "Tin tức"]

const whyItems = [
  {
    icon: Shield,
    title: "Chứng chỉ chuẩn Bộ GD&ĐT",
    desc: "Tất cả chứng chỉ do các trường Đại học uy tín cấp, được Bộ Giáo dục và Đào tạo công nhận, có giá trị toàn quốc và sử dụng vĩnh viễn.",
    accent: "#5142f3",
  },
  {
    icon: GraduationCap,
    title: "Học linh hoạt, không lo lịch",
    desc: "14 buổi học trực tuyến, lịch học cuối tuần hoặc buổi tối, không ảnh hưởng đến công việc chính. Học ở đâu cũng được.",
    accent: "#0d9488",
  },
  {
    icon: Users,
    title: "Hỗ trợ tận tâm suốt khoá",
    desc: "Đội ngũ tư vấn phản hồi trong 2 giờ, hỗ trợ hoàn thiện hồ sơ từ ngày đăng ký đến khi nhận chứng chỉ.",
    accent: "#ef493d",
  },
]

const registrationSteps = [
  { num: "01", label: "Đăng ký trực tuyến", desc: "Điền form hoặc liên hệ hotline tư vấn" },
  { num: "02", label: "Nộp hồ sơ", desc: "Gửi tài liệu theo hướng dẫn của trung tâm" },
  { num: "03", label: "Tham gia học", desc: "14 buổi trực tuyến, lịch linh hoạt cuối tuần" },
  { num: "04", label: "Nhận chứng chỉ", desc: "Chứng chỉ chuẩn Bộ GD&ĐT, có giá trị toàn quốc" },
]

function useCountdown(targetDate: string) {
  const [value, setValue] = useState("00:00:00")

  useEffect(() => {
    const target = new Date(targetDate).getTime()
    const tick = () => {
      const diff = Math.max(0, target - Date.now())
      const h = Math.floor(diff / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setValue(
        `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
      )
    }
    tick()
    const interval = window.setInterval(tick, 1000)
    return () => window.clearInterval(interval)
  }, [targetDate])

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

  return <div ref={ref}>{shown}+</div>
}

export default function HomePage() {
  const { openModal } = useConsultModal()
  const { openChat } = useChatModal()
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null)
  const countdownTarget = useRef(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString())
  const countdown = useCountdown(countdownTarget.current)
  const [sidebar, setSidebar] = useState(0)
  const [sidebarOffset, setSidebarOffset] = useState(0)
  const SIDEBAR_VISIBLE = 6
  const [university, setUniversity] = useState(0)
  const [newsTab, setNewsTab] = useState(0)

  const filteredNews = useMemo(() => {
    const tab = newsTabs[newsTab]
    return tab === "Mới nhất" ? newsPosts : newsPosts.filter((post) => post.tag === tab)
  }, [newsTab])

  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-purple"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerBackground={
        <>
          {/* Dot grid texture */}
          <div className="hero-dots absolute inset-0" />
          {/* Lime aurora glow top-right */}
          <div className="pointer-events-none absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full bg-vtn-lime/20 blur-[90px]" />
          {/* Subtle warm glow bottom-left */}
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-white/10 blur-[80px]" />
          {/* Decorative rings */}
          <div className="pointer-events-none absolute -bottom-40 right-[15%] h-[480px] w-[480px] rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -bottom-52 right-[12%] h-[600px] w-[600px] rounded-full border border-white/[0.04]" />
        </>
      }
      headerContent={
        <div className="relative flex flex-col items-center pb-16 pt-3 text-center text-white">
          {/* Trust badge */}
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-1.5 text-[11px] font-bold backdrop-blur-sm">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-vtn-lime" />
            Chứng chỉ được cấp bởi Bộ GD&amp;ĐT · Giá trị toàn quốc
          </span>

          {/* Main headline */}
          <h1 className="mt-5 max-w-2xl px-4 text-[clamp(30px,5.5vw,56px)] font-black leading-[1.1] tracking-tight">
            Bồi dưỡng nghiệp vụ
            <br />
            <span className="text-vtn-lime">hoàn thiện hồ sơ</span>
          </h1>

          {/* Sub headline */}
          <p className="mx-auto mt-5 max-w-[460px] px-6 text-[15px] leading-7 text-white/80">
            Khóa học chứng chỉ nghiệp vụ từ các trường Đại học uy tín. Học trực tuyến linh hoạt,
            hỗ trợ tận tâm từ đầu đến khi nhận chứng chỉ.
          </p>

          {/* CTA buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 px-4">
            <button className="btn-lime px-8 py-3 text-[13px]" onClick={openModal}>
              Nhận tư vấn miễn phí
            </button>
            <a href="/khoa-hoc" className="btn-outline-white">
              Khám phá khóa học
            </a>
          </div>

          {/* Search bar */}
          <div className="mx-auto mt-7 flex w-full max-w-[500px] items-center gap-2 rounded-full border border-white/20 bg-white/12 px-4 py-2 backdrop-blur-sm">
            <Search className="h-4 w-4 shrink-0 text-white/50" />
            <Input
              className="h-8 min-w-0 border-0 bg-transparent px-1 text-sm text-white placeholder:text-white/45 focus-visible:ring-0"
              placeholder="Tìm khóa học (văn thư, sư phạm, kế toán...)"
            />
            <button
              className="shrink-0 rounded-full bg-vtn-lime px-4 py-1.5 text-[12px] font-black text-vtn-dark transition hover:bg-[#c8ee00]"
              onClick={openChat}
            >
              Tìm
            </button>
          </div>

          {/* Stats row */}
          <div className="mt-10 flex flex-wrap justify-center gap-10 px-4">
            {[
              { value: "500+", label: "Khóa đã tổ chức" },
              { value: "54", label: "Khóa học đang mở" },
              { value: "15+", label: "Đối tác đại học" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-black text-vtn-lime">{s.value}</div>
                <div className="mt-0.5 text-[11px] font-medium text-white/60">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Scroll cue */}
          <button
            className="mt-10 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            onClick={() => document.getElementById("partners")?.scrollIntoView({ behavior: "smooth" })}
            aria-label="Cuộn tới đối tác"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      }
    >
      {/* ── Partners ── */}
      <section id="partners" className="overflow-hidden border-b border-[#ece9ff] bg-white py-10">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-vtn-dark/40">
          Hợp tác với các trường đại học uy tín
        </p>
        <div className="mt-5 overflow-hidden">
          <div className="marquee-track flex w-max items-center gap-3 [animation:marquee_30s_linear_infinite] will-change-transform sm:gap-5">
            {[...partnerBadges, ...partnerBadges, ...partnerBadges].map((partner, index) => {
              const i = index % partnerBadges.length
              return (
                <div key={index} className="contents">
                  <span
                    className="shrink-0 rounded-full"
                    style={{
                      width: i % 2 ? 18 : 14,
                      height: i % 2 ? 18 : 14,
                      background: i % 3 === 0 ? "#d4f500" : i % 3 === 1 ? "#ef493d" : "#5142f3",
                    }}
                  />
                  <span
                    className="partner-badge grid shrink-0 place-items-center whitespace-pre-line rounded-full border-[3px] border-white text-center font-black leading-tight text-white shadow-[0_3px_16px_rgba(0,0,0,.18)]"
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

      {/* ── Course Discovery ── */}
      <section className="py-14">
        <h2 className="section-title">Khám phá các khoá học</h2>
        <p className="section-sub">
          Các lớp bồi dưỡng chứng chỉ nghiệp vụ được cung cấp từ nhiều trường Đại học,
          cao đẳng uy tín trên cả nước
        </p>
        <Container className="mt-8 max-w-5xl">
          <div className="grid gap-5 lg:grid-cols-[196px_1fr]">
            {/* Sidebar */}
            <aside className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8e4ff] bg-white shadow-[0_2px_16px_rgba(81,66,243,.07)]">
              <button
                className="grid w-full shrink-0 place-items-center p-2 text-vtn-purple hover:bg-vtn-purple/5 disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.max(0, v - 1))}
                disabled={sidebarOffset === 0}
              >
                <ChevronUp className="h-5 w-5" />
              </button>
              <div className="flex-1">
                {courseCategories.slice(sidebarOffset, sidebarOffset + SIDEBAR_VISIBLE).map((category, index) => {
                  const globalIndex = sidebarOffset + index
                  const isActive = sidebar === globalIndex
                  return (
                    <button
                      key={category.label}
                      className={cn(
                        "w-full border-t border-[#ede9ff] px-4 py-3 text-left text-[12.5px] font-bold leading-snug transition",
                        isActive
                          ? "bg-vtn-purple/10 text-vtn-purple"
                          : "text-vtn-dark/60 hover:bg-gray-50 hover:text-vtn-dark",
                      )}
                      onClick={() => setSidebar(globalIndex)}
                    >
                      {isActive && (
                        <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-vtn-purple align-middle" />
                      )}
                      {category.label}
                    </button>
                  )
                })}
              </div>
              <button
                className="mt-auto grid w-full shrink-0 place-items-center border-t border-[#ede9ff] p-2 text-vtn-purple hover:bg-vtn-purple/5 disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.min(courseCategories.length - SIDEBAR_VISIBLE, v + 1))}
                disabled={sidebarOffset >= courseCategories.length - SIDEBAR_VISIBLE}
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </aside>

            {/* Course card */}
            <Card className="min-w-0 overflow-hidden rounded-2xl border-0 shadow-[0_8px_40px_rgba(81,66,243,.16)]">
              <div className="no-scrollbar flex gap-2 overflow-x-auto bg-vtn-purple p-2">
                {universities.map((item, index) => (
                  <button
                    key={item}
                    className={cn(
                      "max-w-[210px] shrink-0 rounded-full px-4 py-2 text-xs font-black text-white/65 transition hover:text-white",
                      university === index && "bg-white/20 text-white",
                    )}
                    onClick={() => setUniversity(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="grid min-w-0 gap-6 bg-vtn-purple p-6 text-white md:grid-cols-[minmax(0,1fr)_260px]">
                <div>
                  <h3 className="text-lg font-black leading-snug text-white">
                    Nghiệp vụ Văn thư - Lưu trữ (Khóa 29)
                  </h3>
                  <div className="mt-4 space-y-1 text-sm leading-7 text-white/85">
                    <p><strong>Giảng viên:</strong> ThS. Hoàng Quang Trường, ThS. Lê Thị Thái, ThS. Nguyễn Trọng Tín</p>
                    <p><strong>Thời gian:</strong> 05/2026 - 07/2026 | Cuối tuần thứ 2, 3 · 4 tiếng/buổi</p>
                    <p><strong>Chứng chỉ:</strong> Bộ Giáo dục và Đào tạo cấp, có giá trị toàn quốc</p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button className="btn-lime h-auto text-[12px]" onClick={openModal}>NHẬN TƯ VẤN NGAY</button>
                    <div className="text-xs text-white/75">
                      <span>Thời gian đăng ký còn lại</span>
                      <span className="ml-3 rounded-full bg-vtn-red px-3 py-1 font-black">
                        {countdown}
                      </span>
                    </div>
                  </div>
                </div>
                <img
                  src="https://picsum.photos/seed/course-preview/520/420"
                  alt="Hình ảnh khoá học"
                  className="min-h-[200px] w-full rounded-xl object-cover"
                />
              </div>
            </Card>
          </div>
        </Container>
      </section>

      {/* ── Why VTN ── */}
      <section className="bg-vtn-lavender py-14">
        <h2 className="section-title">Tại sao chọn Việt Tinh Nguyên?</h2>
        <p className="section-sub">
          Hơn 10 năm kinh nghiệm đào tạo, đồng hành cùng hàng nghìn học viên trên cả nước
        </p>
        <Container className="mt-10 max-w-5xl">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {whyItems.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="feature-card">
                  <div
                    className="grid h-12 w-12 place-items-center rounded-xl text-white"
                    style={{ backgroundColor: item.accent }}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <h3 className="mt-5 text-[15px] font-black text-vtn-dark">{item.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-6 text-vtn-dark/60">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      {/* ── News ── */}
      <section className="bg-white py-14">
        <h2 className="section-title">Hôm nay có gì mới?</h2>
        <div className="no-scrollbar mt-6 flex justify-start gap-2 overflow-x-auto px-4 sm:justify-center">
          {newsTabs.map((tab, index) => (
            <button
              key={tab}
              className={cn(
                "rounded-full border border-vtn-purple px-4 py-2 text-xs font-bold text-vtn-purple transition hover:bg-vtn-purple/10",
                newsTab === index && "bg-vtn-purple text-white hover:bg-vtn-purple",
              )}
              onClick={() => setNewsTab(index)}
            >
              {tab}
            </button>
          ))}
        </div>
        <Container className="relative mt-8 max-w-5xl">
          <div className="grid min-w-0 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.slice(0, 6).map((post, index) => (
              <div
                key={`${post.title}-${index}`}
                className="news-card"
                onClick={() => setSelectedPost(post)}
              >
                <div className="relative overflow-hidden">
                  <img
                    src={`https://picsum.photos/seed/news${index + 1}/600/300`}
                    alt=""
                    className="h-44 w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-vtn-purple px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    {post.tag}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="line-clamp-2 text-[13.5px] font-black leading-snug text-vtn-dark">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[12px] leading-5 text-vtn-dark/60">
                    {post.excerpt}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                    <span className="text-[11px] text-vtn-dark/40">{post.meta}</span>
                    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-vtn-purple">
                      Đọc thêm <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button className="btn-red h-auto">Xem thêm bài viết</Button>
          </div>
        </Container>
      </section>

      {/* ── Offers ── */}
      <section className="bg-vtn-lavender py-14">
        <h2 className="section-title">Ưu đãi đang chạy</h2>
        <Container className="mt-8 max-w-5xl">
          <div className="grid gap-5 md:grid-cols-[1.6fr_1fr_1fr]">
            {offers.map((offer, index) => (
              <OfferCard key={index} title={offer.title} imageUrl={offer.imageUrl} />
            ))}
          </div>
        </Container>
      </section>

      {/* ── Stats ── */}
      <section className="section-dark py-16">
        <h2 className="section-title">500+ học viên chọn Việt Tinh Nguyên</h2>
        <p className="mx-auto mt-3 max-w-sm px-4 text-center text-sm text-white/55">
          Những con số phản ánh cam kết đồng hành cùng học viên của chúng tôi
        </p>
        <div className="mx-auto mt-10 grid max-w-3xl gap-8 px-4 sm:grid-cols-3">
          {[
            { label: "Đối tác liên kết", value: 15, icon: Users },
            { label: "Khoá học hiện có", value: 54, icon: GraduationCap },
            { label: "Khoá học đã diễn ra", value: 500, icon: Award },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="text-center">
                <div className="relative mx-auto grid h-20 w-20 place-items-center">
                  <div className="absolute h-16 w-16 rounded-full bg-vtn-lime/20" />
                  <Icon className="relative h-10 w-10 text-vtn-lime" strokeWidth={1.5} />
                </div>
                <div className="mt-3 text-4xl font-black text-white">
                  <StatCounter value={stat.value} />
                </div>
                <div className="mt-1.5 text-xs font-semibold text-white/50">{stat.label}</div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── Registration Steps ── */}
      <section className="bg-white py-16">
        <h2 className="section-title">Đăng ký dễ dàng, học tập an tâm</h2>
        <p className="section-sub">Quy trình 4 bước đơn giản từ khi đăng ký đến khi nhận chứng chỉ</p>
        <Container className="mt-12 max-w-4xl">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {registrationSteps.map((step, i) => (
              <div key={step.num} className="relative text-center">
                {i < 3 && (
                  <div className="absolute left-[calc(50%+2.5rem)] top-7 hidden h-px w-[calc(100%-5rem)] bg-vtn-purple/20 md:block" />
                )}
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-vtn-purple text-xl font-black text-white shadow-[0_4px_18px_rgba(81,66,243,.35)]">
                  {step.num}
                </div>
                <h3 className="mt-3.5 text-[13px] font-black text-vtn-dark">{step.label}</h3>
                <p className="mt-1.5 text-[12px] leading-5 text-vtn-dark/55">{step.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── CTA Banner ── */}
      <section className="relative overflow-hidden bg-vtn-purple py-16">
        <div className="hero-dots absolute inset-0" />
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-vtn-lime/25 blur-[70px]" />
        <Container className="relative text-center text-white">
          <h2 className="text-[clamp(22px,3.5vw,36px)] font-black leading-tight tracking-tight">
            Bắt đầu hành trình học tập ngay hôm nay
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-7 text-white/70">
            Đăng ký tư vấn miễn phí — đội ngũ tư vấn sẽ liên hệ trong 24 giờ để
            giúp bạn chọn khóa học phù hợp nhất.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button className="btn-lime px-8 py-3 text-[13px]" onClick={openModal}>
              Nhận tư vấn miễn phí
            </button>
            <a href="tel:0382602840" className="btn-outline-white">
              <PhoneCall className="h-4 w-4" />
              0382.602.840
            </a>
          </div>
        </Container>
      </section>

      <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </SitePageShell>
  )
}
