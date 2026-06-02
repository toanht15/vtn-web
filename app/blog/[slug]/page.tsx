"use client"

import { ChevronLeft, MessageCircle, Star } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"

const tags = ["#VietTinhNguyen", "#tintucgiaoduc", "#hocminhbach", "#boiduongnghiepvu"]

export default function BlogPostPage() {
  const { openChat } = useChatModal()
  const params = useParams<{ slug?: string }>()
  const slug = typeof params.slug === "string" ? params.slug : ""
  const post = newsPosts.find((item) => item.slug === slug) ?? newsPosts[0]
  const paragraphs = post.body?.split("\n\n").filter(Boolean) ?? [post.excerpt]
  const relatedPosts = newsPosts.filter((item) => item.slug !== post.slug).slice(0, 3)

  return (
    <SitePageShell headerClassName="bg-vtn-lavender" headerProps={{ logoVariant: "grid" }}>
      <section className="section-block bg-white">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <article>
              <Link href="/blog" className="inline-flex items-center gap-2 text-xs font-black text-vtn-blue">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-vtn-soft text-vtn-blue">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </span>
                Trang trước
              </Link>

              <div className="media-frame relative mt-5 h-[320px]">
                <Image
                  src={`https://picsum.photos/seed/${post.slug ?? "blog-post"}/1000/580`}
                  alt={`Minh họa bài viết: ${post.title}`}
                  fill
                  sizes="(min-width: 1024px) 760px, 100vw"
                  className="media-img"
                  priority
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-vtn-soft px-3 py-1 text-[11px] font-black text-vtn-blue">
                  {post.tag}
                </span>
                <span className="text-xs font-bold text-slate-500">{post.meta}</span>
                {slug && post.slug !== slug ? (
                  <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
                    Không tìm thấy slug, đang hiển thị bài mới nhất
                  </span>
                ) : null}
              </div>

              <h1 className="mt-4 text-[clamp(28px,5vw,44px)] font-black leading-tight text-vtn-dark">
                {post.title}
              </h1>
              <p className="mt-4 text-base leading-8 text-slate-700">{post.excerpt}</p>

              <div className="mt-7 space-y-4 text-sm leading-8 text-slate-700">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <Card className="surface-card mt-8 border-vtn-blue/10 p-5 shadow-none">
                <h2 className="text-base font-black text-vtn-dark">Thông tin cần kiểm tra trước khi đăng ký</h2>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Lịch khai giảng, học phí, ưu đãi và đơn vị cấp chứng chỉ có thể thay đổi
                  theo từng lớp. Học viên nên yêu cầu tư vấn viên gửi thông tin xác nhận
                  trước khi thanh toán.
                </p>
                <Button className="btn-red mt-5 h-11 px-5" onClick={openChat}>
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Hỏi thêm về bài viết
                </Button>
              </Card>

              <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-vtn-blue/25 px-3 py-1 text-[11px] font-bold text-vtn-blue"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs font-bold text-slate-500">Đánh giá nội dung: 4.5/5</p>
                  <div className="mt-1 flex gap-0.5 sm:justify-end" aria-label="Đánh giá 4.5 trên 5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={star <= 4 ? "h-4 w-4 fill-amber-400 text-amber-400" : "h-4 w-4 text-slate-300"}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </article>

            <aside>
              <Card className="surface-card border-vtn-blue/10 p-5 shadow-none">
                <h2 className="text-lg font-black text-vtn-dark">Cần tư vấn sau khi đọc?</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Đội ngũ tư vấn sẽ giúp bạn đối chiếu thông tin bài viết với hồ sơ thực tế.
                </p>
                <Button className="btn-red mt-5 h-11 px-5" onClick={openChat}>
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Hỏi tư vấn viên
                </Button>
              </Card>

              <h2 className="mt-8 text-xl font-black text-vtn-dark">Ưu đãi cần xác nhận</h2>
              <div className="mt-4 grid gap-5">
                {offers.map((offer) => (
                  <OfferCard key={offer.title} title={offer.title} imageUrl={offer.imageUrl} />
                ))}
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <section className="section-block bg-vtn-lavender">
        <Container>
          <h2 className="section-title">Bài viết liên quan</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {relatedPosts.map((item, index) => (
              <Link key={item.slug ?? item.title} href={`/blog/${item.slug ?? index + 1}`} className="block">
                <Card className="interactive-card h-full overflow-hidden border-vtn-blue/10 shadow-none">
                  <div className="media-frame relative h-[166px] rounded-none">
                    <Image
                      src={`https://picsum.photos/seed/related${index + 1}/600/332`}
                      alt={`Minh họa bài viết liên quan: ${item.title}`}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="media-img"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-bold text-slate-500">{item.meta}</p>
                    <h3 className="mt-2 text-sm font-black leading-snug text-vtn-dark">{item.title}</h3>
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
