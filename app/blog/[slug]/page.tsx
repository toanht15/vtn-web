"use client"

import { Bookmark, Bot, ChevronLeft, ChevronRight, Search } from "lucide-react"
import Image from "next/image"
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
    <SitePageShell headerClassName="bg-vtn-lavender" headerProps={{ logoVariant: "grid" }}>
      <section className="relative py-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_310px]">
            <article>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-xs font-black text-vtn-blue"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-vtn-lime text-vtn-blue">
                  <ChevronLeft className="h-4 w-4" />
                </span>
                Trang trước
              </Link>

              <div className="relative mt-5 h-[300px] overflow-hidden rounded-[20px]">
                <Image
                  src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900&q=80"
                  alt="Bài viết VTN"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 700px"
                  priority
                />
              </div>

              <div className="mt-4 flex items-center gap-3">
                <span className="rounded-full bg-vtn-blue px-3 py-1 text-[11px] font-black text-white">
                  Tin tức
                </span>
                <span className="text-xs font-bold text-vtn-blue">24/5/2026 · 2.8K lượt xem</span>
                <span className="ml-auto grid h-7 w-7 place-items-center rounded-full border border-vtn-blue/30 text-vtn-blue">
                  <Bookmark className="h-3.5 w-3.5" />
                </span>
              </div>

              <h1 className="mt-3 text-[24px] font-black leading-tight">
                Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.
              </h1>

              <div className="mt-6 space-y-4 text-sm leading-7 text-vtn-dark/80">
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
                      className="rounded-full border border-vtn-blue/30 px-3 py-1 text-[11px] font-bold text-vtn-blue"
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
              <h2 className="text-[28px] font-black text-vtn-blue">Ưu đãi hot</h2>
              <div className="mt-5 grid gap-5">
                {offers.map((offer, index) => (
                  <OfferCard key={index} title={offer.title} index={index} />
                ))}
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-vtn-lime text-vtn-blue">
                  <Bot className="h-5 w-5" />
                </span>
                <div className="flex flex-1 items-center gap-2 rounded-full bg-vtn-blue px-4 py-2 text-white" onClick={openChat}>
                  <Input
                    className="h-7 border-0 bg-transparent px-0 text-xs text-white placeholder:text-white/70 focus-visible:ring-0"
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
              <Card key={index} className="overflow-hidden rounded-2xl border-0 shadow-md">
                <div className="relative h-[166px]">
                  <Image
                    src={`https://images.unsplash.com/photo-${["1456406644174-8ddd4cd52a06","1434030216411-0b793f4b4173","1427504494785-3a9ca7044f45"][index]}?w=500&q=75`}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="flex items-center gap-3 bg-vtn-blue p-4 text-white">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-white/75">{post.meta}</div>
                    <h3 className="mt-1 text-sm font-black leading-snug">{post.title}</h3>
                  </div>
                  <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-[5px] bg-vtn-lime">
                    <ChevronRight className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
                  </span>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Button className="btn-blue h-auto hover:bg-[#241f7a]">Xem thêm</Button>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
    </SitePageShell>
  )
}
