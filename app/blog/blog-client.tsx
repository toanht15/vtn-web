"use client"

import { useState } from "react"
import { Bot, Building2, ChevronRight, FileText, Search } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const categories = [
  { label: "Ưu đãi" },
  { label: "Sự kiện" },
  { label: "Tin tức" },
  { label: "Trường học", icon: Building2 },
  { label: "Tài liệu", icon: FileText },
  { label: "Cộng đồng" },
  { label: "Thư viện" },
]

export function BlogClient() {
  const { openChat } = useChatModal()
  const [active, setActive] = useState(2)

  return (
    <SitePageShell headerClassName="bg-vtn-lavender" headerProps={{ logoVariant: "grid" }}>
      <section className="px-4 py-5">
        <div className="mx-auto flex max-w-4xl items-center overflow-hidden rounded-full bg-vtn-purple p-2 text-white">
          {categories.map((category, index) => {
            const Icon = category.icon
            return (
            <button
              key={`${category.label}-${index}`}
              type="button"
              aria-label={category.label}
              className={cn(
                "flex flex-1 justify-center min-h-10 items-center gap-2 px-2 text-xs font-black transition hover:bg-white/10",
                active === index && "rounded-full bg-white/20",
              )}
              onClick={() => setActive(index)}
            >
              {Icon ? <Icon className="h-4 w-4" /> : category.label}
            </button>
            )
          })}
        </div>
      </section>

      <section className="relative py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <div>
              <h1 className="text-[28px] font-black text-vtn-purple">Tin tức</h1>
              <div className="relative mt-5 h-[260px] overflow-hidden rounded-[20px] bg-vtn-lavender">
                <Image
                  src={newsPosts[3].image ?? "/images/generated/blog-news-policy.webp"}
                  alt={newsPosts[3].imageAlt ?? newsPosts[3].title}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 820px, 100vw"
                />
              </div>
              <div className="mt-4 text-xs font-bold text-vtn-purple">{newsPosts[3].meta}</div>
              <h2 className="mt-2 text-[24px] font-black leading-tight">
                {newsPosts[3].title}
              </h2>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {newsPosts.slice(0, 6).map((post, index) => (
                  <Link key={`${post.title}-${index}`} href={`/blog/${post.slug ?? index + 1}`}>
                    <Card data-card={index} className="overflow-hidden rounded-2xl border-0 shadow-md transition hover:shadow-lg">
                      <div data-img className="relative h-[166px] overflow-hidden bg-vtn-lavender">
                        <Image
                          src={post.image ?? "/images/generated/blog-news-policy.webp"}
                          alt={post.imageAlt ?? post.title}
                          fill
                          className="object-cover"
                          sizes="(min-width: 1024px) 410px, (min-width: 640px) 50vw, 100vw"
                        />
                      </div>
                      <div className="flex items-center gap-3 bg-vtn-purple p-4 text-white">
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-white/75">{post.meta}</div>
                          <h3 className="mt-1 text-sm font-black leading-snug">{post.title}</h3>
                        </div>
                        <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[5px] bg-vtn-lime">
                          <ChevronRight className="h-3.5 w-3.5 text-vtn-purple" strokeWidth={2.5} />
                        </span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Button variant="secondary" className="h-auto px-6 py-2">Xem thêm</Button>
              </div>
            </div>

            <aside>
              <h2 className="text-[28px] font-black text-vtn-purple">Ưu đãi hot</h2>
              <div className="mt-5 grid gap-5">
                {offers.map((offer, index) => (
                  <OfferCard key={index} title={offer.title} image={offer.image} imageAlt={offer.imageAlt} />
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-purple">
                  <Bot className="h-5 w-5" />
                </span>
                <button
                  type="button"
                  className="flex flex-1 items-center gap-2 rounded-full bg-vtn-purple px-4 py-2 text-white"
                  onClick={openChat}
                  aria-label="Mở trợ lý tư vấn"
                >
                  <span className="flex-1 text-left text-xs text-white/80">Bạn muốn tìm thông tin gì</span>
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
