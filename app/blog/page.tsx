"use client"

import { useState } from "react"
import { Bot, Building2, ChevronRight, Search } from "lucide-react"

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

import Image from "next/image"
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

const categories = ["Ưu đãi", "Sự kiện", "Tin tức", "school", "docs", "Cộng đồng", "Thư viện"]

export default function BlogPage() {
  const { openChat } = useChatModal()
  const [active, setActive] = useState(2)

  return (
    <SitePageShell headerClassName="bg-vtn-lavender" headerProps={{ logoVariant: "grid" }}>
      <section className="px-4 py-5">
        <div className="mx-auto flex max-w-4xl items-center overflow-hidden rounded-full bg-vtn-blue p-2 text-white">
          {categories.map((category, index) => (
            <button
              key={`${category}-${index}`}
              className={cn(
                "flex flex-1 justify-center min-h-10 items-center gap-2 px-2 text-xs font-black transition hover:bg-white/10",
                active === index && "rounded-full bg-white/20",
              )}
              onClick={() => setActive(index)}
            >
              {category === "school" ? <Building2 className="h-4 w-4" /> : category === "docs" ? <FacebookIcon className="h-4 w-4" /> : category}
            </button>
          ))}
        </div>
      </section>

      <section className="relative py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <div>
              <h1 className="text-[28px] font-black text-vtn-blue">Tin tức</h1>
              <div className="relative mt-5 h-[260px] overflow-hidden rounded-[20px]">
                <Image
                  src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900&q=80"
                  alt="Bộ trưởng Bộ GD&ĐT rà soát hội thi"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 700px"
                  priority
                />
              </div>
              <div className="mt-4 text-xs font-bold text-vtn-blue">24/5/2026 · 2.8K lượt xem</div>
              <h2 className="mt-2 text-[24px] font-black leading-tight">
                Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.
              </h2>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {newsPosts.slice(0, 6).map((post, index) => (
                  <Link key={`${post.title}-${index}`} href={`/blog/${post.slug ?? index + 1}`}>
                    <Card data-card={index} className="overflow-hidden rounded-2xl border-0 shadow-md transition hover:shadow-lg">
                      <div data-img className="relative h-[166px]">
                        <Image
                          src={`https://images.unsplash.com/photo-${["1456406644174-8ddd4cd52a06","1434030216411-0b793f4b4173","1427504494785-3a9ca7044f45","1509062522246-3755977927d7","1524178232363-1fb2b075b655","1503676260728-1c00da094a0b"][index % 6]}?w=500&q=75`}
                          alt={post.title}
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 100vw, 50vw"
                        />
                      </div>
                      <div className="flex items-center gap-3 bg-vtn-blue p-4 text-white">
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-white/75">{post.meta}</div>
                          <h3 className="mt-1 text-sm font-black leading-snug">{post.title}</h3>
                        </div>
                        <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[5px] bg-vtn-lime">
                          <ChevronRight className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
                        </span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Button className=" bg-vtn-blue h-auto hover:bg-[#241f7a]">Xem thêm</Button>
              </div>
            </div>

            <aside>
              <h2 className="text-[28px] font-black text-vtn-blue">Ưu đãi hot</h2>
              <div className="mt-5 grid gap-5">
                {offers.map((offer, index) => (
                  <OfferCard key={index} title={offer.title} index={index} />
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-blue">
                  <Bot className="h-5 w-5" />
                </span>
                <div className="flex flex-1 items-center gap-2 rounded-full bg-vtn-blue px-4 py-2 text-white" onClick={openChat}>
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
