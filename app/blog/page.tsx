"use client"

import { useMemo, useState } from "react"
import { ChevronRight, Search } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const categories = ["Tất cả", "Ưu đãi", "Sự kiện", "Tin tức", "Cộng đồng", "Tài liệu"]

export default function BlogPage() {
  const { openChat } = useChatModal()
  const [active, setActive] = useState(0)

  const filtered = useMemo(
    () => (active === 0 ? newsPosts : newsPosts.filter((p) => p.tag === categories[active])),
    [active],
  )

  const featuredPost = newsPosts[0]
  const gridPosts = (filtered.length > 1 ? filtered : newsPosts).slice(1)

  return (
    <SitePageShell
      headerClassName="relative overflow-hidden bg-vtn-purple"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerBackground={
        <>
          <div className="hero-dots absolute inset-0" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-vtn-lime/25 blur-[70px]" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white/8 blur-[60px]" />
        </>
      }
      headerContent={
        <div className="pb-10 pt-3 text-center text-white">
          <h1 className="text-[clamp(26px,4vw,42px)] font-black tracking-tight">
            Tin tức &amp; Blog
          </h1>
          <p className="mt-2 text-[14px] text-white/70">
            Cập nhật thông tin giáo dục, khóa học và ưu đãi mới nhất
          </p>
        </div>
      }
    >
      {/* Category tabs */}
      <div className="sticky top-0 z-30 border-b border-[#ede9ff] bg-white/95 px-4 py-3 backdrop-blur-sm">
        <div className="no-scrollbar mx-auto flex max-w-5xl gap-2 overflow-x-auto">
          {categories.map((cat, i) => (
            <button
              key={cat}
              className={cn(
                "shrink-0 rounded-full border border-vtn-purple px-4 py-2 text-xs font-bold text-vtn-purple transition hover:bg-vtn-purple/10",
                active === i && "bg-vtn-purple text-white hover:bg-vtn-purple",
              )}
              onClick={() => setActive(i)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main content */}
      <section className="py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
            {/* Left column */}
            <div>
              {/* Featured post */}
              {featuredPost && (
                <Link
                  href={`/blog/${featuredPost.slug ?? "1"}`}
                  className="group mb-8 block overflow-hidden rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,.07)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_36px_rgba(81,66,243,.15)]"
                >
                  <div className="relative h-[280px] overflow-hidden">
                    <img
                      src="https://picsum.photos/seed/blog-feature/1200/600"
                      alt={featuredPost.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-vtn-purple px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                      {featuredPost.tag}
                    </span>
                  </div>
                  <div className="p-6">
                    <p className="text-[11px] text-vtn-dark/40">{featuredPost.meta}</p>
                    <h2 className="mt-2 text-[18px] font-black leading-snug text-vtn-dark">
                      {featuredPost.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-vtn-dark/60">
                      {featuredPost.excerpt}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-bold text-vtn-purple">
                      Đọc thêm <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              )}

              {/* Post grid */}
              <div className="grid gap-5 sm:grid-cols-2">
                {gridPosts.slice(0, 6).map((post, index) => (
                  <Link
                    key={`${post.title}-${index}`}
                    href={`/blog/${post.slug ?? index + 2}`}
                    className="news-card"
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={`https://picsum.photos/seed/blog${index + 2}/600/332`}
                        alt={post.title}
                        className="h-[160px] w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-vtn-purple px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                        {post.tag}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-[10px] text-vtn-dark/40">{post.meta}</p>
                      <h3 className="mt-1 line-clamp-2 text-[13px] font-black leading-snug text-vtn-dark">
                        {post.title}
                      </h3>
                      <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-vtn-purple">
                        Đọc thêm <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Button className="btn-red h-auto">Xem thêm bài viết</Button>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-7">
              <div>
                <h2 className="text-lg font-black text-vtn-purple">Ưu đãi hot</h2>
                <div className="mt-4 space-y-4">
                  {offers.map((offer, index) => (
                    <OfferCard key={index} title={offer.title} imageUrl={offer.imageUrl} />
                  ))}
                </div>
              </div>

              <div
                className="flex cursor-pointer items-center gap-3 rounded-2xl bg-vtn-purple p-4 text-white transition hover:bg-[#4636e8]"
                onClick={openChat}
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-vtn-lime text-vtn-purple">
                  <Search className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-black">Tìm khóa học nhanh</p>
                  <p className="mt-0.5 text-[11px] text-white/60">Hỏi AI về khóa học phù hợp</p>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
