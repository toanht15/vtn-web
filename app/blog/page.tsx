"use client"

import { useState } from "react"
import { Bot, ChevronRight, Search } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const categories = ["Ưu đãi", "Sự kiện", "Tin tức", "Trường học", "Tài liệu", "Cộng đồng", "Thư viện"]

export default function BlogPage() {
  const { openChat } = useChatModal()
  const [active, setActive] = useState(2)

  return (
    <SitePageShell headerClassName="bg-vtn-lavender" headerProps={{ logoVariant: "grid" }}>
      <section className="px-4 py-5">
        <div className="mx-auto flex max-w-4xl items-center overflow-hidden rounded-lg border border-vtn-border bg-white p-2 text-vtn-blue" role="tablist" aria-label="Danh mục bài viết">
          {categories.map((category, index) => (
            <button
              key={`${category}-${index}`}
              role="tab"
              aria-selected={active === index}
              className={cn(
                "flex min-h-10 flex-1 justify-center rounded-md px-2 text-xs font-bold transition hover:bg-vtn-blue-soft",
                active === index && "bg-vtn-blue text-white",
              )}
              onClick={() => setActive(index)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section className="relative py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <div>
              <p className="text-sm font-semibold text-vtn-muted">Cập nhật đào tạo</p>
              <h1 className="mt-1 text-[clamp(28px,4vw,42px)] font-black text-vtn-blue-ink">Tin tức</h1>
              <img
                src="https://picsum.photos/seed/blog-feature/900/520"
                alt="Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn"
                className="mt-5 h-[260px] w-full rounded-xl object-cover saturate-[0.85]"
              />
              <div className="mt-4 text-xs font-semibold text-vtn-blue">13/5/2026 · 1.4K lượt xem</div>
              <h2 className="mt-2 text-[22px] font-bold leading-tight text-vtn-blue-ink">
                Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.
              </h2>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {newsPosts.slice(0, 6).map((post, index) => (
                  <Link key={`${post.title}-${index}`} href={`/blog/${post.slug ?? index + 1}`}>
                    <Card data-card={index} className="overflow-hidden rounded-lg border-vtn-border bg-white shadow-sm transition hover:border-vtn-blue/45 hover:shadow-[0_14px_34px_rgba(8,47,73,.12)]">
                      <img
                        src={`https://picsum.photos/seed/blog${index + 1}/600/332`}
                        alt={post.title}
                        className="h-[166px] w-full object-cover saturate-[0.85]"
                      />
                      <div className="flex items-center gap-3 p-4 text-vtn-dark">
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-vtn-muted">{post.meta}</div>
                          <h3 className="mt-1 text-sm font-black leading-snug text-vtn-blue-ink">{post.title}</h3>
                        </div>
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-vtn-blue-soft text-vtn-blue">
                          <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
                        </span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Button variant="outline" className="h-auto rounded-lg border-vtn-border bg-white px-5 py-3 text-vtn-blue hover:bg-vtn-blue-soft">Xem thêm</Button>
              </div>
            </div>

            <aside>
              <h2 className="text-[28px] font-black text-vtn-blue-ink">Ưu đãi cần xác nhận</h2>
              <div className="mt-5 grid gap-5">
                {offers.map((offer, index) => (
                  <OfferCard key={index} title={offer.title} imageUrl={offer.imageUrl} />
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-vtn-blue-soft text-vtn-blue">
                  <Bot className="h-5 w-5" />
                </span>
                <button className="flex flex-1 items-center gap-2 rounded-lg bg-vtn-blue px-4 py-3 text-white" onClick={openChat} type="button">
                  <span className="flex-1 text-left text-xs text-white/85">Bạn muốn tìm thông tin gì</span>
                  <Search className="h-3.5 w-3.5" />
                </button>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
    </SitePageShell>
  )
}
