"use client"

import { useState } from "react"
import { MessageCircle } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const categories = ["Mới nhất", "Ưu đãi", "Sự kiện", "Tin tức", "Cộng đồng"]

export default function BlogPage() {
  const { openChat } = useChatModal()
  const [active, setActive] = useState(0)

  const activeCategory = categories[active]
  const filteredPosts =
    activeCategory === "Mới nhất"
      ? newsPosts
      : newsPosts.filter((post) => post.tag === activeCategory)
  const posts = filteredPosts.length ? filteredPosts : newsPosts
  const featured = posts[0]

  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-lavender"
      headerProps={{ logoVariant: "grid" }}
      headerBackground={
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#eff6ff_0%,#f8fafc_72%,#fff7ed_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-vtn-graybar/70" />
        </>
      }
      headerContent={
        <Container className="relative z-10 pb-12 pt-10">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-vtn-blue/20 bg-white px-3 py-1.5 text-xs font-bold text-vtn-blue">
              Tin tức giáo dục và thông tin tuyển sinh
            </span>
            <h1 className="mt-5 text-[clamp(34px,6vw,58px)] font-black leading-[1.07] text-vtn-dark">
              Đọc thông tin trước khi ra quyết định học.
            </h1>
            <p className="mt-4 text-base leading-8 text-slate-700">
              Cập nhật lịch khai giảng, ưu đãi và chính sách học tập với nhãn nội dung rõ
              ràng, không trộn lẫn tin tức với lời kêu gọi đăng ký.
            </p>
          </div>
        </Container>
      }
    >
      <section className="section-block bg-white">
        <Container>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {categories.map((category, index) => (
              <button
                key={`${category}-${index}`}
                type="button"
                aria-pressed={active === index}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors duration-200",
                  active === index
                    ? "border-vtn-blue bg-vtn-blue text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-vtn-blue/40 hover:bg-vtn-blue/5",
                )}
                onClick={() => setActive(index)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <Link href={`/blog/${featured.slug}`} className="block">
                <Card className="interactive-card overflow-hidden border-vtn-blue/10 shadow-none">
                  <div className="media-frame relative h-[280px] rounded-none">
                    <Image
                      src="https://picsum.photos/seed/blog-feature/900/520"
                      alt={`Minh họa bài viết nổi bật: ${featured.title}`}
                      fill
                      sizes="(min-width: 1024px) 760px, 100vw"
                      className="media-img"
                    />
                  </div>
                  <div className="p-5 sm:p-6">
                    <span className="inline-flex rounded-full bg-vtn-soft px-3 py-1 text-[11px] font-black text-vtn-blue">
                      {featured.tag}
                    </span>
                    <p className="mt-3 text-xs font-semibold text-slate-500">{featured.meta}</p>
                    <h2 className="mt-2 text-2xl font-black leading-tight text-vtn-dark">
                      {featured.title}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{featured.excerpt}</p>
                  </div>
                </Card>
              </Link>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {posts.slice(1, 7).map((post, index) => (
                  <Link key={`${post.title}-${index}`} href={`/blog/${post.slug ?? index + 1}`} className="block">
                    <Card className="interactive-card h-full overflow-hidden border-vtn-blue/10 shadow-none">
                      <div className="media-frame relative h-[166px] rounded-none">
                        <Image
                          src={`https://picsum.photos/seed/blog${index + 1}/600/332`}
                          alt={`Minh họa bài viết: ${post.title}`}
                          fill
                          sizes="(min-width: 768px) 50vw, 100vw"
                          className="media-img"
                        />
                      </div>
                      <div className="p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-vtn-soft px-3 py-1 text-[11px] font-black text-vtn-blue">
                            {post.tag}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">{post.meta}</span>
                        </div>
                        <h3 className="mt-3 text-sm font-black leading-snug text-vtn-dark">{post.title}</h3>
                        <p className="mt-2 text-xs leading-6 text-slate-600">{post.excerpt}</p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>

            <aside>
              <Card className="surface-card border-vtn-blue/10 p-5 shadow-none">
                <h2 className="text-lg font-black text-vtn-dark">Cần tìm thông tin cụ thể?</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Bạn có thể hỏi về lịch khai giảng, hồ sơ hoặc chứng chỉ trước khi đăng ký.
                </p>
                <Button className="btn-red mt-5 h-11 px-5" onClick={openChat}>
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Hỏi tư vấn viên
                </Button>
              </Card>

              <h2 className="mt-8 text-xl font-black text-vtn-dark">Ưu đãi cần xác nhận</h2>
              <div className="mt-4 grid gap-5">
                {offers.map((offer) => (
                  <OfferCard key={offer.title} title={offer.title} imageUrl={offer.imageUrl} />
                ))}
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
