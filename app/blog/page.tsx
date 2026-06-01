"use client"

import { useMemo, useState } from "react"
import { ArrowRight, Bot, Search } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"

const categories = ["Tất cả", "Ưu đãi", "Sự kiện", "Tin tức", "Cộng đồng"]

export default function BlogPage() {
  const { openChat } = useChatModal()
  const [active, setActive] = useState(0)
  const activeCategory = categories[active]

  const visiblePosts = useMemo(() => {
    return activeCategory === "Tất cả" ? newsPosts : newsPosts.filter((post) => post.tag === activeCategory)
  }, [activeCategory])

  const featured = visiblePosts[0] ?? newsPosts[0]
  const restPosts = visiblePosts.filter((post) => post.title !== featured.title)

  return (
    <SitePageShell
      headerClassName="bg-white"
      headerProps={{ logoVariant: "grid" }}
      headerContent={
        <Container className="grid gap-8 pb-12 pt-10 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <span className="eyebrow">Tin tức & cập nhật</span>
            <h1 className="mt-5 max-w-3xl text-[38px] font-black leading-tight text-slate-950 sm:text-[52px]">
              Góc thông tin cho học viên và giáo viên.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
              Cập nhật lịch khai giảng, ưu đãi học phí, thay đổi chính sách giáo dục và
              kinh nghiệm học online hiệu quả.
            </p>
          </div>
          <button
            type="button"
            className="surface-card flex min-h-16 items-center gap-3 p-4 text-left transition hover:border-vtn-purple/40"
            onClick={openChat}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lime-100 text-vtn-purple">
              <Bot className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-black text-slate-950">Tìm thông tin nhanh</span>
              <span className="mt-1 block text-xs font-semibold text-slate-500">Hỏi về khóa học, ưu đãi hoặc lịch khai giảng</span>
            </span>
            <Search className="h-4 w-4 shrink-0 text-vtn-purple" />
          </button>
        </Container>
      }
    >
      <section className="border-y border-slate-200 bg-slate-50 px-4 py-4">
        <div className="no-scrollbar mx-auto flex max-w-4xl gap-2 overflow-x-auto">
          {categories.map((category, index) => (
            <button
              key={`${category}-${index}`}
              type="button"
              data-active={active === index}
              className="pill-tab shrink-0"
              onClick={() => setActive(index)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section className="section-band">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <Link href={`/blog/${featured.slug}`} className="group block focus-visible:rounded-lg">
                <Card className="surface-card overflow-hidden">
                  <div className="grid lg:grid-cols-[1.1fr_.9fr]">
                    <div className="relative min-h-[280px] bg-slate-100">
                      {featured.image ? (
                        <img
                          src={featured.image.src}
                          alt={featured.image.alt}
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : null}
                    </div>
                    <div className="p-6 sm:p-8">
                      <div className="flex flex-wrap items-center gap-3">
                        {featured.tag ? (
                          <span className="rounded-full bg-lime-100 px-3 py-1 text-[11px] font-black text-vtn-purple">
                            {featured.tag}
                          </span>
                        ) : null}
                        <span className="text-xs font-black text-vtn-purple">{featured.meta}</span>
                      </div>
                      <h2 className="mt-4 text-3xl font-black leading-tight text-slate-950">{featured.title}</h2>
                      <p className="mt-4 text-sm leading-7 text-slate-600">{featured.excerpt}</p>
                      <span className="mt-6 inline-flex items-center gap-2 text-sm font-black text-vtn-purple">
                        Đọc bài viết
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {restPosts.map((post) => (
                  <Link key={post.title} href={`/blog/${post.slug}`} className="group block focus-visible:rounded-lg">
                    <Card className="soft-card h-full overflow-hidden">
                      {post.image ? (
                        <img
                          src={post.image.src}
                          alt={post.image.alt}
                          className="h-[180px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
                        />
                      ) : null}
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[11px] font-black uppercase text-vtn-purple">{post.meta}</span>
                          {post.tag ? (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black text-slate-600">
                              {post.tag}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-3 text-base font-black leading-snug text-slate-950">{post.title}</h3>
                        <p className="mt-3 text-sm leading-6 text-slate-600">{post.excerpt}</p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>

              <div className="mt-9 text-center">
                <Button className="btn-secondary h-auto">Xem thêm</Button>
              </div>
            </div>

            <aside className="space-y-6">
              <div>
                <h2 className="text-2xl font-black text-slate-950">Ưu đãi hot</h2>
                <div className="mt-5 grid gap-5">
                  {offers.map((offer) => (
                    <OfferCard
                      key={offer.title}
                      title={offer.title}
                      image={offer.image}
                      meta={offer.meta}
                      tag={offer.tag}
                      href="/khoa-hoc"
                      variant="compact"
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="surface-card flex w-full items-center gap-3 p-4 text-left transition hover:border-vtn-purple/40"
                onClick={openChat}
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-lime-100 text-vtn-purple">
                  <Bot className="h-5 w-5" />
                </span>
                <Input
                  className="min-h-0 border-0 bg-transparent px-0 text-xs text-slate-700 placeholder:text-slate-500 focus-visible:ring-0"
                  placeholder="Bạn muốn tìm thông tin gì"
                  readOnly
                />
                <Search className="h-4 w-4 shrink-0 text-vtn-purple" />
              </button>
            </aside>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
