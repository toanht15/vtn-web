"use client"

import { Bookmark, Bot, ChevronLeft, ChevronRight, Search } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"

const tags = ["#VietTinhNguyen", "#tintuc", "#giaoducvietnam", "#nhtucgiaoduc"]
const fallbackPost = {
  slug: "thong-tin-khoa-hoc",
  title: "Thông tin khóa học đang được cập nhật.",
  meta: "Việt Tinh Nguyên",
  excerpt: "Vui lòng liên hệ tư vấn viên để nhận thông tin mới nhất về khóa học.",
  tag: "Tin tức",
  body: "Thông tin bài viết đang được cập nhật.\n\nBạn có thể liên hệ phòng đào tạo để được tư vấn về lịch học, hồ sơ và điều kiện đăng ký.",
}

export default function BlogPostPage() {
  const { openChat } = useChatModal()
  const params = useParams<{ slug: string }>()
  const post = newsPosts.find((item) => item.slug === params.slug) ?? newsPosts[0] ?? fallbackPost
  const paragraphs = (post.body ?? post.excerpt ?? fallbackPost.body).split("\n\n").filter(Boolean)

  return (
    <SitePageShell headerClassName="bg-vtn-lavender" headerProps={{ logoVariant: "grid" }}>
      <section className="relative py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <article>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-xs font-black text-vtn-blue"
              >
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-vtn-blue-soft text-vtn-blue">
                  <ChevronLeft className="h-4 w-4" />
                </span>
                Trang trước
              </Link>

              <img
                src={`https://picsum.photos/seed/${post.slug ?? "article"}/900/520`}
                alt={`Minh họa bài viết: ${post.title}`}
                className="mt-5 h-[300px] w-full rounded-xl object-cover saturate-[0.85]"
              />

              <div className="mt-4 flex items-center gap-3">
                <span className="rounded-md bg-vtn-blue-soft px-3 py-1 text-[11px] font-black text-vtn-blue-ink">
                  {post.tag}
                </span>
                <span className="text-xs font-bold text-vtn-blue">{post.meta}</span>
                <span className="ml-auto grid h-7 w-7 place-items-center rounded-lg border border-vtn-border text-vtn-blue">
                  <Bookmark className="h-3.5 w-3.5" />
                </span>
              </div>

              <h1 className="mt-3 text-[clamp(26px,4vw,40px)] font-black leading-tight text-vtn-blue-ink">{post.title}</h1>

              <div className="mt-6 space-y-4 text-base leading-8 text-vtn-dark">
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
                      className="rounded-md border border-vtn-border bg-white px-3 py-1 text-[11px] font-bold text-vtn-blue"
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
              <h2 className="text-[28px] font-black text-vtn-blue-ink">Ưu đãi cần xác nhận</h2>
              <div className="mt-5 grid gap-5">
                {offers.map((offer, index) => (
                  <OfferCard key={index} title={offer.title} />
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-vtn-blue-soft text-vtn-blue">
                  <Bot className="h-5 w-5" />
                </span>
                <button className="flex flex-1 items-center gap-2 rounded-lg bg-vtn-blue px-4 py-3 text-white" onClick={openChat} type="button">
                  <span className="flex-1 text-left text-xs text-white/85">Bạn muốn tìm thông tin gì</span>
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
            {newsPosts.slice(0, 3).map((post, index) => (
              <Card key={index} className="overflow-hidden rounded-lg border-vtn-border bg-white shadow-sm">
                <img
                  src={`https://picsum.photos/seed/related${index + 1}/600/332`}
                  alt={`Minh họa bài viết liên quan: ${post.title}`}
                  className="h-[166px] w-full object-cover saturate-[0.85]"
                />
                <div className="flex items-center gap-3 p-4 text-vtn-dark">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-vtn-muted">{post.meta}</div>
                    <h3 className="mt-1 text-sm font-black leading-snug text-vtn-blue-ink">{post.title}</h3>
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-vtn-blue-soft text-vtn-blue">
                    <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
                  </span>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button variant="outline" className="h-auto rounded-lg border-vtn-border bg-white px-5 py-3 text-vtn-blue hover:bg-vtn-blue-soft">Xem thêm</Button>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
    </SitePageShell>
  )
}
