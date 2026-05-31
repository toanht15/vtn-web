"use client"

import { Bookmark, ChevronLeft, ChevronRight, Star } from "lucide-react"
import Link from "next/link"
import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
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
      headerClassName="relative overflow-hidden bg-vtn-purple"
      headerProps={{ logoVariant: "grid", lightLogo: true }}
      headerBackground={
        <>
          <div className="hero-dots absolute inset-0" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-vtn-lime/20 blur-[60px]" />
        </>
      }
      headerContent={
        <div className="pb-10 pt-3 text-white">
          <Container>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-[12px] font-bold text-white/70 transition hover:text-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Quay lại Blog
            </Link>
            <h1 className="mt-4 max-w-2xl text-[clamp(20px,3vw,30px)] font-black leading-snug">
              Bộ trưởng Bộ GD&amp;ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên
              tập trung vào chuyên môn.
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold">
                Tin tức
              </span>
              <span className="text-[12px] text-white/60">13/5/2026 · 1.4K lượt xem</span>
            </div>
          </Container>
        </div>
      }
    >
      <section className="py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
            {/* Article */}
            <article>
              <img
                src="https://picsum.photos/seed/blog-article/1200/600"
                alt="Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn"
                className="h-[300px] w-full rounded-2xl object-cover shadow-[0_4px_20px_rgba(0,0,0,.1)]"
              />

              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-vtn-purple/25 px-3 py-1 text-[11px] font-bold text-vtn-purple"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <button
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-vtn-purple/30 text-vtn-purple transition hover:bg-vtn-purple/10"
                  aria-label="Lưu bài viết"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-8 space-y-5 text-[14.5px] leading-[1.85] text-vtn-dark/80">
                <p className="font-black text-vtn-dark">Lorem ipsum dolor sit amet</p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
                  incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
                  exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute
                  irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
                  pariatur. Excepteur sint occaecat cupidatat non proident.
                </p>
                <p className="font-black text-vtn-dark">Doloremque laudantium.</p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
                  incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
                  exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute
                  irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
                  pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia
                  deserunt mollit anim id est laborum.
                </p>
                <p>
                  Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium
                  doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore
                  veritatis et quasi architecto beatae vitae dicta sunt explicabo. Nemo enim ipsam
                  voluptatem quia voluptas sit aspernatur aut odit aut fugit.
                </p>
              </div>

              {/* Contact info block */}
              <div className="mt-8 rounded-2xl bg-vtn-lavender p-5 text-sm leading-7">
                <p className="font-black text-vtn-dark">Thông tin liên hệ:</p>
                <p className="text-vtn-dark/65">Công ty Giáo dục Việt Tinh Nguyên</p>
                <p className="text-vtn-dark/65">154/30/3 Phạm Văn Hai, P. Tân Sơn Hòa, TP. HCM</p>
                <p className="text-vtn-dark/65">
                  Hotline:{" "}
                  <a href="tel:0382602840" className="font-black text-vtn-purple hover:underline">
                    038.260.2840
                  </a>
                </p>
              </div>

              {/* Rating */}
              <div className="mt-6 flex items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-vtn-purple/10 px-3 py-1 text-[11px] font-bold text-vtn-purple"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-xs text-vtn-dark/50">Đánh giá: 4.5/33</p>
                  <div className="mt-1 flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${star <= 4 ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="space-y-7">
              <div>
                <h2 className="text-lg font-black text-vtn-purple">Ưu đãi hot</h2>
                <div className="mt-4 space-y-4">
                  {offers.map((offer, index) => (
                    <OfferCard key={index} title={offer.title} imageUrl={offer.imageUrl} />
                  ))}
                </div>
              </div>

              <div
                className="flex cursor-pointer items-center gap-3 rounded-2xl bg-vtn-purple p-4 text-white transition hover:bg-[#4636e8]"
                onClick={openChat}
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-vtn-lime text-vtn-purple">
                  <Search className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-black">Tìm khóa học nhanh</p>
                  <p className="mt-0.5 text-[11px] text-white/60">Hỏi AI về khóa học phù hợp</p>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      {/* Related posts */}
      <section className="bg-vtn-lavender py-12">
        <h2 className="section-title">Bài viết liên quan</h2>
        <Container className="mt-8">
          <div className="grid gap-5 md:grid-cols-3">
            {newsPosts.slice(0, 3).map((post, index) => (
              <Link
                key={index}
                href={`/blog/${post.slug ?? index + 1}`}
                className="news-card"
              >
                <img
                  src={`https://picsum.photos/seed/related${index + 1}/600/332`}
                  alt={post.title}
                  className="h-[160px] w-full object-cover"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-vtn-purple/10 px-2.5 py-0.5 text-[10px] font-bold text-vtn-purple">
                      {post.tag}
                    </span>
                    <span className="shrink-0 text-[10px] text-vtn-dark/40">{post.meta}</span>
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-[13px] font-black leading-snug text-vtn-dark">
                    {post.title}
                  </h3>
                  <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-vtn-purple">
                    Đọc thêm <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button className="btn-red h-auto">Xem thêm bài viết</Button>
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
