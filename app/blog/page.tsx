"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { BookOpen, Bot, Building2, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { newsPosts, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const categories = ["Ưu đãi", "Sự kiện", "Tin tức", "school", "docs", "Cộng đồng", "Thư viện"]

export default function BlogPage() {
  const [active, setActive] = useState(2)
  const [decoTop, setDecoTop] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const update = () => {
      const wrap = wrapRef.current
      const grid = gridRef.current
      const card = grid?.querySelector<HTMLElement>("[data-card='2']")
      const img = card?.querySelector<HTMLElement>("[data-img]")
      if (!wrap || !card || !img) return
      setDecoTop(card.getBoundingClientRect().top - wrap.getBoundingClientRect().top + img.offsetHeight / 2)
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])

  return (
    <main>
      <div className="bg-vtn-lavender">
        <SiteHeader logoVariant="grid" />
      </div>

      <section className="px-4 py-5">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center overflow-hidden rounded-full bg-vtn-purple p-2 text-white">
          {categories.map((category, index) => (
            <button
              key={`${category}-${index}`}
              className={cn(
                "flex min-h-10 items-center gap-2 px-5 text-xs font-black transition hover:bg-white/10",
                active === index && "rounded-full bg-white/20",
              )}
              onClick={() => setActive(index)}
            >
              {category === "school" ? <Building2 className="h-4 w-4" /> : category === "docs" ? <BookOpen className="h-4 w-4" /> : category}
            </button>
          ))}
        </div>
      </section>

      <section ref={wrapRef} className="relative py-10">
        <div className="deco-bar deco-left" style={{ top: decoTop }} />
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <div>
              <h1 className="text-[28px] font-black text-vtn-purple">Tin tức</h1>
              <div className="placeholder-block mt-5 h-[260px] rounded-[20px]" />
              <div className="mt-4 text-xs font-bold text-vtn-purple">24/5/2026 · 2.8K lượt xem</div>
              <h2 className="mt-2 text-[24px] font-black leading-tight">
                Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.
              </h2>

              <div ref={gridRef} className="mt-8 grid gap-5 sm:grid-cols-2">
                {newsPosts.slice(0, 6).map((post, index) => (
                  <Card key={`${post.title}-${index}`} data-card={index} className="overflow-hidden rounded-2xl border-0 shadow-md">
                    <div data-img className="placeholder-block h-32" />
                    <div className="flex items-center gap-3 bg-vtn-purple p-4 text-white">
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-white/75">{post.meta}</div>
                        <h3 className="mt-1 text-sm font-black leading-snug">{post.title}</h3>
                      </div>
                      <span className="text-3xl leading-none">›</span>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Button className="btn-red h-auto hover:bg-[#e03c31]">Xem thêm</Button>
              </div>
            </div>

            <aside>
              <h2 className="text-[28px] font-black text-vtn-purple">Ưu đãi hot</h2>
              <div className="mt-5 grid gap-5">
                {offers.map((offer, index) => (
                  <Card key={index} className="overflow-hidden rounded-2xl border-0 shadow-md">
                    <div className="placeholder-block h-28" />
                    <div className="flex items-center gap-3 bg-vtn-purple p-4 text-white">
                      <h3 className="flex-1 text-sm font-black leading-snug">{offer.title}</h3>
                      <span className="text-3xl leading-none">›</span>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-purple">
                  <Bot className="h-5 w-5" />
                </span>
                <div className="flex flex-1 items-center gap-2 rounded-full bg-vtn-purple px-4 py-2 text-white">
                  <Input className="h-7 border-0 bg-transparent px-0 text-xs text-white placeholder:text-white/70 focus-visible:ring-0" placeholder="Bạn muốn tìm thông tin gì" />
                  <Search className="h-3.5 w-3.5" />
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
      <SiteFooter />
    </main>
  )
}
