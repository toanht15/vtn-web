"use client"

import { useMemo, useState, type ComponentProps, type ReactNode } from "react"
import Link from "next/link"

import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { Headbanner } from "@/components/site/headbanner"
import { SiteSearch } from "@/components/site/site-search"
import { onDemandDialog, useIdlePreload } from "@/components/site/on-demand-dialog"
import type { BlogCategory, BlogPost, Category, ExplorerCourse, HeadbannerSlide, RecentClass } from "@/lib/types"
import type { BlogPostModal } from "@/components/site/blog-post-modal"
import type { CareerBanner as CareerBannerData } from "@/lib/career-banner"
import { CareerBanner } from "@/components/site/career-banner"
import { CourseExplorer } from "@/components/site/course-explorer"
import { CardRail } from "@/components/site/card-rail"
import { StatsBand } from "@/components/site/stats-band"
import { RecentClasses } from "@/components/site/recent-classes"
import { StepsCarousel } from "@/components/site/steps-carousel"
import { HOME_NEWS_LIMIT, HOME_NEWS_TABS, filterPostsForTab, homeHotOffers } from "@/lib/news-tabs"
import { staticAvifSrcSet } from "@/lib/static-avif"

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

// HOME-08 · Số liệu uy tín — icon lấy từ bộ asset bàn giao, cao 140px.
const stats = [
  { label: "Đối tác liên kết", value: 15, icon: "/home/doitac-home08-icon.svg" },
  { label: "Khoá học", value: 54, icon: "/home/khoahoc-home08-icon.svg" },
  { label: "Khoá học đã diễn ra", value: 500, icon: "/home/khoacu-home08-icon.svg" },
]

// HOME-09 · Quy trình đăng ký — 8 ảnh đã bake sẵn số thứ tự và chú thích,
// nên alt phải chép đúng chữ trong ảnh (không có text overlay bằng HTML).
const learningSteps = [
  { id: "buoc-1", image: "/home/buoc1-home09-hddangky.webp", alt: "Bước 1: Tư vấn nhu cầu học viên" },
  { id: "buoc-2", image: "/home/buoc2-home09-hddangky.webp", alt: "Bước 2: Hướng dẫn đăng kí khoá học" },
  { id: "buoc-3", image: "/home/buoc3-home09-hddangky.webp", alt: "Bước 3: Hướng dẫn và hỗ trợ nộp hồ sơ" },
  { id: "buoc-4", image: "/home/buoc4-home09-hddangky.webp", alt: "Bước 4: Hướng dẫn đóng học phí" },
  {
    id: "buoc-5",
    image: "/home/buoc5-home09-hddangky.webp",
    alt: "Bước 5: Hỗ trợ vào lớp và xử lí các vấn đề trong quá trình học đến khi lấy chứng chỉ",
  },
  { id: "buoc-6", image: "/home/buoc6-home09-hddangky.webp", alt: "Bước 6: Gửi tài liệu và hỗ trợ thi cử" },
  { id: "buoc-7", image: "/home/buoc7-home09-hddangky.webp", alt: "Bước 7: Kiểm tra và nhắc nhở thi kết thúc khoá" },
  { id: "buoc-8", image: "/home/buoc8-home09-hddangky.webp", alt: "Bước 8: Cập nhật tình trạng và gửi chứng chỉ" },
]


type HomePageProps = {
  headbannerSlides: HeadbannerSlide[]
  /** <h1> ẩn của trang (đúng headline in trong ảnh Headbanner); sửa ở Trang quản trị → Banner. */
  headbannerTitle: string
  careerBanner: CareerBannerData
  blogCategories: BlogCategory[]
  /** Chỉ các bài Trang chủ có thể hiện (homePosts) — server đã cắt gọn. */
  posts: BlogPost[]
  explorer: { categories: Category[]; courses: ExplorerCourse[]; instructors: Record<string, ReactNode> }
  recentClasses: RecentClass[]
}

const PARTNERS_IMAGE = "/home/dstruong-home03-doitac.webp"

const blogPostDialog = onDemandDialog<ComponentProps<typeof BlogPostModal>>(() => import("@/components/site/blog-post-modal").then((m) => m.BlogPostModal))

export function HomePage({ headbannerSlides, headbannerTitle, careerBanner, blogCategories, posts, explorer, recentClasses }: HomePageProps) {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null)
  const hotOffers = useMemo(() => homeHotOffers(posts), [posts])
  const [newsTab, setNewsTab] = useState(0)
  useIdlePreload(blogPostDialog.preload)

  const filteredNews = useMemo(() => filterPostsForTab(HOME_NEWS_TABS[newsTab].id, posts), [newsTab, posts])
  const categoryLabel = (id: string) => blogCategories.find((c) => c.id === id)?.label ?? id

  return (
    <SitePageShell page="home">
      <Headbanner slides={headbannerSlides} title={headbannerTitle} />
      <SiteSearch className="-mt-[37px] max-[860px]:-mt-[48px]" />

      {/* HOME-03 · Đối tác uy tín — dải logo chạy ngang, dừng khi hover/focus */}
      <section id="partners" className="vtn-section-lead overflow-hidden">
        <h2 className="section-title">Đối tác uy tín</h2>
        <div className="partner-marquee mt-12" tabIndex={0} aria-label="Danh sách đối tác liên kết">
          <div className="partner-marquee-track">
            {[0, 1].map((copy) => (
              <picture key={copy} className="contents">
                <source type="image/avif" srcSet={staticAvifSrcSet(PARTNERS_IMAGE) ?? undefined} sizes="2904px" />
                {/* `low`: dải này lọt vào màn hình đầu trên điện thoại, đừng giành mạng với Headbanner. */}
                <img
                  src={PARTNERS_IMAGE}
                  width={2904}
                  height={432}
                  loading="lazy"
                  fetchPriority="low"
                  alt={copy === 0 ? "Các trường đại học, cao đẳng liên kết với Việt Tinh Nguyên" : ""}
                  aria-hidden={copy === 0 ? undefined : true}
                  className="partner-marquee-img"
                />
              </picture>
            ))}
          </div>
        </div>
      </section>

      {/* HOME-04 · Khám phá các khoá học */}
      <section className="vtn-section relative">
        <h2 className="section-title">Khám phá các khoá học</h2>
        <p className="section-intro">
          Cập nhật thông tin các khoá học mới nhất của những lớp bồi dưỡng chứng chỉ ngắn hạn
          <br />
          được cung cấp từ nhiều trường đại học, cao đẳng uy tín
        </p>
        <Container className="mt-14">
          <CourseExplorer {...explorer} />
        </Container>
      </section>

      {/* HOME-05 · Hôm nay có gì mới? */}
      <section className="vtn-section relative">
        <h2 className="section-title">Hôm nay có gì mới?</h2>
        <div className="news-tabs no-scrollbar px-4" role="group" aria-label="Lọc tin">
          {HOME_NEWS_TABS.map((tab, index) => (
            <button key={tab.id} type="button" aria-pressed={newsTab === index} className="news-tab" onClick={() => setNewsTab(index)}>
              {tab.label}
            </button>
          ))}
        </div>
        <Container className="mt-[54px]">
          <CardRail label="Tin mới" className="news-rail">
            {filteredNews.slice(0, HOME_NEWS_LIMIT).map((post) => (
              <button key={post.slug} type="button" className="news-card" onClick={() => setSelectedPost(post)} aria-label={`Đọc bài: ${post.title}`}>
                <div className="news-card-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.image} alt="" aria-hidden="true" width={600} height={400} loading="lazy" />
                </div>
                <div className="news-card-body">
                  <h3 className="news-card-title">{post.title}</h3>
                  <p className="news-card-excerpt">{post.excerpt}</p>
                  <div className="news-card-foot">
                    <span>{formatDate(post.publishedAt)}</span>
                    <span className="news-card-tag">{categoryLabel(post.categoryId)}</span>
                  </div>
                </div>
              </button>
            ))}
          </CardRail>
          <div className="mt-[50px] text-center">
            <Link href="/blog" className="inline-flex h-[44px] items-center rounded-[22px] bg-vtn-primary px-7 text-[16px] font-black text-white transition hover:-translate-y-0.5 hover:brightness-[.92]">
              Xem thêm
            </Link>
          </div>
        </Container>
      </section>

      {/* HOME-06 · Ưu đãi hot, đăng ký ngay! */}
      <section className="vtn-section relative">
        <h2 className="section-title">Ưu đãi hot, đăng ký ngay!</h2>
        <Container className="mt-[62px]">
          <CardRail label="Ưu đãi hot">
            {hotOffers.map((offer) => (
              <button key={offer.slug} type="button" className="offer-tile" onClick={() => setSelectedPost(offer)} aria-label={`Mở ưu đãi: ${offer.title}`}>
                <div className="offer-tile-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={offer.image} alt="" aria-hidden="true" width={600} height={400} loading="lazy" />
                </div>
                <div className="offer-tile-body">
                  <h3>{offer.title}</h3>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/home/arrow-home06-button.svg" alt="" aria-hidden="true" loading="lazy" />
                </div>
              </button>
            ))}
          </CardRail>
        </Container>
      </section>

      {/* HOME-07 · Banner nghề nghiệp — tràn hết bề ngang */}
      <section className="vtn-section" aria-label="Chạm lộ trình nghề nghiệp">
        <CareerBanner banner={careerBanner} />
      </section>

      {/* HOME-08 · Số liệu uy tín — nền sáng, icon bàn giao chỉ có tím + lime */}
      <section className="vtn-section">
        <h2 className="section-title">500+ học viên chọn Việt Tinh Nguyên</h2>
        <Container className="mt-[70px]">
          <StatsBand stats={stats} />
        </Container>
        <Container className="mt-[72px]">
          <RecentClasses entries={recentClasses} />
        </Container>
      </section>

      {/* HOME-09 · Đăng ký dễ dàng, học tập an tâm */}
      <section className="vtn-section overflow-hidden">
        <h2 className="section-title">Đăng ký dễ dàng, học tập an tâm</h2>
        <div className="mt-[70px]">
          <StepsCarousel steps={learningSteps} />
        </div>
      </section>

      {selectedPost ? (
        <blogPostDialog.Dialog
          key={selectedPost.slug}
          post={selectedPost}
          categoryLabel={categoryLabel(selectedPost.categoryId)}
          onClose={() => setSelectedPost(null)}
        />
      ) : null}
    </SitePageShell>
  )
}
