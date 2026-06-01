"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Calendar,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Headphones,
  MonitorPlay,
  Search,
  Star,
  UserCheck,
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
import { courseCategories, newsPosts, offers, partnerBadges } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
const newsTabs = ["Mới nhất", "Sự kiện", "Ưu đãi", "Tin tức"]
const stats = [
  { label: "Đối tác liên kết", value: 15, icon: Users },
  { label: "Khoá học", value: 54, icon: GraduationCap },
  { label: "Khoá học đã diễn ra", value: 500, icon: Award },
]
const valueProps = [
  {
    icon: BadgeCheck,
    title: "Chứng chỉ chuẩn Bộ",
    desc: "Chứng chỉ do các trường đại học uy tín cấp, được Bộ GD&ĐT công nhận, giá trị toàn quốc.",
  },
  {
    icon: MonitorPlay,
    title: "Học online linh hoạt",
    desc: "Lớp học trực tuyến qua Google Meet, lịch học tối và cuối tuần, không ảnh hưởng công việc.",
  },
  {
    icon: UserCheck,
    title: "Giảng viên uy tín",
    desc: "Đội ngũ giảng viên là PGS, TS giàu kinh nghiệm thực tiễn và sư phạm.",
  },
  {
    icon: Headphones,
    title: "Hỗ trợ tận tâm",
    desc: "Tư vấn viên đồng hành từ lúc đăng ký đến khi nhận chứng chỉ, phản hồi trong 24 giờ.",
  },
]

function useCountdown(durationMs: number) {
  const [value, setValue] = useState("00:00:00")

  useEffect(() => {
    const target = Date.now() + durationMs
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
  const [sidebar, setSidebar] = useState(0)
  const [sidebarOffset, setSidebarOffset] = useState(0)
  const SIDEBAR_VISIBLE = 6
  const [university, setUniversity] = useState(0)
  const [newsTab, setNewsTab] = useState(0)
  const [slide, setSlide] = useState(0)
  const carouselRef = useRef<HTMLDivElement>(null)

  const filteredNews = useMemo(() => {
    const tab = newsTabs[newsTab]
    return tab === "Mới nhất" ? newsPosts : newsPosts.filter((post) => post.tag === tab)
  }, [newsTab])

  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-tint"
      headerBackground={
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-b from-vtn-tint to-white" />
          <div className="absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-vtn-blue/10 blur-3xl" />
          <div className="absolute -right-20 top-24 h-56 w-56 rounded-full bg-vtn-lime/40 blur-2xl" />
          <div className="absolute -left-16 top-48 h-44 w-44 rounded-full bg-vtn-blue/10 blur-2xl" />
        </div>
      }
      headerContent={
        <Container className="pb-16 pt-6 text-center sm:pb-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-vtn-blue/20 bg-white/70 px-4 py-1.5 text-xs font-bold text-vtn-blue backdrop-blur">
            <BadgeCheck className="h-4 w-4" />
            Chứng chỉ chuẩn Bộ &middot; Giá trị toàn quốc
          </span>
          <h1 className="mx-auto mt-5 max-w-3xl text-[clamp(32px,6vw,58px)] font-extrabold leading-[1.08] tracking-tight text-vtn-ink">
            Nâng tầm sự nghiệp với{" "}
            <span className="text-vtn-blue">chứng chỉ được công nhận</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-vtn-muted">
            Việt Tinh Nguyên cung cấp các khoá bồi dưỡng nghiệp vụ ngắn hạn từ những
            trường đại học uy tín. Học online linh hoạt, hỗ trợ tận tâm, đảm bảo đầu ra.
          </p>

          <div className="mx-auto mt-8 flex w-full max-w-xl items-center gap-2 rounded-full border border-vtn-line bg-white p-2 shadow-[var(--shadow-md)]">
            <Search className="ml-3 h-5 w-5 shrink-0 text-vtn-muted" aria-hidden="true" />
            <Input
              className="h-9 min-w-0 flex-1 border-0 bg-transparent px-1 text-sm text-vtn-ink placeholder:text-vtn-muted/70 focus-visible:ring-0"
              placeholder="Bạn muốn tìm khoá học nào?"
              aria-label="Tìm kiếm khoá học"
            />
            <Button className="h-10 shrink-0 rounded-full px-5" onClick={openChat}>
              Tìm kiếm
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button variant="lime" onClick={openModal}>
              Nhận tư vấn miễn phí
            </Button>
            <Button asChild variant="outline" className="h-11">
              <Link href="/khoa-hoc">
                Khám phá khoá học
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold text-vtn-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="flex">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-vtn-lime text-vtn-lime" />
                ))}
              </span>
              4.9/5 đánh giá
            </span>
            <span className="hidden h-4 w-px bg-vtn-line sm:block" />
            <span>500+ học viên đã hoàn thành</span>
            <span className="hidden h-4 w-px bg-vtn-line sm:block" />
            <span>15 đối tác đại học</span>
          </div>
        </Container>
      }
    >
      {/* Value propositions */}
      <section className="section pt-4">
        <Container>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {valueProps.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-vtn-line bg-white p-6 shadow-[var(--shadow-sm)] transition-shadow hover:shadow-[var(--shadow-md)]"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-vtn-tint text-vtn-blue">
                    <Icon className="h-6 w-6" strokeWidth={2} />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-vtn-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-vtn-muted">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      {/* Partners */}
      <section id="partners" className="overflow-hidden pb-4">
        <h2 className="section-title">
          Đối tác <span className="accent">uy tín</span>
        </h2>
        <p className="section-sub">
          Hợp tác cùng các trường đại học và đơn vị đào tạo hàng đầu cả nước.
        </p>
        <div className="mt-8 overflow-hidden">
          <div className="marquee-track flex w-max items-center gap-3 [animation:marquee_30s_linear_infinite] will-change-transform sm:gap-5">
            {[...partnerBadges, ...partnerBadges, ...partnerBadges].map((partner, index) => {
              const i = index % partnerBadges.length
              return (
                <div key={index} className="contents">
                  <span
                    className="shrink-0 rounded-full"
                    style={{
                      width: i % 2 ? 16 : 12,
                      height: i % 2 ? 16 : 12,
                      background: i % 3 === 0 ? "#d4f500" : i % 3 === 1 ? "#2563eb" : "#1e3a8a",
                    }}
                  />
                  <span
                    className="partner-badge grid shrink-0 place-items-center whitespace-pre-line rounded-full border-[3px] border-white text-center font-black leading-tight text-white shadow-[var(--shadow-md)]"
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

      {/* Course discovery */}
      <section className="section">
        <h2 className="section-title">
          Khám phá các <span className="accent">khoá học</span>
        </h2>
        <p className="section-sub">
          Cập nhật các khoá bồi dưỡng chứng chỉ mới nhất từ nhiều trường đại học,
          cao đẳng uy tín trên cả nước.
        </p>
        <Container className="mt-10 max-w-5xl">
          <div className="grid gap-5 lg:grid-cols-[210px_1fr]">
            <aside className="flex h-full flex-col overflow-hidden rounded-2xl border border-vtn-line bg-white shadow-[var(--shadow-sm)]">
              <button
                className="grid w-full shrink-0 place-items-center p-2 text-vtn-blue transition hover:bg-vtn-tint disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.max(0, v - 1))}
                disabled={sidebarOffset === 0}
                aria-label="Danh mục trước"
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
                        "flex w-full items-center gap-2 border-t border-vtn-line px-4 py-3 text-left text-[13px] font-semibold leading-snug transition",
                        isActive
                          ? "bg-vtn-tint text-vtn-blue"
                          : "text-vtn-muted hover:bg-vtn-tint/60 hover:text-vtn-ink",
                      )}
                      onClick={() => setSidebar(globalIndex)}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full transition",
                          isActive ? "bg-vtn-blue" : "bg-transparent",
                        )}
                      />
                      {category.label}
                    </button>
                  )
                })}
              </div>
              <button
                className="mt-auto grid w-full shrink-0 place-items-center border-t border-vtn-line p-2 text-vtn-blue transition hover:bg-vtn-tint disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.min(courseCategories.length - SIDEBAR_VISIBLE, v + 1))}
                disabled={sidebarOffset >= courseCategories.length - SIDEBAR_VISIBLE}
                aria-label="Danh mục tiếp theo"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </aside>

            <Card className="min-w-0 overflow-hidden rounded-2xl border border-vtn-line shadow-[var(--shadow-md)]">
              <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-white/10 bg-vtn-blue p-2">
                {universities.map((item, index) => (
                  <button
                    key={item}
                    className={cn(
                      "max-w-[230px] shrink-0 rounded-lg px-4 py-2 text-xs font-bold text-white/75 transition",
                      university === index ? "bg-white/20 text-white" : "hover:text-white",
                    )}
                    onClick={() => setUniversity(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="grid min-w-0 gap-6 bg-vtn-blue p-6 text-white md:grid-cols-[minmax(0,1fr)_260px]">
                <div>
                  <span className="inline-flex rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">
                    Đang tuyển sinh
                  </span>
                  <h3 className="mt-3 text-xl font-extrabold leading-snug text-white">
                    Nghiệp vụ Văn thư - Lưu trữ (Khóa 29)
                  </h3>
                  <ul className="mt-4 space-y-1.5 text-sm leading-6 text-white/85">
                    <li><strong className="font-semibold text-white">Giảng viên:</strong> ThS. Hoàng Quang Trường, ThS. Lê Thị Thái, ThS. Nguyễn Trọng Tín…</li>
                    <li><strong className="font-semibold text-white">Thời gian:</strong> 05/2026 - 07/2026 · Cuối tuần</li>
                    <li><strong className="font-semibold text-white">Đối tượng:</strong> Người công tác tại cơ quan, tổ chức hành chính sự nghiệp.</li>
                    <li><strong className="font-semibold text-white">Chứng chỉ:</strong> Bộ GD&amp;ĐT cấp, giá trị toàn quốc.</li>
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <Button variant="lime" onClick={openModal}>
                      Nhận tư vấn ngay
                    </Button>
                    <div className="text-xs text-white/80">
                      <span className="block">Thời gian đăng ký còn lại</span>
                      <span className="mt-1 inline-block rounded-md bg-vtn-red px-3 py-1 font-black tabular-nums text-white">
                        {countdown}
                      </span>
                    </div>
                  </div>
                </div>
                <img
                  src="https://picsum.photos/seed/course-preview/520/420"
                  alt="Lớp học Nghiệp vụ Văn thư - Lưu trữ"
                  className="min-h-[210px] w-full rounded-xl object-cover"
                  loading="lazy"
                />
              </div>
            </Card>
          </div>
        </Container>
      </section>

      {/* News */}
      <section className="section bg-white">
        <h2 className="section-title">
          Hôm nay có gì <span className="accent">mới?</span>
        </h2>
        <p className="section-sub">Tin tức, sự kiện và ưu đãi mới nhất từ Việt Tinh Nguyên.</p>
        <div className="no-scrollbar mt-8 flex justify-start gap-2 overflow-x-auto px-4 sm:justify-center">
          {newsTabs.map((tab, index) => (
            <button
              key={tab}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition",
                newsTab === index
                  ? "border-vtn-blue bg-vtn-blue text-white"
                  : "border-vtn-line text-vtn-muted hover:border-vtn-blue hover:text-vtn-blue",
              )}
              onClick={() => setNewsTab(index)}
            >
              {tab}
            </button>
          ))}
        </div>
        <Container className="relative mt-10 max-w-5xl">
          <div className="grid min-w-0 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.slice(0, 6).map((post, index) => (
              <Card
                key={`${post.title}-${index}`}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-vtn-line bg-white shadow-[var(--shadow-sm)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]"
                onClick={() => setSelectedPost(post)}
              >
                <div className="relative">
                  <img
                    src={`https://picsum.photos/seed/news${index + 1}/600/300`}
                    alt={post.title}
                    className="h-44 w-full object-cover"
                    loading="lazy"
                  />
                  {post.tag ? (
                    <span className="absolute left-3 top-3 rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark shadow-sm">
                      {post.tag}
                    </span>
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-1 flex-col p-5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-vtn-muted">
                    <Calendar className="h-3.5 w-3.5" />
                    {post.meta}
                  </span>
                  <h3 className="mt-2 line-clamp-2 text-[15px] font-bold leading-snug text-vtn-ink group-hover:text-vtn-blue">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-vtn-muted">{post.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-vtn-blue">
                    Đọc tiếp
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" className="h-11">
              <Link href="/blog">Xem tất cả tin tức</Link>
            </Button>
          </div>
        </Container>
      </section>

      {/* Offers */}
      <section className="section">
        <h2 className="section-title">
          Ưu đãi <span className="accent">đang chạy</span>
        </h2>
        <p className="section-sub">Đăng ký sớm để nhận mức học phí tốt nhất trong năm.</p>
        <Container className="mt-10 max-w-5xl">
          <div className="grid gap-5 md:grid-cols-[1.6fr_1fr_1fr]">
            {offers.map((offer, index) => (
              <OfferCard key={index} title={offer.title} imageUrl={offer.imageUrl} />
            ))}
          </div>
        </Container>
      </section>

      {/* Stats */}
      <section className="section-dark section">
        <h2 className="section-title">
          500+ học viên chọn <span className="accent">Việt Tinh Nguyên</span>
        </h2>
        <div className="mx-auto mt-12 grid max-w-3xl gap-7 px-4 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center"
              >
                <div className="relative mx-auto grid h-16 w-16 place-items-center">
                  <div className="absolute h-16 w-16 rounded-full bg-vtn-lime/15" />
                  <Icon className="relative h-9 w-9 text-vtn-lime" strokeWidth={1.8} />
                </div>
                <div className="mt-4 text-4xl font-black text-white">
                  <StatCounter value={stat.value} />
                </div>
                <div className="mt-1 text-sm font-semibold text-white/60">{stat.label}</div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Steps */}
      <section className="section overflow-hidden">
        <h2 className="section-title">
          Đăng ký dễ dàng, <span className="accent">học tập an tâm</span>
        </h2>
        <p className="section-sub">Bốn bước đơn giản để bắt đầu hành trình lấy chứng chỉ.</p>
        <div className="mx-auto mt-10 w-full max-w-4xl px-4">
          <div ref={carouselRef} className="no-scrollbar flex gap-5 overflow-x-auto scroll-smooth">
            {[
              { seed: "step1", label: "Đăng ký trực tuyến", step: "01" },
              { seed: "step2", label: "Nộp hồ sơ", step: "02" },
              { seed: "step3", label: "Tham gia học", step: "03" },
              { seed: "step4", label: "Nhận chứng chỉ", step: "04" },
            ].map((item) => (
              <div
                key={item.seed}
                className="relative h-[360px] w-[min(250px,_calc(100vw-4rem))] shrink-0 overflow-hidden rounded-2xl shadow-[var(--shadow-md)]"
              >
                <img
                  src={`https://picsum.photos/seed/${item.seed}/500/720`}
                  alt={item.label}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <span className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-vtn-lime text-sm font-black text-vtn-dark">
                  {item.step}
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-12">
                  <p className="text-sm font-bold text-white">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-6 flex justify-center gap-2">
          {[0, 1].map((dot) => (
            <button
              key={dot}
              className={cn("h-2.5 rounded-full bg-vtn-line transition-all", slide === dot ? "w-6 bg-vtn-blue" : "w-2.5")}
              onClick={() => {
                setSlide(dot)
                const container = carouselRef.current
                if (container) {
                  const card = container.children[dot] as HTMLElement
                  container.scrollTo({ left: card?.offsetLeft ?? 0, behavior: "smooth" })
                }
              }}
              aria-label={`Chuyển slide ${dot + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-4 pb-20">
        <Container>
          <div className="relative overflow-hidden rounded-[28px] bg-vtn-blue px-6 py-14 text-center text-white shadow-[var(--shadow-lg)]">
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-vtn-lime/20 blur-2xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-12 -left-8 h-44 w-44 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
            <h2 className="relative mx-auto max-w-2xl text-[clamp(24px,3.5vw,34px)] font-extrabold leading-tight">
              Sẵn sàng bắt đầu hành trình lấy chứng chỉ?
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm leading-7 text-white/85">
              Để lại thông tin, tư vấn viên của Việt Tinh Nguyên sẽ liên hệ và hỗ trợ bạn
              chọn khoá học phù hợp nhất.
            </p>
            <div className="relative mt-7 flex flex-wrap justify-center gap-3">
              <Button variant="lime" onClick={openModal}>
                Nhận tư vấn miễn phí
              </Button>
              <Button asChild variant="outline" className="h-11 border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                <Link href="/khoa-hoc">Xem danh mục khoá học</Link>
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </SitePageShell>
  )
}
