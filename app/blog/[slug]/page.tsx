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
      headerProps={{ logoVariant: "grid" }}
      heroVariant="article"
      headerContent={
        <Container className="hero-page-content">
          <div className="mx-auto max-w-3xl text-left sm:text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-lg text-xs font-extrabold text-white/85 transition hover:text-vtn-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-lime"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-vtn-lime text-vtn-purple">
                <ChevronLeft className="h-4 w-4" />
              </span>
              Trang trước
            </Link>

            <div className="mt-5 flex flex-wrap items-center justify-start gap-3 sm:justify-center">
              <span className="rounded-full bg-vtn-lime px-3 py-1 text-xs font-bold text-vtn-dark">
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
      <section className="relative py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <article>
              <img
                src={post.image}
                alt={post.title}
                className="h-[300px] w-full rounded-2xl object-cover shadow-sm ring-1 ring-blue-100"
              />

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
                      className="rounded-full border border-vtn-purple/25 bg-white px-3 py-1 text-xs font-bold text-vtn-purple shadow-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-vtn-dark/60">Đánh giá: 4.5/33</p>
                  <div className="mt-1 flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} className={`text-base leading-none ${star <= 4 ? "text-yellow-400" : "text-gray-300"}`}>
                        ★
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>

            <aside>
              <h2 className="text-[28px] font-extrabold text-vtn-purple">Ưu đãi hot</h2>
              <div className="mt-5 grid gap-5">
                {hotOffers.map((offer) => (
                  <Link key={offer.slug} href={`/blog/${offer.slug}`}>
                    <OfferCard title={offer.title} imageUrl={offer.image} />
                  </Link>
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-purple">
                  <Bot className="h-5 w-5" />
                </span>
                <div className="flex min-h-11 flex-1 items-center gap-2 rounded-full bg-vtn-purple px-4 py-2 text-white shadow-sm" onClick={openChat}>
                  <Input
                    className="h-7 border-0 bg-transparent px-0 text-sm text-white placeholder:text-white/70 focus-visible:ring-0 focus-visible:ring-offset-0"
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
        <section className="py-10">
          <h2 className="section-title">Bài viết liên quan</h2>
          <Container className="mt-8">
            <div className="grid gap-5 md:grid-cols-3">
              {relatedPosts.map((related) => (
                <Link key={related.slug} href={`/blog/${related.slug}`}>
                  <Card className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <img src={related.image} alt={related.title} className="h-[166px] w-full object-cover" />
                    <div className="flex items-center gap-3 bg-vtn-purple p-4 text-white">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-white/75">{formatDate(related.publishedAt)}</div>
                        <h3 className="mt-1 text-sm font-bold leading-snug">{related.title}</h3>
                      </div>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-vtn-lime">
                        <ChevronRight className="h-3.5 w-3.5 text-vtn-purple" strokeWidth={2.5} />
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Button className="btn-red h-auto">Xem thêm</Button>
            </div>
          </Container>
        </section>
      )}

      <div className="dark-divider" />
    </SitePageShell>
  )
}
