"use client"

import { useParams } from "next/navigation"
import { Bookmark, Bot, ChevronLeft, Search, ShieldCheck } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"

const tags = ["#VietTinhNguyen", "#tintuc", "#giaoducvietnam", "#boiduongnghiepvu"]

export default function BlogPostPage() {
  const { openChat } = useChatModal()
  const params = useParams<{ slug: string }>()
  const post = newsPosts.find((item) => item.slug === params.slug) ?? newsPosts[0]
  const paragraphs = post.body?.split("\n\n").filter(Boolean) ?? []
  const relatedPosts = newsPosts.filter((item) => item.slug !== post.slug).slice(0, 3)

  return (
    <SitePageShell headerClassName="bg-white" headerProps={{ logoVariant: "grid" }}>
      <section className="section-band pt-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <article className="min-w-0">
              <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-black text-vtn-purple">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-lime-100 text-vtn-purple">
                  <ChevronLeft className="h-4 w-4" />
                </span>
                Quay lại Blog
              </Link>

              <div className="mt-7 overflow-hidden rounded-lg bg-slate-100">
                {post.image ? (
                  <img src={post.image.src} alt={post.image.alt} className="h-[260px] w-full object-cover sm:h-[420px]" />
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {post.tag ? (
                  <span className="rounded-full bg-lime-100 px-3 py-1 text-[11px] font-black text-vtn-purple">
                    {post.tag}
                  </span>
                ) : null}
                <span className="text-xs font-black text-vtn-purple">{post.meta}</span>
                <button
                  type="button"
                  className="ml-auto grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-vtn-purple/40 hover:text-vtn-purple"
                  aria-label="Lưu bài viết"
                >
                  <Bookmark className="h-4 w-4" />
                </button>
              </div>

              <h1 className="mt-4 max-w-4xl text-[32px] font-black leading-tight text-slate-950 sm:text-[44px]">
                {post.title}
              </h1>

              <div className="mt-7 space-y-5 text-base leading-8 text-slate-700">
                {paragraphs.map((paragraph, index) => (
                  <p key={index} className={index === 0 ? "text-lg font-semibold leading-8 text-slate-800" : undefined}>
                    {paragraph}
                  </p>
                ))}
              </div>

              <Card className="surface-card mt-9 p-5">
                <div className="flex gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lime-100 text-vtn-purple">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div className="text-sm leading-7 text-slate-600">
                    <p className="font-black text-slate-950">Mọi thông tin liên hệ:</p>
                    <p>Công ty Giáo dục Việt Tinh Nguyên</p>
                    <p>Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hòa, TP. HCM</p>
                    <p>Website: https://www.viettinhnguyen.vn/</p>
                    <p>Hotline: 038.260.2840 (Phòng Đào tạo)</p>
                  </div>
                </div>
              </Card>

              <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <Button className="btn-primary h-auto" onClick={openChat}>
                  Hỏi về khóa học liên quan
                </Button>
              </div>
            </article>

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

      <section className="section-band bg-white">
        <h2 className="section-title">Bài viết liên quan</h2>
        <Container className="mt-9">
          <div className="grid gap-5 md:grid-cols-3">
            {relatedPosts.map((item) => (
              <Link key={item.title} href={`/blog/${item.slug}`} className="group block focus-visible:rounded-lg">
                <Card className="soft-card h-full overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image.src}
                      alt={item.image.alt}
                      className="h-[180px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
                    />
                  ) : null}
                  <div className="p-5">
                    <div className="text-[11px] font-black uppercase text-vtn-purple">{item.meta}</div>
                    <h3 className="mt-2 text-base font-black leading-snug text-slate-950">{item.title}</h3>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
