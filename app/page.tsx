"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { Headbanner } from "@/components/site/headbanner"
import { SiteSearch } from "@/components/site/site-search"
import { BlogPostModal } from "@/components/site/blog-post-modal"
import type { BlogPost } from "@/lib/types"
import { blogCategories, blogPosts, homeHeadbannerSlides } from "@/lib/site-data"
import { CourseExplorer } from "@/components/site/course-explorer"
import { HOME_NEWS_TABS, filterPostsForTab } from "@/lib/news-tabs"
import { cn } from "@/lib/utils"

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

const categoryLabel = (id: string) => blogCategories.find((c) => c.id === id)?.label ?? id

// HOME-08 · Số liệu uy tín — icon lấy từ bộ asset bàn giao, cao 140px.
const stats = [
  { label: "Đối tác liên kết", value: 15, icon: "/home/doitac-home08-icon.svg" },
  { label: "Khoá học", value: 54, icon: "/home/khoahoc-home08-icon.svg" },
  { label: "Khoá học đã diễn ra", value: 500, icon: "/home/khoacu-home08-icon.svg" },
]

// HOME-09 · Quy trình đăng ký — 8 ảnh đã bake sẵn số thứ tự và chú thích,
// nên alt phải chép đúng chữ trong ảnh (không có text overlay bằng HTML).
const learningSteps = [
  { id: "buoc-1", image: "/home/buoc1-home09-hddangky.png", alt: "Bước 1: Tư vấn nhu cầu học viên" },
  { id: "buoc-2", image: "/home/buoc2-home09-hddangky.png", alt: "Bước 2: Hướng dẫn đăng kí khoá học" },
  { id: "buoc-3", image: "/home/buoc3-home09-hddangky.png", alt: "Bước 3: Hướng dẫn và hỗ trợ nộp hồ sơ" },
  { id: "buoc-4", image: "/home/buoc4-home09-hddangky.png", alt: "Bước 4: Hướng dẫn đóng học phí" },
  {
    id: "buoc-5",
    image: "/home/buoc5-home09-hddangky.png",
    alt: "Bước 5: Hỗ trợ vào lớp và xử lí các vấn đề trong quá trình học đến khi lấy chứng chỉ",
  },
  { id: "buoc-6", image: "/home/buoc6-home09-hddangky.png", alt: "Bước 6: Gửi tài liệu và hỗ trợ thi cử" },
  { id: "buoc-7", image: "/home/buoc7-home09-hddangky.png", alt: "Bước 7: Kiểm tra và nhắc nhở thi kết thúc khoá" },
  { id: "buoc-8", image: "/home/buoc8-home09-hddangky.png", alt: "Bước 8: Cập nhật tình trạng và gửi chứng chỉ" },
]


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
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null)
  const hotOffers = useMemo(() => blogPosts.filter((p) => p.hotOffer), [])
  const [newsTab, setNewsTab] = useState(0)

  // HOME-09 · carousel 8 bước: track tràn viền, cuộn ngang có scroll-snap.
  // Dots phân trang theo bề rộng nhìn thấy được, nên số dots tự đổi theo màn hình.
  const stepsRef = useRef<HTMLUListElement>(null)
  const [stepPage, setStepPage] = useState(0)
  const [stepPages, setStepPages] = useState(1)

  useEffect(() => {
    const track = stepsRef.current
    if (!track) return
    const sync = () => {
      setStepPages(Math.max(1, Math.ceil(track.scrollWidth / track.clientWidth)))
      setStepPage(Math.round(track.scrollLeft / track.clientWidth))
    }
    sync()
    track.addEventListener("scroll", sync, { passive: true })
    window.addEventListener("resize", sync)
    return () => {
      track.removeEventListener("scroll", sync)
      window.removeEventListener("resize", sync)
    }
  }, [])

  function scrollToPage(page: number) {
    const track = stepsRef.current
    if (!track) return
    track.scrollTo({ left: page * track.clientWidth, behavior: "smooth" })
  }



  const filteredNews = useMemo(
    () => filterPostsForTab(HOME_NEWS_TABS[newsTab].id, blogPosts),
    [newsTab],
  )

  return (
    <SitePageShell>
      <Headbanner
        slides={homeHeadbannerSlides}
        title="Kết nối học tập — Đồng hành phát triển nghề nghiệp"
      />
      <SiteSearch className="-mt-[37px] max-[860px]:-mt-[48px]" />

      {/* HOME-03 · Đối tác uy tín — dải logo chạy ngang, dừng khi hover/focus */}
      <section id="partners" className="overflow-hidden py-16 md:py-20">
        <h2 className="section-title">Đối tác uy tín</h2>
        <div className="partner-marquee mt-12" tabIndex={0} aria-label="Danh sách đối tác liên kết">
          <div className="partner-marquee-track">
            {[0, 1].map((copy) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={copy}
                src="/home/dstruong-home03-doitac.png"
                alt={copy === 0 ? "Các trường đại học, cao đẳng liên kết với Việt Tinh Nguyên" : ""}
                aria-hidden={copy === 0 ? undefined : true}
                className="partner-marquee-img"
              />
            ))}
          </div>
        </div>
      </section>

      {/* HOME-04 · Khám phá các khoá học */}
      <section className="relative py-16 md:py-24">
        <h2 className="section-title">Khám phá các khoá học</h2>
        <Container className="mt-12">
          <CourseExplorer />
        </Container>
      </section>

      <section className="relative py-16 md:py-24">
        <h2 className="section-title">Hôm nay có gì mới?</h2>
        <p className="section-sub">
          Tin tức tuyển sinh, kinh nghiệm ôn luyện và những câu chuyện học viên
          được cập nhật liên tục mỗi tuần
        </p>
        <div className="no-scrollbar mt-[70px] flex justify-start gap-3 overflow-x-auto px-4 sm:justify-center">
          {HOME_NEWS_TABS.map((tab, index) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={newsTab === index}
              className={cn(
                "shrink-0 rounded-full px-5 py-2.5 text-[18px] font-bold transition",
                newsTab === index
                  ? "bg-vtn-primary text-white"
                  : "bg-white text-vtn-ink hover:bg-vtn-secondary",
              )}
              onClick={() => setNewsTab(index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <Container className="relative mt-12">
          <div className="grid min-w-0 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.slice(0, 6).map((post) => (
              <article key={post.slug} className="news-card interactive-lift">
                <button
                  type="button"
                  className="block w-full text-left"
                  onClick={() => setSelectedPost(post)}
                  aria-label={`Đọc nhanh: ${post.title}`}
                >
                  <div className="news-card-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.image} alt="" aria-hidden="true" />
                  </div>
                  <div className="news-card-body">
                    <span className="news-card-tag">{categoryLabel(post.categoryId)}</span>
                    <h3 className="news-card-title">{post.title}</h3>
                    <p className="news-card-excerpt">{post.excerpt}</p>
                    <span className="news-card-meta">{formatDate(post.publishedAt)}</span>
                  </div>
                </button>
              </article>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep">
              <Link href="/blog">Xem thêm</Link>
            </Button>
          </div>
        </Container>
      </section>

      <section className="relative py-16 md:py-24">
        <h2 className="section-title">Ưu đãi hot, đăng ký ngay!</h2>
        <p className="section-sub">
          Học phí ưu đãi và quà tặng có thời hạn — đăng ký sớm để giữ suất với
          mức tốt nhất
        </p>
        <Container className="mt-12 max-w-5xl">
          <div className="grid auto-rows-fr gap-5 md:grid-cols-3">
            {hotOffers.slice(0, 3).map((offer) => (
              <OfferCard
                key={offer.slug}
                title={offer.title}
                imageUrl={offer.image}
                className=""
                aria-label={`Mở ưu đãi ${offer.title}`}
                onClick={() => setSelectedPost(offer)}
              />
            ))}
          </div>
        </Container>
      </section>

      {/* HOME-07 · Banner — Chạm lộ trình nghề nghiệp (tràn viền, safezone 1200px ở giữa) */}
      <section className="py-16 md:py-24" aria-label="Chạm lộ trình nghề nghiệp">
        <Link href="/khoa-hoc" className="career-banner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/home/banner-home07-infobanner.jpg"
            alt="Đừng để thiếu chứng chỉ chậm lộ trình nghề nghiệp — xem các khoá học"
          />
        </Link>
      </section>

      {/* HOME-08 · Số liệu uy tín — nền sáng, icon bàn giao chỉ có tím + lime */}
      <section className="py-16 md:py-24">
        <h2 className="section-title">500+ học viên chọn Việt Tinh Nguyên</h2>
        <Container className="mt-[70px]">
          <div className="grid gap-12 sm:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={stat.icon} alt="" aria-hidden="true" className="mx-auto block h-[140px] w-auto" />
                <div className="tabular mt-5 text-[84px] font-black leading-none text-vtn-ink xl:text-[156px]">
                  <StatCounter value={stat.value} />
                </div>
                <div className="mt-2 text-[16px] font-black uppercase tracking-wide text-vtn-ink xl:text-[20px]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* HOME-09 · Đăng ký dễ dàng, học tập an tâm */}
      <section className="overflow-hidden py-16 md:py-24">
        <h2 className="section-title">Đăng ký dễ dàng, học tập an tâm</h2>
        <p className="section-sub">
          Tám bước rõ ràng từ lúc tư vấn đến khi cầm chứng chỉ trên tay — bạn
          luôn biết mình đang ở đâu trên lộ trình
        </p>
        {/* Track tràn viền, card ló ra hai bên; dots phân trang theo bề rộng màn hình. */}
        <div className="mt-[70px]">
          <ul
            ref={stepsRef}
            className="steps-track no-scrollbar"
            aria-label="Quy trình đăng ký gồm 8 bước"
          >
            {learningSteps.map((step) => (
              <li key={step.id} className="steps-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={step.image} alt={step.alt} loading="lazy" />
              </li>
            ))}
          </ul>
          {/* Luôn giữ chỗ cho hàng dots để trang không giật khi số dots tính xong sau mount. */}
          <div className="steps-dots" role="tablist" aria-label="Chọn trang">
            {stepPages > 1
              ? Array.from({ length: stepPages }, (_, page) => (
                  <button
                    key={page}
                    type="button"
                    role="tab"
                    aria-selected={page === stepPage}
                    aria-label={`Trang ${page + 1} trên ${stepPages}`}
                    data-active={page === stepPage ? "true" : undefined}
                    onClick={() => scrollToPage(page)}
                  />
                ))
              : null}
          </div>
        </div>
      </section>
      <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </SitePageShell>
  )
}
