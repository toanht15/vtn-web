"use client"

import { useState } from "react"
import { Bot, ChevronRight, Search } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
        <div className="mx-auto flex max-w-4xl items-center overflow-hidden rounded-full bg-vtn-purple p-2 text-white">
          {categories.map((category, index) => (
            <button
              key={`${category}-${index}`}
              className={cn(
                "flex flex-1 justify-center min-h-10 items-center gap-2 px-2 text-xs font-bold transition hover:bg-white/10",
                active === index && "rounded-full bg-white/20",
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
              <h1 className="text-[28px] font-black text-vtn-purple">Tin tức</h1>
              <img
                src="https://picsum.photos/seed/blog-feature/900/520"
                alt="Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn"
                className="mt-5 h-[260px] w-full rounded-[20px] object-cover"
              />
              <div className="mt-4 text-xs font-semibold text-vtn-purple">13/5/2026 · 1.4K lượt xem</div>
              <h2 className="mt-2 text-[22px] font-bold leading-tight">
                Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.
              </h2>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {newsPosts.slice(0, 6).map((post, index) => (
                  <Link key={`${post.title}-${index}`} href={`/blog/${post.slug ?? index + 1}`}>
                    <Card data-card={index} className="overflow-hidden rounded-2xl border-0 shadow-md transition hover:shadow-lg hover:-translate-y-0.5">
                      <img
                        src={`https://picsum.photos/seed/blog${index + 1}/600/332`}
                        alt={post.title}
                        className="h-[166px] w-full object-cover"
                      />
                      <div className="flex items-center gap-3 bg-vtn-purple p-4 text-white">
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-white/75">{post.meta}</div>
                          <h3 className="mt-1 text-sm font-black leading-snug">{post.title}</h3>
                        </div>
                        <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[5px] bg-vtn-red">
                          <ChevronRight className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
                        </span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Button className=" bg-vtn-red h-auto hover:bg-[#e03c31]">Xem thêm</Button>
              </div>
            </div>

            <aside>
              <h2 className="text-[28px] font-black text-vtn-purple">Ưu đãi hot</h2>
              <div className="mt-5 grid gap-5">
                {offers.map((offer, index) => (
                  <OfferCard key={index} title={offer.title} imageUrl={offer.imageUrl} />
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-purple">
                  <Bot className="h-5 w-5" />
                </span>
                <div className="flex flex-1 items-center gap-2 rounded-full bg-vtn-purple px-4 py-2 text-white" onClick={openChat}>
                  <Input className="h-7 border-0 bg-transparent px-0 text-xs text-white placeholder:text-white/70 focus-visible:ring-0" placeholder="Bạn muốn tìm thông tin gì" readOnly />
                  <Search className="h-3.5 w-3.5" />
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
    </SitePageShell>
  )
}
