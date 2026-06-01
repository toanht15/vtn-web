"use client"

import { useState } from "react"
import { ArrowRight, Bot, Calendar, Eye, Search } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const categories = ["Tất cả", "Ưu đãi", "Sự kiện", "Tin tức", "Cộng đồng"]

export default function BlogPage() {
  const { openChat } = useChatModal()
  const [active, setActive] = useState(0)

  const feature = newsPosts[3]
  const list = newsPosts.filter((post) => {
    if (active === 0) return true
    return post.tag === categories[active]
  })

  return (
    <SitePageShell
      hero={{
        eyebrow: "Blog & Tin tức",
        title: (
          <>
            Cập nhật <span className="text-vtn-blue">giáo dục &amp; nghề nghiệp</span>
          </>
        ),
        subtitle:
          "Tin tức ngành, lịch khai giảng, ưu đãi và câu chuyện học viên — tất cả ở một nơi.",
      }}
    >
      <section className="bg-white py-5">
        <Container className="no-scrollbar flex justify-start gap-2 overflow-x-auto sm:justify-center">
          {categories.map((category, index) => (
            <button
              key={category}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition",
                active === index
                  ? "border-vtn-blue bg-vtn-blue text-white"
                  : "border-vtn-line text-vtn-muted hover:border-vtn-blue hover:text-vtn-blue",
              )}
              onClick={() => setActive(index)}
            >
              {category}
            </button>
          ))}
        </Container>
      </section>

      <section className="section">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
            <div>
              {/* Featured */}
              <Link href={`/blog/${feature.slug}`} className="group block">
                <div className="overflow-hidden rounded-2xl">
                  <img
                    src="https://picsum.photos/seed/blog-feature/900/520"
                    alt={feature.title}
                    className="h-[300px] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-center gap-3 text-xs font-semibold text-vtn-muted">
                  <span className="rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">{feature.tag}</span>
                  <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />13/5/2026</span>
                  <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" />1.4K</span>
                </div>
                <h2 className="mt-2 text-[clamp(20px,2.6vw,26px)] font-extrabold leading-tight text-vtn-ink group-hover:text-vtn-blue">
                  {feature.title}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-vtn-muted">{feature.excerpt}</p>
              </Link>

              <hr className="my-10 border-vtn-line" />

              <div className="grid gap-6 sm:grid-cols-2">
                {list.map((post, index) => (
                  <Link key={`${post.title}-${index}`} href={`/blog/${post.slug ?? index + 1}`} className="group">
                    <Card className="flex h-full flex-col overflow-hidden rounded-2xl border border-vtn-line bg-white shadow-[var(--shadow-sm)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]">
                      <div className="relative overflow-hidden">
                        <img
                          src={`https://picsum.photos/seed/blog${index + 1}/600/332`}
                          alt={post.title}
                          className="h-[176px] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        {post.tag ? (
                          <span className="absolute left-3 top-3 rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark shadow-sm">
                            {post.tag}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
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
                  </Link>
                ))}
              </div>

              <div className="mt-10 text-center">
                <Button variant="outline" className="h-11">Xem thêm bài viết</Button>
              </div>
            </div>

            <aside className="lg:sticky lg:top-6 lg:self-start">
              <h2 className="text-xl font-extrabold text-vtn-ink">
                Ưu đãi <span className="text-vtn-blue">hot</span>
              </h2>
              <div className="mt-5 grid gap-5">
                {offers.map((offer, index) => (
                  <OfferCard key={index} title={offer.title} imageUrl={offer.imageUrl} />
                ))}
              </div>

              <button
                className="mt-8 flex w-full items-center gap-3 rounded-2xl border border-vtn-line bg-white p-3 text-left transition hover:border-vtn-blue"
                onClick={openChat}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-vtn-lime text-vtn-dark">
                  <Bot className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-vtn-ink">Cần hỗ trợ nhanh?</span>
                  <span className="block text-xs text-vtn-muted">Chat với tư vấn viên ngay</span>
                </span>
                <Search className="h-4 w-4 shrink-0 text-vtn-blue" />
              </button>
            </aside>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
    </SitePageShell>
  )
}
