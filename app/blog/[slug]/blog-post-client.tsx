"use client"

import { Bookmark, Bot, ChevronLeft, ChevronRight, Search } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { newsPosts, offers } from "@/lib/site-data"

const tags = ["#VietTinhNguyen", "#tintuc", "#giaoducvietnam", "#nhtucgiaoduc"]

type BlogPostClientProps = {
  slug: string
}

export function BlogPostClient({ slug }: BlogPostClientProps) {
  const { openChat } = useChatModal()
  const post = newsPosts.find((item) => item.slug === slug) ?? newsPosts[0]
  const relatedPosts = newsPosts
    .filter((item) => item.slug !== post.slug && item.tag === post.tag)
    .concat(newsPosts.filter((item) => item.slug !== post.slug && item.tag !== post.tag))
    .slice(0, 3)
  const paragraphs = post.body?.split("\n\n").filter(Boolean) ?? []

  return (
    <SitePageShell headerClassName="bg-vtn-lavender" headerProps={{ logoVariant: "grid" }}>
      <section className="relative py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <article>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-xs font-black text-vtn-purple"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-vtn-lime text-vtn-purple">
                  <ChevronLeft className="h-4 w-4" />
                </span>
                Trang trước
              </Link>

              <div className="relative mt-5 h-[300px] overflow-hidden rounded-[20px] bg-vtn-lavender">
                <Image
                  src={post.image ?? "/images/generated/blog-news-policy.webp"}
                  alt={post.imageAlt ?? post.title}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 820px, 100vw"
                />
              </div>

              <div className="mt-4 flex items-center gap-3">
                <span className="rounded-full bg-vtn-purple px-3 py-1 text-[11px] font-black text-white">
                  {post.tag ?? "Tin tức"}
                </span>
                <span className="text-xs font-bold text-vtn-purple">{post.meta}</span>
                <span className="ml-auto grid h-7 w-7 place-items-center rounded-full border border-vtn-purple/30 text-vtn-purple">
                  <Bookmark className="h-3.5 w-3.5" />
                </span>
              </div>

              <h1 className="mt-3 text-[24px] font-black leading-tight">{post.title}</h1>

              <div className="mt-6 space-y-4 text-sm leading-7 text-vtn-dark/80">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 space-y-1 text-sm leading-7">
                <p className="font-black">Mọi thông tin liên hệ:</p>
                <p>Công ty Giáo dục Việt Tinh Nguyên</p>
                <p>Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hòa, TP. HCM</p>
                <p>Website: https://www.viettinhnguyen.vn/</p>
                <p>Hotline: 038.260.2840 (Phòng Đào tạo)</p>
              </div>

              <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-vtn-purple/30 px-3 py-1 text-[11px] font-bold text-vtn-purple"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-vtn-dark/60">Đánh giá: 4.5/33</p>
                  <div className="mt-1 flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`text-base leading-none ${
                          star <= 4 ? "text-yellow-400" : "text-gray-300"
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>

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
                  <span className="flex-1 text-left text-xs text-white/80">
                    Bạn muốn tìm thông tin gì
                  </span>
                  <Search className="h-3.5 w-3.5" />
                </button>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <section className="py-10">
        <h2 className="section-title">Bài viết liên quan</h2>
        <Container className="mt-8">
          <div className="grid gap-5 md:grid-cols-3">
            {relatedPosts.map((post, index) => (
              <Card key={index} className="overflow-hidden rounded-2xl border-0 shadow-md">
                <div className="relative h-[166px] overflow-hidden bg-vtn-lavender">
                  <Image
                    src={post.image ?? "/images/generated/blog-news-policy.webp"}
                    alt={post.imageAlt ?? post.title}
                    fill
                    className="object-cover"
                    sizes="(min-width: 768px) 33vw, 100vw"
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
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button variant="secondary" className="h-auto px-6 py-2">
              Xem thêm
            </Button>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
    </SitePageShell>
  )
}
