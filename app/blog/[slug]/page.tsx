"use client"

import { Bookmark, Bot, ChevronLeft, ChevronRight, Search } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"

const tags = ["#VietTinhNguyen", "#tintuc", "#giaoducvietnam", "#nhtucgiaoduc"]

export default function BlogPostPage() {
  const { openChat } = useChatModal()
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
                Tin tức
              </span>
              <span className="text-xs font-bold text-white/75">24/5/2026 · 2.8K lượt xem</span>
              <span className="grid h-8 w-8 place-items-center rounded-full border border-white/25 bg-white/12 text-white shadow-sm">
                <Bookmark className="h-3.5 w-3.5" />
              </span>
            </div>

            <h1 className="hero-page-title mt-4">
              Bộ trưởng Bộ GD&amp;ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.
            </h1>
          </div>
        </Container>
      }
    >
      <section className="relative py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <article>
              <div className="placeholder-block h-[300px] rounded-2xl shadow-sm ring-1 ring-blue-100" />

              <div className="mt-6 space-y-4 text-[15px] leading-8 text-slate-700">
                <p className="font-bold">Lorem ipsum dolor sit amet</p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
                  labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
                  laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
                  voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non
                  proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde
                  omnis iste natus error sit voluptatem accusantium doloremque laudantium.
                </p>
                <p className="font-bold">Doloremque laudantium.</p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
                  labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
                  laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
                  voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non
                  proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde
                  omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam,
                  eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
                  Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia
                  consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam
                  est, qui dolorem ipsum quia dolor sit amet, consectetur adipisci velit, sed quia non numquam
                  eius modi tempora incidunt ut labore et dolore magnam aliquam quaerat voluptatem.
                </p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
                  labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
                  laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in
                  voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non
                  proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde
                  omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam,
                  eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
                  Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.
                </p>
              </div>

              <div className="mt-8 space-y-1 text-sm leading-7">
                <p className="font-extrabold">Mọi thông tin liên hệ:</p>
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
                {offers.map((offer, index) => (
                  <OfferCard key={index} title={offer.title} />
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

      <section className="py-10">
        <h2 className="section-title">Bài viết liên quan</h2>
        <Container className="mt-8">
          <div className="grid gap-5 md:grid-cols-3">
            {newsPosts.slice(0, 3).map((post, index) => (
              <Card key={index} className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="placeholder-block h-[166px]" />
                <div className="flex items-center gap-3 bg-vtn-purple p-4 text-white">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white/75">{post.meta}</div>
                    <h3 className="mt-1 text-sm font-bold leading-snug">{post.title}</h3>
                  </div>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-vtn-lime">
                    <ChevronRight className="h-3.5 w-3.5 text-vtn-purple" strokeWidth={2.5} />
                  </span>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button className="btn-red h-auto">Xem thêm</Button>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
    </SitePageShell>
  )
}
