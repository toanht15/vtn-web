"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { ChevronDown, ChevronUp, Search, Users, GraduationCap, Award } from "lucide-react"

import Image from "next/image"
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
  const countdownTarget = useRef(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString())
  const countdown = useCountdown(countdownTarget.current)
  const [sidebar, setSidebar] = useState(0)
  const [sidebarOffset, setSidebarOffset] = useState(0)
  const SIDEBAR_VISIBLE = 6
  const [university, setUniversity] = useState(0)
  const [newsTab, setNewsTab] = useState(0)
  const [slide, setSlide] = useState(0)

  const filteredNews = useMemo(() => {
    const tab = newsTabs[newsTab]
    return tab === "Mới nhất" ? newsPosts : newsPosts.filter((post) => post.tag === tab)
  }, [newsTab])

  return (
    <SitePageShell
      headerClassName="relative h-[430px] overflow-hidden bg-vtn-lavender"
      headerInnerClassName="h-full"
      headerProps={{ logoVariant: "grid" }}
      headerBackground={
        <>
          <div className="absolute inset-0 z-0 bg-vtn-lime [clip-path:ellipse(72%_90%_at_50%_0%)]" />
          <div className="absolute inset-0 z-[1] bg-vtn-lavender [clip-path:ellipse(46%_20%_at_50%_0%)]" />
          <button
            className="absolute bottom-6 left-1/2 z-20 grid h-8 w-8 -translate-x-1/2 place-items-center rounded-full bg-vtn-blue text-white shadow-[0_4px_14px_rgba(239,73,61,.4)] transition-transform hover:-translate-y-0.5"
            onClick={() => document.getElementById("partners")?.scrollIntoView()}
            aria-label="Cuộn tới đối tác"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </>
      }
      headerContent={
        <div className="absolute left-0 right-0 top-1/2 z-20 flex -translate-y-1/2 justify-center px-4">
          <div className="flex w-[540px] max-w-full min-w-0 items-center gap-2.5 rounded-full bg-vtn-blue p-[7px] pl-[7px] shadow-[0_6px_28px_rgba(81,66,243,.32)]">
            <span className="hidden shrink-0 rounded-full px-3 py-1 text-[11px] font-bold text-white sm:inline">
              Tìm muốn tìm hiểu thêm về khóa bồi dưỡng
            </span>
            <Input
              className="h-8 min-w-0 border-0 bg-transparent px-1 text-xs text-white placeholder:text-white/55 focus-visible:ring-0"
              placeholder="Nhập thông tin bạn muốn tìm kiếm..."
            />
            <Button size="icon" className="h-8 w-8 rounded-full  hover:bg-white/30" onClick={openChat}>
              <Search className="h-6 w-6" />
            </Button>
          </div>
        </div>
      }
    >
      <section id="partners" className="overflow-hidden py-12">
        <h2 className="section-title">Đối tác uy tín</h2>
        <div className="mt-6 overflow-hidden">
          <div className="flex w-max items-center gap-3 [animation:marquee_30s_linear_infinite] will-change-transform sm:gap-5">
            {[...partnerBadges, ...partnerBadges, ...partnerBadges].map((partner, index) => {
              const i = index % partnerBadges.length
              return (
                <div key={index} className="contents">
                  <span
                    className="shrink-0 rounded-full"
                    style={{
                      width: i % 2 ? 18 : 14,
                      height: i % 2 ? 18 : 14,
                      background: i % 3 === 0 ? "#d4f500" : i % 3 === 1 ? "#4a4298" : "#3028a2",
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

      <section className="relative py-12">
        <h2 className="section-title">Khám phá các khoá học</h2>
        <p className="section-sub">
          Cập nhật thông tin các khoá học mới nhất của những lớp bồi dưỡng chứng chỉ
          ngôn ngữ được cung cấp từ nhiều trường Đại học, cao đẳng uy tín
        </p>
        <Container className="mt-8 max-w-5xl">
          <div className="grid gap-5 lg:grid-cols-[196px_1fr]">
            <aside className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-[#9d8df4] bg-white shadow-[0_2px_14px_rgba(81,66,243,.08)]">
              <button
                className="grid w-full shrink-0 place-items-center p-2 text-vtn-blue hover:bg-vtn-blue/5 disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.max(0, v - 1))}
                disabled={sidebarOffset === 0}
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
                        "w-full border-t border-[#8d7be8]/20 px-4 py-3 text-left text-[12.5px] font-bold leading-snug transition",
                        sidebar === globalIndex ? "text-vtn-blue" : "text-vtn-dark/60 hover:text-vtn-dark",
                      )}
                      onClick={() => setSidebar(globalIndex)}
                    >
                      {category.label}
                    </button>
                  )
                })}
              </div>
              <button
                className="mt-auto grid w-full shrink-0 place-items-center border-t border-[#8d7be8]/20 p-2 text-vtn-blue hover:bg-vtn-blue/5 disabled:opacity-30"
                onClick={() => setSidebarOffset((v) => Math.min(courseCategories.length - SIDEBAR_VISIBLE, v + 1))}
                disabled={sidebarOffset >= courseCategories.length - SIDEBAR_VISIBLE}
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </aside>

            <Card className="min-w-0 overflow-hidden rounded-2xl border-0 shadow-[0_8px_28px_rgba(81,66,243,.12)]">
              <div className="no-scrollbar flex gap-2 overflow-x-auto bg-vtn-blue p-2">
                {universities.map((item, index) => (
                  <button
                    key={item}
                    className={cn(
                      "max-w-[210px] shrink-0 rounded-full px-4 py-2 text-xs font-black text-white/85 transition",
                      university === index && "text-white",
                    )}
                    onClick={() => setUniversity(index)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="grid min-w-0 gap-6 bg-vtn-blue p-6 text-white md:grid-cols-[minmax(0,1fr)_260px]">
                <div>
                  <h3 className="text-lg font-black text-white">
                    Nghiệp vụ Văn thư - Lưu trữ (Khóa 29)
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-white/85">
                    <strong>Giảng viên:</strong> ThS. Hoàng Quang Trường, ThS. Lê Thị Thái,
                    ThS. Nguyễn Trọng Tín, ThS. Nguyễn Hoài An
                    <br />
                    <strong>Thời gian:</strong> 05/2026 - 07/2026 | Cuối tuần thứ 2, 3 - 4h
                    <br />
                    <strong>Đối tượng:</strong> Người đang công tác tại các cơ quan, tổ chức
                    hành chính sự nghiệp Người đang công tác tại các cơ quan, tổ chức
                    hành chính sự nghiệp Người đang công tác tại các cơ quan, tổ chức
                    hành chính sự nghiệp Người đang công tác tại các cơ quan, tổ chức
                    hành chính sự nghiệp Người đang công tác tại các cơ quan, tổ chức
                    hành chính sự nghiệp Người đang công tác tại các cơ quan, tổ chức
                    hành chính sự nghiệp
                    <br />
                    <strong>Chứng chỉ:</strong> Bộ Giáo dục và Đào tạo cấp, có giá trị toàn quốc
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    <Button className="bg-lime text-black btn-lime h-auto hover:bg-[#c8ee00]" onClick={openModal}>NHẬN TƯ VẤN NGAY</Button>
                    <div className="text-xs text-white/80">
                      <span>Thời gian đăng ký còn lại</span>
                      <span className="ml-3 rounded-full bg-vtn-blue px-3 py-1 font-black text-white">
                        {countdown}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="relative min-h-[210px] overflow-hidden rounded-xl">
                  <Image
                    src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&q=80"
                    alt="Lớp học trực tuyến"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 260px"
                  />
                </div>
              </div>
            </Card>
          </div>
        </Container>
      </section>

      <section className="relative py-12">
        <h2 className="section-title">Hôm nay có gì mới?</h2>
        <div className="no-scrollbar mt-6 flex justify-start gap-2 overflow-x-auto px-4 sm:justify-center">
          {newsTabs.map((tab, index) => (
            <button
              key={tab}
              className={cn(
                "rounded-full border border-vtn-blue px-4 py-2 text-xs font-black text-vtn-blue",
                newsTab === index && "bg-vtn-blue text-white",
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
              <Card key={`${post.title}-${index}`} className="overflow-hidden rounded-2xl border-0 shadow-sm transition hover:shadow-md" onClick={() => setSelectedPost(post)}>
                <div className="relative h-44">
                  <Image
                    src={`https://images.unsplash.com/photo-${["1503676260728-1c00da094a0b","1456406644174-8ddd4cd52a06","1434030216411-0b793f4b4173","1427504494785-3a9ca7044f45","1509062522246-3755977927d7","1524178232363-1fb2b075b655"][index % 6]}?w=500&q=75`}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
                <div className="min-w-0 bg-vtn-lime p-5 text-vtn-dark">
                  <h3 className="min-h-[48px] overflow-hidden text-sm font-black leading-snug">{post.title}</h3>
                  <p className="mt-3 text-xs leading-6 text-vtn-dark/75">{post.excerpt}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-bold text-vtn-dark/80">{post.meta}</span>
                    <span className="rounded-full bg-vtn-blue px-3 py-1 text-[11px] font-black text-white">
                      {post.tag}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button className="btn-blue h-auto hover:bg-[#241f7a]">Xem thêm</Button>
          </div>
        </Container>
      </section>

      <section className="relative py-12">
        <h2 className="section-title">Ưu đãi hot, đăng ký ngay!</h2>
        <Container className="mt-8 grid max-w-5xl gap-5 md:grid-cols-3">
          {offers.map((offer, index) => (
            <OfferCard key={index} title={offer.title} index={index} />
          ))}
        </Container>
      </section>

      <div className="dark-divider" />

      <section className="py-12">
        <h2 className="section-title">500+ học viên chọn Việt Tinh Nguyên</h2>
        <div className="mx-auto mt-8 grid max-w-3xl gap-7 px-4 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="text-center">
                <div className="relative mx-auto grid h-20 w-20 place-items-center">
                  <div className="absolute h-16 w-16 rounded-full bg-vtn-lime" />
                  <Icon className="relative h-12 w-12 text-vtn-blue" strokeWidth={1.6} />
                </div>
                <div className="mt-2 text-3xl font-black text-vtn-blue">
                  <StatCounter value={stat.value} />
                </div>
                <div className="text-xs font-bold text-[#6b5eb8]">{stat.label}</div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="overflow-hidden py-12">
        <h2 className="section-title">Đăng ký dễ dàng, học tập an tâm</h2>
        <div className="mx-auto mt-8 w-full max-w-4xl overflow-hidden px-4">
          <div
            className="flex gap-5 transition-transform duration-300"
            style={{ transform: `translateX(-${slide * 270}px)` }}
          >
            {[
              { img: "1503676260728-1c00da094a0b", step: "1", label: "Chọn khoá học" },
              { img: "1434030216411-0b793f4b4173", step: "2", label: "Điền đăng ký" },
              { img: "1524178232363-1fb2b075b655", step: "3", label: "Học trực tuyến" },
              { img: "1456406644174-8ddd4cd52a06", step: "4", label: "Nhận chứng chỉ" },
            ].map((item) => (
              <div key={item.step} className="relative h-[360px] w-[250px] shrink-0 overflow-hidden rounded-2xl">
                <Image
                  src={`https://images.unsplash.com/photo-${item.img}?w=400&q=80`}
                  alt={item.label}
                  fill
                  className="object-cover"
                  sizes="250px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-4 right-4">
                  <span className="inline-block rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">
                    Bước {item.step}
                  </span>
                  <p className="mt-2 text-base font-black text-white">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5 flex justify-center gap-2">
          {[0, 1].map((dot) => (
            <button
              key={dot}
              className={cn("h-2.5 w-2.5 rounded-full bg-[#c9c4ec]", slide === dot && "bg-vtn-blue")}
              onClick={() => setSlide(dot)}
              aria-label={`Chuyển slide ${dot + 1}`}
            />
          ))}
        </div>
      </section>
      <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </SitePageShell>
  )
}
