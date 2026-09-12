"use client"

import { useMemo, useState } from "react"
import { Bot, ChevronRight, Search } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { blogCategories, blogPosts } from "@/lib/site-data"
import { cn } from "@/lib/utils"

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

const categoryLabel = (id: string) => blogCategories.find((c) => c.id === id)?.label ?? id

const tabs: { id: string; label: string }[] = [{ id: "all", label: "Tất cả" }, ...blogCategories]

export default function BlogPage() {
  const { openChat } = useChatModal()
  const sortedPosts = useMemo(
    () => [...blogPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [],
  )
  const featured = sortedPosts[0]
  const [activeId, setActiveId] = useState("all")

  const gridPosts = sortedPosts
    .filter((post) => post.slug !== featured.slug)
    .filter((post) => activeId === "all" || post.categoryId === activeId)
  const hotOffers = blogPosts.filter((post) => post.hotOffer)

  return (
    <SitePageShell
      headerContent={
        <div className="hero-page-content">
          <h1 className="hero-page-title">Tin tức</h1>
        </div>
      }
    >
      <section className="px-4 py-5">
        <div className="primary-panel no-scrollbar mx-auto flex max-w-4xl items-center overflow-x-auto rounded-full p-2 text-white">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={cn(
                "flex min-h-10 flex-1 shrink-0 items-center justify-center gap-2 px-3 text-xs font-semibold transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary",
                activeId === tab.id && "font-extrabold text-vtn-secondary",
              )}
              onClick={() => setActiveId(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <section className="relative py-16 md:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <div>
              <Link href={`/blog/${featured.slug}`} className="group block">
                <div className="h-[260px] w-full overflow-hidden rounded-2xl shadow-[0_14px_34px_rgba(82,70,242,.12)] ring-1 ring-vtn-primary/10">
                  <img
                    src={featured.image}
                    alt={featured.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 text-sm font-semibold text-vtn-primary">
                  {formatDate(featured.publishedAt)} · {categoryLabel(featured.categoryId)}
                </div>
                <h2 className="mt-2 text-[23px] font-bold leading-tight text-vtn-ink transition-colors group-hover:text-vtn-primary">
                  {featured.title}
                </h2>
              </Link>

              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                {gridPosts.map((post) => (
                  <Link key={post.slug} href={`/blog/${post.slug}`} className="group block">
                    <Card className="interactive-lift surface-card overflow-hidden rounded-2xl">
                      <div className="h-[166px] w-full overflow-hidden">
                        <img
                          src={post.image}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      </div>
                      <div className="flex items-center gap-3 bg-white/95 p-4 text-vtn-ink">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <span>{formatDate(post.publishedAt)}</span>
                            <span className="h-1 w-1 rounded-full bg-vtn-secondary-deep" />
                            <span className="text-vtn-primary">{categoryLabel(post.categoryId)}</span>
                          </div>
                          <h3 className="mt-1.5 text-sm font-bold leading-snug text-vtn-ink transition-colors group-hover:text-vtn-primary">{post.title}</h3>
                        </div>
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-vtn-secondary transition group-hover:translate-x-0.5">
                          <ChevronRight className="h-3.5 w-3.5 text-vtn-primary" strokeWidth={2.5} />
                        </span>
                      </div>
                    </Card>
                  </Link>
                ))}
                {gridPosts.length === 0 && (
                  <p className="text-sm font-semibold text-slate-500">Chưa có bài viết trong mục này.</p>
                )}
              </div>

              <div className="mt-8 text-center">
                <Button asChild className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep">
                  <Link href="/blog">Xem thêm</Link>
                </Button>
              </div>
            </div>

            <aside>
              <h2 className="text-[28px] font-extrabold text-vtn-primary">Ưu đãi hot</h2>
              <div className="mt-5 grid gap-6">
                {hotOffers.map((offer) => (
                  <Link key={offer.slug} href={`/blog/${offer.slug}`}>
                    <OfferCard title={offer.title} imageUrl={offer.image} />
                  </Link>
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-secondary text-vtn-ink">
                  <Bot className="h-5 w-5" />
                </span>
                <div
                  className="primary-panel flex min-h-11 flex-1 items-center gap-2 rounded-full px-4 py-2 text-white"
                  onClick={() => openChat()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      openChat()
                    }
                  }}
                >
                  <Input className="h-7 border-0 bg-transparent px-0 text-sm text-white shadow-none placeholder:text-white/70 focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0" placeholder="Bạn muốn tìm thông tin gì" readOnly />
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
