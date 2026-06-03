"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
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
import { courseCategories, newsPosts, offers, partnerBadges } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
const newsTabs = ["Mới nhất", "Sự kiện", "Ưu đãi", "Tin tức"]
const stats = [
  { label: "Đối tác liên kết", value: 15, icon: Users },
  { label: "Khoá học", value: 54, icon: GraduationCap },
  { label: "Khoá học đã diễn ra", value: 500, icon: Award },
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

  return <div ref={ref}>+{shown}</div>
}

export default function HomePage() {
  const { openModal } = useConsultModal()
  const { openChat } = useChatModal()
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null)
  const [countdownTarget] = useState(() => new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString())
  const countdown = useCountdown(countdownTarget)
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
      headerClassName="relative overflow-hidden bg-vtn-lavender"
      headerProps={{ logoVariant: "grid" }}
      headerBackground={
        <>
          <div className="absolute inset-x-0 top-0 h-32 bg-white/70" />
          <div className="absolute bottom-[-180px] right-[-120px] h-[360px] w-[360px] rounded-full bg-vtn-blue-soft/80" />
        </>
      }
      headerContent={
        <Container className="grid min-h-[520px] items-center gap-10 pb-14 pt-8 lg:grid-cols-[1.08fr_.92fr]">
          <div className="max-w-2xl">
            <p className="inline-flex rounded-md bg-white px-3 py-1 text-xs font-bold text-vtn-blue shadow-sm">
              Bồi dưỡng chứng chỉ cùng đối tác đào tạo uy tín
            </p>
            <h1 className="mt-5 text-[clamp(32px,5vw,58px)] font-black leading-[1.08] text-vtn-blue-ink">
              Chọn khóa học rõ điều kiện, đúng nhu cầu, có người hỗ trợ đến cuối lộ trình.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-vtn-muted">
              Việt Tinh Nguyên giúp học viên tìm khóa bồi dưỡng phù hợp, nắm trước lịch học,
              học phí, hồ sơ cần chuẩn bị và đơn vị cấp chứng chỉ.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button className="btn-lime h-auto" onClick={openModal}>
                Nhận tư vấn khóa phù hợp
              </Button>
              <Button variant="outline" className="h-auto rounded-lg border-vtn-border bg-white px-5 py-3 text-vtn-blue hover:bg-vtn-blue-soft" onClick={openChat}>
                <MessageCircle className="h-4 w-4" />
                Hỏi thông tin khóa học
              </Button>
            </div>
            <div className="mt-8 grid gap-3 text-sm text-vtn-blue-ink sm:grid-cols-3">
              {[
                { icon: ShieldCheck, label: "Tư vấn theo điều kiện hồ sơ" },
                { icon: CalendarCheck, label: "Lịch học và học phí rõ ràng" },
                { icon: BookOpenCheck, label: "Theo dõi học viên trong khóa" },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.label} className="flex items-start gap-2 rounded-lg bg-white/80 p-3">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-vtn-blue" />
                    <span className="font-semibold leading-5">{item.label}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <Card className="rounded-xl border-vtn-border bg-white p-5 shadow-[0_18px_50px_rgba(8,47,73,.14)]">
            <label htmlFor="home-search" className="text-sm font-bold text-vtn-blue-ink">
              Bạn đang cần tìm khóa nào?
            </label>
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-vtn-border bg-vtn-blue-soft/45 px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-vtn-blue" />
              <Input
                id="home-search"
                className="h-9 border-0 bg-transparent px-0 focus-visible:ring-0"
                placeholder="Ví dụ: nghiệp vụ sư phạm, văn thư lưu trữ..."
                onFocus={openChat}
              />
            </div>
            <div className="mt-5 rounded-lg border border-vtn-border p-4">
              <p className="text-xs font-bold text-vtn-red">Ưu đãi đang được kiểm tra</p>
              <h2 className="mt-2 text-xl font-black leading-tight text-vtn-blue-ink">
                Nghiệp vụ Văn thư - Lưu trữ (Khóa 29)
              </h2>
              <p className="mt-3 text-sm leading-7 text-vtn-muted">
                Học cuối tuần, dự kiến 05/2026 - 07/2026. Tư vấn viên sẽ xác nhận lịch,
                học phí và hồ sơ trước khi bạn quyết định đăng ký.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="rounded-md bg-vtn-blue-soft px-3 py-2 text-xs font-bold text-vtn-blue-ink">
                  Còn {countdown} để giữ ưu đãi
                </span>
                <Button className="h-auto rounded-lg bg-vtn-blue px-4 py-2 text-white hover:bg-vtn-blue-ink" onClick={openModal}>
                  Xem điều kiện ưu đãi
                </Button>
              </div>
            </div>
          </Card>
        </Container>
      }
    >
      <section id="partners" className="bg-white py-12">
        <Container>
          <div className="grid items-center gap-8 lg:grid-cols-[260px_1fr]">
            <div>
              <h2 className="section-title text-left">Đối tác và chương trình liên kết</h2>
              <p className="mt-3 text-sm leading-7 text-vtn-muted">
                Thông tin khóa học được trình bày rõ để học viên đối chiếu đơn vị cấp chứng chỉ,
                lịch học và yêu cầu hồ sơ trước khi đăng ký.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {partnerBadges.map((partner, index) => (
                <span
                  key={`${partner.label}-${index}`}
                  className="partner-badge grid place-items-center whitespace-pre-line rounded-lg border border-vtn-border text-center font-black leading-tight text-white shadow-sm"
                  style={{
                    background: partner.background,
                    "--partner-size": `${partner.size}px`,
                    "--partner-font": `${partner.fontSize}px`,
                  } as CSSProperties}
                >
                  {partner.label}
                </span>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="relative py-14">
        <h2 className="section-title">Khám phá các khoá học</h2>
        <p className="section-sub">
          Chọn nhóm khóa để xem thông tin chính: thời gian học, đối tượng phù hợp,
          chứng chỉ và cách nhận tư vấn.
        </p>
        <Container className="mt-8 max-w-6xl">
          <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
            <aside className="flex h-full flex-col overflow-hidden rounded-xl border border-vtn-border bg-white shadow-sm" aria-label="Danh mục khóa học">
              <button
                className="grid w-full shrink-0 place-items-center p-2 text-vtn-blue hover:bg-vtn-blue-soft disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.max(0, v - 1))}
                disabled={sidebarOffset === 0}
                aria-label="Xem danh mục phía trên"
              >
                <ChevronUp className="h-5 w-5" />
              </button>
              <div className="flex-1">
                {courseCategories.slice(sidebarOffset, sidebarOffset + SIDEBAR_VISIBLE).map((category, index) => {
                  const globalIndex = sidebarOffset + index
                  return (
                    <button
                      key={category.label}
                      className={cn(
                        "w-full border-t border-vtn-border px-4 py-3 text-left text-sm font-bold leading-snug transition",
                        sidebar === globalIndex ? "bg-vtn-blue-soft text-vtn-blue-ink" : "text-vtn-muted hover:text-vtn-blue-ink",
                      )}
                      onClick={() => setSidebar(globalIndex)}
                    >
                      {category.label}
                    </button>
                  )
                })}
              </div>
              <button
                className="mt-auto grid w-full shrink-0 place-items-center border-t border-vtn-border p-2 text-vtn-blue hover:bg-vtn-blue-soft disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.min(courseCategories.length - SIDEBAR_VISIBLE, v + 1))}
                disabled={sidebarOffset >= courseCategories.length - SIDEBAR_VISIBLE}
                aria-label="Xem danh mục phía dưới"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </aside>

            <Card className="min-w-0 overflow-hidden rounded-xl border-vtn-border bg-white shadow-sm">
              <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-vtn-border bg-vtn-blue-soft/55 p-2" role="tablist" aria-label="Đơn vị đào tạo">
                {universities.map((item, index) => (
                  <button
                    key={item}
                    role="tab"
                    aria-selected={university === index}
                    className={cn(
                      "max-w-[240px] shrink-0 rounded-lg px-4 py-2 text-xs font-black text-vtn-muted transition",
                      university === index && "bg-white text-vtn-blue shadow-sm",
                    )}
                    onClick={() => setUniversity(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="grid min-w-0 gap-6 p-6 md:grid-cols-[minmax(0,1fr)_280px]">
                <div>
                  <p className="text-xs font-bold text-vtn-blue">Khóa phù hợp với danh mục đã chọn</p>
                  <h3 className="mt-2 text-2xl font-black leading-tight text-vtn-blue-ink">
                    Nghiệp vụ Văn thư - Lưu trữ (Khóa 29)
                  </h3>
                  <div className="mt-4 grid gap-3 text-sm leading-7 text-vtn-dark sm:grid-cols-2">
                    <p><strong>Giảng viên:</strong> ThS. Hoàng Quang Trường, ThS. Lê Thị Thái, ThS. Nguyễn Trọng Tín.</p>
                    <p><strong>Thời gian:</strong> 05/2026 - 07/2026, học cuối tuần theo lịch được xác nhận.</p>
                    <p><strong>Đối tượng:</strong> Người đang công tác hoặc cần hoàn thiện hồ sơ nghiệp vụ hành chính.</p>
                    <p><strong>Chứng chỉ:</strong> Đơn vị đào tạo cấp, có giá trị sử dụng theo quy định hiện hành.</p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Button className="btn-lime h-auto" onClick={openModal}>Nhận tư vấn khóa phù hợp</Button>
                    <span className="rounded-md border border-vtn-red/25 bg-red-50 px-3 py-2 text-xs font-bold text-vtn-red">
                      Kiểm tra ưu đãi: {countdown}
                    </span>
                  </div>
                </div>
                <img
                  src="https://picsum.photos/seed/course-preview/520/420"
                  alt="Học viên theo dõi lớp bồi dưỡng trực tuyến"
                  className="min-h-[220px] w-full rounded-lg object-cover saturate-[0.85]"
                />
              </div>
            </Card>
          </div>
        </Container>
      </section>

      <section className="relative bg-white py-14">
        <h2 className="section-title">Cập nhật mới</h2>
        <div className="no-scrollbar mt-6 flex justify-start gap-2 overflow-x-auto px-4 sm:justify-center" role="tablist" aria-label="Lọc bài viết">
          {newsTabs.map((tab, index) => (
            <button
              key={tab}
              role="tab"
              aria-selected={newsTab === index}
              className={cn(
                "rounded-lg border border-vtn-border px-4 py-2 text-xs font-bold text-vtn-blue transition hover:bg-vtn-blue-soft",
                newsTab === index && "bg-vtn-blue text-white hover:bg-vtn-blue",
              )}
              onClick={() => setNewsTab(index)}
            >
              {tab}
            </button>
          ))}
        </div>
        <Container className="relative mt-8 max-w-6xl">
          <div className="grid min-w-0 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.slice(0, 6).map((post, index) => (
              <Card
                key={`${post.title}-${index}`}
                className="cursor-pointer overflow-hidden rounded-lg border-vtn-border bg-white shadow-sm transition hover:border-vtn-blue/45 hover:shadow-[0_14px_34px_rgba(8,47,73,.12)]"
                onClick={() => setSelectedPost(post)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") setSelectedPost(post)
                }}
              >
                <img
                  src={`https://picsum.photos/seed/news${index + 1}/600/300`}
                  alt={`Minh họa bài viết: ${post.title}`}
                  className="h-44 w-full object-cover saturate-[0.82]"
                />
                <div className="min-w-0 p-5 text-vtn-dark">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-vtn-blue-soft px-2.5 py-1 text-[11px] font-bold text-vtn-blue-ink">
                      {post.tag}
                    </span>
                    <span className="text-xs font-semibold text-vtn-muted">{post.meta}</span>
                  </div>
                  <h3 className="mt-3 min-h-[52px] overflow-hidden text-base font-bold leading-snug text-vtn-blue-ink">{post.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-vtn-muted">{post.excerpt}</p>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button variant="outline" className="h-auto rounded-lg border-vtn-border bg-white px-5 py-3 text-vtn-blue hover:bg-vtn-blue-soft">
              Xem thêm cập nhật <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Container>
      </section>

      <section className="relative py-14">
        <h2 className="section-title">Ưu đãi đang chạy</h2>
        <p className="section-sub">
          Mỗi ưu đãi cần được xác nhận theo khóa học, thời điểm đăng ký và điều kiện hồ sơ.
        </p>
        <Container className="mt-8 max-w-6xl">
          <div className="grid gap-5 md:grid-cols-[1.4fr_1fr_1fr]">
            {offers.map((offer, index) => (
              <OfferCard key={index} title={offer.title} imageUrl={offer.imageUrl} />
            ))}
          </div>
        </Container>
      </section>

      <section className="section-dark py-14">
        <h2 className="section-title">500+ học viên chọn Việt Tinh Nguyên</h2>
        <div className="mx-auto mt-10 grid max-w-4xl gap-5 px-4 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="rounded-xl border border-white/10 bg-white/[0.08] p-6 text-center">
                <Icon className="mx-auto h-9 w-9 text-vtn-lime" strokeWidth={1.8} />
                <div className="mt-4 text-4xl font-black text-white">
                  <StatCounter value={stat.value} />
                </div>
                <div className="mt-1 text-sm font-semibold text-white/72">{stat.label}</div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="overflow-hidden bg-white py-14">
        <h2 className="section-title">Đăng ký dễ dàng, học tập an tâm</h2>
        <p className="section-sub">
          Các bước được giữ đơn giản để người học biết mình đang ở đâu trong quá trình chuẩn bị hồ sơ.
        </p>
        <div className="mx-auto mt-8 w-full max-w-5xl px-4">
          <div ref={carouselRef} className="no-scrollbar flex gap-5 overflow-x-auto scroll-smooth">
            {[
              { seed: "step1", label: "Gửi nhu cầu tư vấn", body: "Bạn cho biết khóa quan tâm, lịch học mong muốn và thông tin liên hệ." },
              { seed: "step2", label: "Kiểm tra điều kiện", body: "Tư vấn viên xác nhận hồ sơ, học phí, đơn vị cấp chứng chỉ và lịch khai giảng." },
              { seed: "step3", label: "Tham gia học", body: "Học viên được hướng dẫn tài liệu, lịch học và kênh hỗ trợ trong quá trình học." },
              { seed: "step4", label: "Nhận chứng chỉ", body: "Đội ngũ học vụ theo dõi tiến độ hoàn thiện và thông tin nhận chứng chỉ." },
            ].map((item, index) => (
              <div key={item.seed} className="grid w-[min(270px,_calc(100vw-4rem))] shrink-0 overflow-hidden rounded-xl border border-vtn-border bg-white shadow-sm">
                <img
                  src={`https://picsum.photos/seed/${item.seed}/500/420`}
                  alt={`Bước ${index + 1}: ${item.label}`}
                  className="h-40 w-full object-cover saturate-[0.85]"
                />
                <div className="p-4">
                  <span className="text-xs font-black text-vtn-blue">Bước {index + 1}</span>
                  <h3 className="mt-1 text-base font-black text-vtn-blue-ink">{item.label}</h3>
                  <p className="mt-2 text-sm leading-6 text-vtn-muted">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5 flex justify-center gap-2">
          {[0, 1, 2, 3].map((dot) => (
            <button
              key={dot}
              className={cn("h-2.5 w-2.5 rounded-full bg-vtn-border", slide === dot && "bg-vtn-blue")}
              onClick={() => {
                setSlide(dot)
                const container = carouselRef.current
                if (container) {
                  const card = container.children[dot] as HTMLElement
                  container.scrollTo({ left: card?.offsetLeft ?? 0, behavior: "smooth" })
                }
              }}
              aria-label={`Chuyển tới bước ${dot + 1}`}
            />
          ))}
        </div>
      </section>
      <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </SitePageShell>
  )
}
