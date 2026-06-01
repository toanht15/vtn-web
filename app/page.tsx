"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import Image from "next/image"
import {
  ArrowDown,
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Search,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useConsultModal } from "@/components/site/consult-modal"
import { useChatModal } from "@/components/site/chat-modal"
import { BlogPostModal } from "@/components/site/blog-post-modal"
import type { BlogPost } from "@/lib/types"
import {
  courseCategories,
  educationImages,
  learningSteps,
  newsImageUrls,
  newsPosts,
  offers,
  partnerBadges,
} from "@/lib/site-data"
import { cn } from "@/lib/utils"

const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]
const newsTabs = ["Mới nhất", "Sự kiện", "Ưu đãi", "Tin tức"]
const stats = [
  { label: "Đối tác liên kết", value: 15, icon: Users },
  { label: "Khoá học đang mở", value: 54, icon: GraduationCap },
  { label: "Khoá đã tổ chức", value: 500, icon: Award },
]
const courseFacts = [
  "Học trực tuyến qua Google Meet",
  "Chứng chỉ có giá trị toàn quốc",
  "Lịch học tối hoặc cuối tuần",
]

function useCountdown(targetDate: string | null) {
  const [value, setValue] = useState("00:00:00")

  useEffect(() => {
    if (!targetDate) return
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
      mainClassName="site-surface"
      headerClassName="premium-hero"
      headerInnerClassName="min-h-[780px] pb-16 pt-32 md:pt-36"
      headerProps={{ logoVariant: "grid" }}
      headerBackground={
        <>
          <div className="absolute inset-y-0 right-0 hidden w-[42%] bg-vtn-blue/10 [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)] lg:block" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-vtn-blue/10" />
        </>
      }
      headerContent={
        <Container className="grid items-center gap-10 lg:grid-cols-[1.04fr_0.96fr]">
          <div data-reveal>
            <span className="eyebrow">Giáo dục &amp; chứng chỉ nghiệp vụ</span>
            <h1 className="mt-7 max-w-3xl text-[48px] font-black leading-[1.02] text-vtn-dark md:text-[76px]">
              Việt Tinh Nguyên
              <span className="block text-vtn-blue">học đúng lộ trình,</span>
              <span className="block">nhận chứng chỉ vững vàng.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-[17px] font-medium leading-8 text-vtn-dark/70">
              Nền tảng tuyển sinh và hỗ trợ học viên cho các khóa bồi dưỡng ngắn hạn,
              nghiệp vụ sư phạm, kỹ năng sống và quản lý giáo dục từ các đơn vị đào tạo
              uy tín.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Button className="magnetic-button group h-auto bg-vtn-blue text-white hover:bg-vtn-blue-deep" onClick={openModal}>
                Nhận tư vấn khóa học
                <span className="button-orb bg-white/15 text-white">
                  <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
                </span>
              </Button>
              <button
                type="button"
                className="magnetic-button group bg-white text-vtn-blue ring-1 ring-vtn-blue/10 hover:bg-vtn-lavender"
                onClick={() => document.getElementById("partners")?.scrollIntoView({ behavior: "smooth" })}
              >
                Xem đối tác
                <span className="button-orb bg-vtn-lime text-vtn-blue">
                  <ArrowDown className="h-4 w-4" strokeWidth={1.45} />
                </span>
              </button>
            </div>

            <div className="mt-10 grid max-w-2xl gap-3 sm:grid-cols-3">
              {stats.map((stat, index) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.label}
                    data-reveal
                    className="bezel"
                    style={{ transitionDelay: `${index * 80}ms` }}
                  >
                    <div className="bezel-core p-4">
                      <Icon className="h-5 w-5 text-vtn-blue" strokeWidth={1.45} />
                      <div className="mt-4 text-2xl font-black text-vtn-dark">
                        <StatCounter value={stat.value} />
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-vtn-dark/60">{stat.label}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div data-reveal className="bezel relative mx-auto w-full max-w-[560px]">
            <div className="bezel-core overflow-hidden">
              <Image
                src={educationImages.hero}
                alt="Học viên trong khuôn viên đại học"
                width={1100}
                height={820}
                priority
                unoptimized
                className="h-[520px] w-full object-cover"
              />
              <div className="absolute bottom-8 left-8 right-8 rounded-[1.5rem] bg-white/90 p-5 shadow-[0_20px_50px_rgba(6,54,111,0.16)]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-black uppercase text-vtn-blue">Lớp gần nhất</p>
                    <p className="mt-1 text-lg font-black text-vtn-dark">Nghiệp vụ Văn thư - Lưu trữ K29</p>
                  </div>
                  <div className="rounded-full bg-vtn-lime px-4 py-2 text-xs font-black text-vtn-dark">
                    {countdown}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      }
    >
      <section id="partners" className="overflow-hidden py-24 md:py-32">
        <Container>
          <div className="mx-auto max-w-3xl text-center" data-reveal>
            <span className="eyebrow">Đối tác đào tạo</span>
            <h2 className="section-title centered mt-5">Mạng lưới liên kết đáng tin cậy</h2>
            <p className="section-sub centered">
              Các chương trình được tổ chức theo lịch khai giảng rõ ràng, thông tin minh
              bạch và quy trình hỗ trợ hồ sơ nhất quán.
            </p>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            {partnerBadges.map((partner, index) => (
              <div
                key={partner.label}
                data-reveal
                className="bezel rounded-full"
                style={{ transitionDelay: `${index * 55}ms` }}
              >
                <span
                  className="partner-badge grid shrink-0 place-items-center whitespace-pre-line rounded-full text-center font-black leading-tight text-white"
                  style={{
                    background: partner.background,
                    "--partner-size": `${partner.size}px`,
                    "--partner-font": `${partner.fontSize}px`,
                  } as CSSProperties}
                >
                  {partner.label}
                </span>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-24 md:py-32">
        <Container>
          <div className="grid items-end gap-6 md:grid-cols-[0.9fr_1fr]" data-reveal>
            <div>
              <span className="eyebrow">Course explorer</span>
              <h2 className="section-title mt-5">Khám phá khóa học đang mở</h2>
            </div>
            <p className="section-sub md:ml-auto">
              Chọn nhóm nghiệp vụ, trường cấp chứng chỉ và nhận lộ trình phù hợp trước khi
              hoàn tất hồ sơ.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
            <aside className="bezel h-full" data-reveal>
              <div className="bezel-core flex h-full flex-col overflow-hidden p-2">
                <button
                  className="grid h-11 w-full shrink-0 place-items-center rounded-full text-vtn-blue motion-smooth hover:bg-vtn-lavender disabled:opacity-30"
                  onClick={() => setSidebarOffset((v) => Math.max(0, v - 1))}
                  disabled={sidebarOffset === 0}
                  aria-label="Danh mục trước"
                >
                  <ChevronUp className="h-5 w-5" strokeWidth={1.45} />
                </button>
                <div className="flex-1 space-y-1 py-2">
                  {courseCategories.slice(sidebarOffset, sidebarOffset + SIDEBAR_VISIBLE).map((category, index) => {
                    const globalIndex = sidebarOffset + index
                    return (
                      <button
                        key={category.label}
                        className={cn(
                          "w-full rounded-2xl px-4 py-4 text-left text-[13px] font-black leading-snug motion-smooth",
                          sidebar === globalIndex
                            ? "bg-vtn-blue text-white"
                            : "text-vtn-dark/60 hover:bg-vtn-lavender hover:text-vtn-dark",
                        )}
                        onClick={() => setSidebar(globalIndex)}
                      >
                        {category.label}
                      </button>
                    )
                  })}
                </div>
                <button
                  className="mt-auto grid h-11 w-full shrink-0 place-items-center rounded-full text-vtn-blue motion-smooth hover:bg-vtn-lavender disabled:opacity-30"
                  onClick={() => setSidebarOffset((v) => Math.min(courseCategories.length - SIDEBAR_VISIBLE, v + 1))}
                  disabled={sidebarOffset >= courseCategories.length - SIDEBAR_VISIBLE}
                  aria-label="Danh mục tiếp theo"
                >
                  <ChevronDown className="h-5 w-5" strokeWidth={1.45} />
                </button>
              </div>
            </aside>

            <div className="bezel blue-bezel" data-reveal style={{ transitionDelay: "120ms" }}>
              <div className="bezel-core overflow-hidden">
                <div className="no-scrollbar flex gap-2 overflow-x-auto p-3">
                  {universities.map((item, index) => (
                    <button
                      key={item}
                      className={cn(
                        "shrink-0 rounded-full px-5 py-3 text-xs font-black motion-smooth",
                        university === index
                          ? "bg-vtn-lime text-vtn-dark"
                          : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white",
                      )}
                      onClick={() => setUniversity(index)}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="grid gap-8 p-6 md:grid-cols-[minmax(0,1fr)_320px] md:p-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-black text-white/80">
                        Khai giảng 05/2026
                      </span>
                      <span className="rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">
                        Cuối tuần
                      </span>
                    </div>
                    <h3 className="mt-5 max-w-2xl text-2xl font-black leading-tight text-white">
                      Nghiệp vụ Văn thư - Lưu trữ (Khóa 29)
                    </h3>
                    <p className="mt-5 max-w-3xl text-sm leading-7 text-white/80">
                      Chương trình dành cho người đang công tác tại cơ quan, tổ chức hành
                      chính sự nghiệp cần hoàn thiện nghiệp vụ, chuẩn hóa hồ sơ và bổ sung
                      chứng chỉ theo yêu cầu đơn vị.
                    </p>

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      {courseFacts.map((fact) => (
                        <div key={fact} className="rounded-[1.25rem] bg-white/10 p-4">
                          <CheckCircle2 className="h-5 w-5 text-vtn-lime" strokeWidth={1.45} />
                          <p className="mt-3 text-xs font-bold leading-5 text-white/80">{fact}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <Button className="magnetic-button group h-auto bg-vtn-lime text-vtn-dark hover:bg-[#bdeb21]" onClick={openModal}>
                        Nhận tư vấn ngay
                        <span className="button-orb bg-vtn-blue text-white">
                          <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
                        </span>
                      </Button>
                      <div className="text-xs text-white/70">
                        Còn lại <span className="ml-2 rounded-full bg-white/10 px-3 py-1 font-black text-white">{countdown}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bezel bg-white/10 p-1.5">
                    <div className="bezel-core overflow-hidden bg-white/10">
                      <Image
                        src={educationImages.coursePreview}
                        alt="Học viên chuẩn bị tài liệu khóa học"
                        width={700}
                        height={760}
                        unoptimized
                        className="h-[340px] w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-24 md:py-32">
        <Container>
          <div className="mx-auto max-w-3xl text-center" data-reveal>
            <span className="eyebrow">Tin tức &amp; cập nhật</span>
            <h2 className="section-title centered mt-5">Hôm nay có gì mới?</h2>
          </div>
          <div className="no-scrollbar mt-8 flex justify-start gap-2 overflow-x-auto sm:justify-center" data-reveal>
            {newsTabs.map((tab, index) => (
              <button
                key={tab}
                className={cn(
                  "rounded-full px-5 py-3 text-xs font-black ring-1 ring-vtn-blue/10 motion-smooth",
                  newsTab === index
                    ? "bg-vtn-blue text-white"
                    : "bg-white text-vtn-blue hover:bg-vtn-lavender",
                )}
                onClick={() => setNewsTab(index)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.slice(0, 6).map((post, index) => (
              <button
                type="button"
                key={`${post.title}-${index}`}
                data-reveal
                className="bezel group overflow-hidden text-left motion-smooth hover:-translate-y-1"
                style={{ transitionDelay: `${index * 55}ms` }}
                onClick={() => setSelectedPost(post)}
              >
                <div className="bezel-core h-full overflow-hidden">
                  <Image
                    src={newsImageUrls[index % newsImageUrls.length]}
                    alt={post.title}
                    width={700}
                    height={420}
                    unoptimized
                    className="h-48 w-full object-cover"
                  />
                  <div className="flex min-h-[210px] flex-col justify-between p-5">
                    <div>
                      <span className="rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">
                        {post.tag}
                      </span>
                      <h3 className="mt-4 text-[16px] font-black leading-snug text-vtn-dark">{post.title}</h3>
                      <p className="mt-3 text-sm leading-6 text-vtn-dark/60">{post.excerpt}</p>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-vtn-dark/50">{post.meta}</span>
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-vtn-blue text-white motion-smooth group-hover:translate-x-1 group-hover:-translate-y-[1px]">
                        <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-10 text-center" data-reveal>
            <Button className="btn-blue h-auto">Xem thêm tin tức</Button>
          </div>
        </Container>
      </section>

      <section className="py-24 md:py-32">
        <Container>
          <div className="grid items-end gap-6 md:grid-cols-[0.9fr_1fr]" data-reveal>
            <div>
              <span className="eyebrow">Ưu đãi tuyển sinh</span>
              <h2 className="section-title mt-5">Ưu đãi đang chạy</h2>
            </div>
            <p className="section-sub md:ml-auto">
              Các gói hỗ trợ học phí và tài liệu được cập nhật theo lịch khai giảng từng tháng.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-[1.25fr_1fr_1fr]">
            {offers.map((offer, index) => (
              <div key={offer.title} data-reveal style={{ transitionDelay: `${index * 80}ms` }}>
                <OfferCard title={offer.title} imageUrl={offer.imageUrl} meta={offer.meta} />
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-vtn-blue-deep py-24 text-white md:py-32">
        <Container>
          <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr]" data-reveal>
            <div>
              <span className="eyebrow bg-white/10 text-vtn-lime">Kết quả vận hành</span>
              <h2 className="mt-5 text-[34px] font-black leading-tight md:text-[56px]">
                500+ học viên đã chọn Việt Tinh Nguyên.
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-white/70">
                Mỗi khóa học được theo dõi từ tư vấn, hồ sơ, lịch học đến chứng chỉ, giúp
                người học bớt rối trong các thủ tục hành chính.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {stats.map((stat, index) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.label}
                    className="rounded-[1.75rem] bg-white/10 p-6"
                    data-reveal
                    style={{ transitionDelay: `${index * 80}ms` }}
                  >
                    <Icon className="h-8 w-8 text-vtn-lime" strokeWidth={1.35} />
                    <div className="mt-8 text-4xl font-black text-white">
                      <StatCounter value={stat.value} />
                    </div>
                    <div className="mt-2 text-xs font-bold text-white/60">{stat.label}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </Container>
      </section>

      <section className="overflow-hidden py-24 md:py-32">
        <Container>
          <div className="grid items-end gap-6 md:grid-cols-[0.9fr_1fr]" data-reveal>
            <div>
              <span className="eyebrow">Quy trình học viên</span>
              <h2 className="section-title mt-5">Đăng ký dễ dàng, học tập an tâm</h2>
            </div>
            <p className="section-sub md:ml-auto">
              Bốn bước rõ ràng để người học biết mình đang ở đâu và cần chuẩn bị gì tiếp theo.
            </p>
          </div>

          <div
            ref={carouselRef}
            className="no-scrollbar mt-12 flex gap-5 overflow-x-auto scroll-smooth"
            data-reveal
          >
            {learningSteps.map((item, index) => (
              <article
                key={item.label}
                className="bezel w-[min(330px,_calc(100vw-3rem))] shrink-0 overflow-hidden"
                style={{ transitionDelay: `${index * 70}ms` }}
              >
                <div className="bezel-core overflow-hidden">
                  <Image src={item.imageUrl} alt={item.label} width={700} height={900} unoptimized className="h-[360px] w-full object-cover" />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-4">
                      <span className="rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">
                        Bước {index + 1}
                      </span>
                      <BookOpenCheck className="h-5 w-5 text-vtn-blue" strokeWidth={1.45} />
                    </div>
                    <h3 className="mt-4 text-xl font-black text-vtn-dark">{item.label}</h3>
                    <p className="mt-2 text-sm leading-6 text-vtn-dark/60">{item.detail}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 flex justify-center gap-2">
            {[0, 1].map((dot) => (
              <button
                key={dot}
                className={cn("h-3 w-3 rounded-full bg-vtn-blue/20 motion-smooth", slide === dot && "w-8 bg-vtn-blue")}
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
        </Container>
      </section>

      <section className="pb-24">
        <Container>
          <div className="bezel blue-bezel" data-reveal>
            <div className="bezel-core grid gap-8 p-7 md:grid-cols-[1fr_auto] md:items-center md:p-10">
              <div>
                <span className="eyebrow bg-white/10 text-vtn-lime">Cần tìm khóa phù hợp?</span>
                <h2 className="mt-5 text-3xl font-black leading-tight text-white md:text-5xl">
                  Gửi nhu cầu, đội tư vấn sẽ đề xuất lộ trình học.
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button className="magnetic-button group h-auto bg-vtn-lime text-vtn-dark hover:bg-[#bdeb21]" onClick={openModal}>
                  Đăng ký tư vấn
                  <span className="button-orb bg-vtn-blue text-white">
                    <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
                  </span>
                </Button>
                <button
                  type="button"
                  className="magnetic-button group bg-white/10 text-white hover:bg-white/15"
                  onClick={openChat}
                >
                  Hỏi nhanh
                  <span className="button-orb bg-white/10 text-white">
                    <Search className="h-4 w-4" strokeWidth={1.45} />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </SitePageShell>
  )
}
