"use client"

import { ArrowRight, Bookmark, Bot, ChevronLeft, Search } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsImageUrls, newsPosts, offers } from "@/lib/site-data"

const tags = ["#VietTinhNguyen", "#tintuc", "#giaoduc", "#chungchi"]

export default function BlogPostPage() {
  const { openChat } = useChatModal()
  const params = useParams<{ slug: string }>()
  const slug = String(params.slug ?? "")
  const post = newsPosts.find((item) => item.slug === slug) ?? newsPosts[0]
  const postIndex = Math.max(0, newsPosts.findIndex((item) => item.slug === post.slug))
  const paragraphs = post.body?.split("\n\n").filter(Boolean) ?? []
  const related = newsPosts.filter((item) => item.slug !== post.slug).slice(0, 3)

  return (
    <SitePageShell
      mainClassName="site-surface"
      headerClassName="premium-hero"
      headerInnerClassName="min-h-[320px] pb-8 pt-32 md:pt-36"
      headerProps={{ logoVariant: "grid" }}
    >
      <section className="relative py-14 md:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
            <article data-reveal>
              <Link href="/blog" className="magnetic-button group bg-white text-vtn-blue ring-1 ring-vtn-blue/10 hover:bg-vtn-lavender">
                <span className="button-orb bg-vtn-lime text-vtn-blue">
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.45} />
                </span>
                Trang blog
              </Link>

              <div className="mt-7 bezel overflow-hidden">
                <div className="bezel-core overflow-hidden">
                  <Image
                    src={newsImageUrls[postIndex % newsImageUrls.length]}
                    alt={post.title}
                    width={1200}
                    height={720}
                    unoptimized
                    className="h-[380px] w-full object-cover"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {post.tag && (
                  <span className="rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">
                    {post.tag}
                  </span>
                )}
                <span className="text-xs font-bold text-vtn-blue">{post.meta}</span>
                <span className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-white text-vtn-blue ring-1 ring-vtn-blue/10">
                  <Bookmark className="h-4 w-4" strokeWidth={1.45} />
                </span>
              </div>

              <h1 className="mt-5 text-[34px] font-black leading-tight text-vtn-dark md:text-[54px]">
                {post.title}
              </h1>

              <div className="mt-8 bezel">
                <div className="bezel-core space-y-5 p-6 text-[15px] leading-8 text-vtn-dark/75 md:p-8">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index} className={index === 0 ? "text-lg font-bold leading-8 text-vtn-dark" : undefined}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-8 bezel">
                <div className="bezel-core p-6 text-sm leading-7 text-vtn-dark/70">
                  <p className="font-black text-vtn-blue">Mọi thông tin liên hệ</p>
                  <p className="mt-2">Công ty Giáo dục Việt Tinh Nguyên</p>
                  <p>Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hòa, TP. HCM</p>
                  <p>Website: https://www.viettinhnguyen.vn/</p>
                  <p>Hotline: 038.260.2840 (Phòng Đào tạo)</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-vtn-blue ring-1 ring-vtn-blue/10">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-vtn-dark/60">Đánh giá: 4.5/33</p>
                  <div className="mt-1 flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} className={`text-base leading-none ${star <= 4 ? "text-vtn-lime" : "text-vtn-dark/20"}`}>
                        ★
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>

            <aside className="space-y-8">
              <div data-reveal>
                <span className="eyebrow">Ưu đãi hot</span>
                <h2 className="section-title mt-5 text-[34px] md:text-[42px]">Đang mở</h2>
              </div>
              <div className="grid gap-5">
                {offers.map((offer, index) => (
                  <div key={offer.title} data-reveal style={{ transitionDelay: `${index * 70}ms` }}>
                    <OfferCard title={offer.title} imageUrl={offer.imageUrl} meta={offer.meta} />
                  </div>
                ))}
              </div>

              <div className="bezel blue-bezel" data-reveal>
                <div className="bezel-core p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-blue">
                      <Bot className="h-5 w-5" strokeWidth={1.45} />
                    </span>
                    <div>
                      <p className="text-sm font-black text-white">Cần tìm thông tin?</p>
                      <p className="text-xs text-white/60">Tư vấn nhanh theo nhu cầu</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mt-5 flex w-full items-center gap-2 rounded-full bg-white/10 px-4 py-3 text-white motion-smooth hover:bg-white/15"
                    onClick={openChat}
                  >
                    <Input className="h-7 border-0 bg-transparent px-0 text-xs text-white ring-0 placeholder:text-white/60 focus-visible:ring-0" placeholder="Bạn muốn tìm thông tin gì" readOnly />
                    <Search className="h-4 w-4 shrink-0" strokeWidth={1.45} />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <section className="py-20 md:py-28">
        <Container>
          <div className="mx-auto max-w-3xl text-center" data-reveal>
            <span className="eyebrow">Bài viết liên quan</span>
            <h2 className="section-title centered mt-5">Đọc tiếp</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {related.map((item, index) => (
              <Link key={item.slug ?? item.title} href={`/blog/${item.slug}`} data-reveal style={{ transitionDelay: `${index * 70}ms` }}>
                <article className="bezel group h-full overflow-hidden motion-smooth hover:-translate-y-1">
                  <div className="bezel-core h-full overflow-hidden">
                    <Image src={newsImageUrls[index % newsImageUrls.length]} alt={item.title} width={700} height={420} unoptimized className="h-[190px] w-full object-cover" />
                    <div className="flex min-h-[170px] flex-col justify-between p-5">
                      <div>
                        <div className="text-[11px] font-bold text-vtn-blue">{item.meta}</div>
                        <h3 className="mt-2 text-[16px] font-black leading-snug text-vtn-dark">{item.title}</h3>
                      </div>
                      <span className="mt-5 grid h-9 w-9 place-items-center rounded-full bg-vtn-blue text-white motion-smooth group-hover:translate-x-1 group-hover:-translate-y-[1px]">
                        <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
          <div className="mt-10 text-center" data-reveal>
            <Button asChild className="btn-blue h-auto">
              <Link href="/blog">Xem thêm</Link>
            </Button>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
    </SitePageShell>
  )
}
