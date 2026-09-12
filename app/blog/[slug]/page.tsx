"use client"

import { Bookmark, Bot, ChevronLeft, ChevronRight, Search } from "lucide-react"
import Link from "next/link"
import { notFound, useParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { Markdown } from "@/components/site/markdown"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { blogCategories, blogPosts, companyInfo } from "@/lib/site-data"

const tags = ["#VietTinhNguyen", "#tintuc", "#giaoducvietnam", "#nhtucgiaoduc"]

function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

const categoryLabel = (id: string) => blogCategories.find((c) => c.id === id)?.label ?? id

export default function BlogPostPage() {
  const { openChat } = useChatModal()
  const params = useParams<{ slug: string }>()
  const post = blogPosts.find((p) => p.slug === params.slug)

  if (!post) {
    notFound()
  }

  const hotOffers = blogPosts.filter((p) => p.hotOffer)
  const relatedPosts = blogPosts
    .filter((p) => p.categoryId === post.categoryId && p.slug !== post.slug)
    .slice(0, 3)

  return (
    <SitePageShell
      heroVariant="article"
      headerContent={
        <Container className="hero-page-content relative">
          <Link
            href="/blog"
            className="absolute left-4 top-3 inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/12 px-3 py-2 text-xs font-extrabold text-white/86 shadow-[0_10px_24px_rgba(47,37,158,.18)] backdrop-blur-md transition hover:bg-white/18 hover:text-vtn-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-secondary sm:left-0 sm:top-4"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-vtn-secondary text-vtn-ink">
              <ChevronLeft className="h-3.5 w-3.5" />
            </span>
            Trang trước
          </Link>
          <div className="mx-auto max-w-3xl pt-8 text-left sm:pt-0 sm:text-center">
            <div className="flex flex-wrap items-center justify-start gap-3 sm:justify-center">
              <span className="rounded-full bg-vtn-secondary px-3 py-1 text-xs font-bold text-vtn-ink">
                {categoryLabel(post.categoryId)}
              </span>
              <span className="text-xs font-bold text-white/75">{formatDate(post.publishedAt)}</span>
              <span className="grid h-8 w-8 place-items-center rounded-full border border-white/25 bg-white/12 text-white shadow-sm">
                <Bookmark className="h-3.5 w-3.5" />
              </span>
            </div>

            <h1 className="hero-page-title mt-4">{post.title}</h1>
          </div>
        </Container>
      }
    >
      <section className="relative py-16 md:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <article>
              <div className="group h-[300px] w-full overflow-hidden rounded-2xl shadow-[0_14px_34px_rgba(82,70,242,.12)] ring-1 ring-vtn-primary/10">
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <Markdown source={post.body} className="mt-6 text-[15px] leading-8 text-slate-700" />

              <div className="mt-8 space-y-1 text-sm leading-7">
                <p className="font-extrabold">Mọi thông tin liên hệ:</p>
                <p>{companyInfo.name}</p>
                <p>{companyInfo.address}</p>
                <p>Website: {companyInfo.website}</p>
                <p>Hotline: {companyInfo.hotline}</p>
              </div>

              <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-vtn-primary/20 bg-white/90 px-3 py-1 text-xs font-bold text-vtn-primary shadow-[0_8px_20px_rgba(82,70,242,.08)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-vtn-ink/60">Đánh giá: 4.5/33</p>
                  <div className="mt-1 flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} className={`text-base leading-none ${star <= 4 ? "text-vtn-primary" : "text-slate-300"}`}>
                        ★
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>

            <aside>
              <h2 className="text-[28px] font-extrabold text-vtn-primary">Ưu đãi hot</h2>
              <div className="mt-5 grid gap-5">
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
                  <Input
                    className="h-7 border-0 bg-transparent px-0 text-sm text-white shadow-none placeholder:text-white/70 focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                    placeholder="Bạn muốn tìm thông tin gì"
                    readOnly
                  />
                  <Search className="h-3.5 w-3.5" />
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      {relatedPosts.length > 0 && (
        <section className="py-16 md:py-24">
          <h2 className="section-title">Bài viết liên quan</h2>
          <p className="section-sub">
            Cùng chủ đề bạn đang đọc — tiếp tục khám phá để nắm trọn thông tin
          </p>
          <Container className="mt-12">
            <div className="grid gap-6 md:grid-cols-3">
              {relatedPosts.map((related) => (
                <Link key={related.slug} href={`/blog/${related.slug}`} className="group block">
                  <Card className="interactive-lift surface-card overflow-hidden rounded-2xl">
                    <div className="h-[166px] w-full overflow-hidden">
                      <img src={related.image} alt={related.title} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                    </div>
                    <div className="flex items-center gap-3 bg-white/95 p-4 text-vtn-ink">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                          <span>{formatDate(related.publishedAt)}</span>
                          <span className="h-1 w-1 rounded-full bg-vtn-secondary-deep" />
                          <span className="text-vtn-primary">{categoryLabel(related.categoryId)}</span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-bold leading-snug text-vtn-ink transition-colors group-hover:text-vtn-primary">{related.title}</h3>
                      </div>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-vtn-secondary transition group-hover:translate-x-0.5">
                        <ChevronRight className="h-3.5 w-3.5 text-vtn-primary" strokeWidth={2.5} />
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Button asChild className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white hover:bg-vtn-primary-deep">
                <Link href="/blog">Xem thêm</Link>
              </Button>
            </div>
          </Container>
        </section>
      )}

      <div className="dark-divider" />
    </SitePageShell>
  )
}
