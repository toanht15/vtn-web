"use client"

import { ArrowRight, Bookmark, Bot, Calendar, ChevronLeft, Eye, Search, Star } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { newsPosts, offers } from "@/lib/site-data"

const tags = ["#VietTinhNguyen", "#tintuc", "#giaoducvietnam", "#nghiepvugiaoduc"]

export default function BlogPostPage() {
  const { openChat } = useChatModal()
  return (
    <SitePageShell headerClassName="bg-vtn-tint" headerProps={{ logoVariant: "grid" }}>
      <section className="section pt-8">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
            <article className="min-w-0">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-bold text-vtn-blue"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-vtn-tint text-vtn-blue">
                  <ChevronLeft className="h-4 w-4" />
                </span>
                Quay lại Blog
              </Link>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">Tin tức</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-vtn-muted"><Calendar className="h-3.5 w-3.5" />24/5/2026</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-vtn-muted"><Eye className="h-3.5 w-3.5" />2.8K lượt xem</span>
                <button className="ml-auto grid h-8 w-8 place-items-center rounded-full border border-vtn-line text-vtn-muted transition hover:border-vtn-blue hover:text-vtn-blue" aria-label="Lưu bài viết">
                  <Bookmark className="h-4 w-4" />
                </button>
              </div>

              <h1 className="mt-4 text-[clamp(24px,3.5vw,34px)] font-extrabold leading-tight text-vtn-ink">
                Bộ trưởng Bộ GD&amp;ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.
              </h1>

              <img
                src="https://picsum.photos/seed/blog-feature/900/520"
                alt="Bộ trưởng Bộ GD&ĐT phát biểu"
                className="mt-6 h-[340px] w-full rounded-2xl object-cover shadow-[var(--shadow-md)]"
              />

              <div className="mt-7 space-y-5 text-[16px] leading-[1.8] text-vtn-ink/90">
                <p className="text-lg font-semibold text-vtn-ink">
                  Bộ trưởng Bộ Giáo dục và Đào tạo vừa chỉ đạo rà soát toàn bộ các hội thi,
                  cuộc thi dành cho giáo viên trong năm học 2025–2026.
                </p>
                <p>
                  Mục tiêu là cắt giảm các hội thi hình thức, trả lại thời gian để giáo viên
                  tập trung vào công tác giảng dạy và nâng cao chuyên môn thực chất. Theo chỉ
                  đạo, các Sở GD&amp;ĐT cần rà soát và chỉ giữ lại những hội thi thực sự có giá
                  trị bồi dưỡng chuyên môn, gắn với yêu cầu thực tiễn của từng cấp học.
                </p>
                <p>
                  Việc cắt giảm hội thi dự kiến giúp giáo viên tiết kiệm từ 20–30% thời gian
                  chuẩn bị hồ sơ mỗi học kỳ. Chủ trương này cũng phù hợp với xu hướng đầu tư
                  vào các chứng chỉ nghiệp vụ có giá trị lâu dài thay vì các giải thưởng ngắn hạn.
                </p>
                <blockquote className="border-l-4 border-vtn-blue bg-vtn-tint px-5 py-4 text-[15px] font-medium italic text-vtn-ink">
                  “Hãy để giáo viên dành thời gian cho học sinh và cho chính sự phát triển
                  chuyên môn của mình.”
                </blockquote>
                <p>
                  Việt Tinh Nguyên đồng hành cùng giáo viên trong hành trình hoàn thiện hồ sơ
                  chuyên môn đúng hướng, với các khoá bồi dưỡng nghiệp vụ được công nhận toàn quốc.
                </p>
              </div>

              <div className="mt-8 rounded-2xl border border-vtn-line bg-white p-5 text-sm leading-7 text-vtn-ink">
                <p className="font-bold text-vtn-ink">Mọi thông tin liên hệ</p>
                <p className="mt-1 text-vtn-muted">Công ty Giáo dục Việt Tinh Nguyên</p>
                <p className="text-vtn-muted">Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hòa, TP. HCM</p>
                <p className="text-vtn-muted">Website: https://www.viettinhnguyen.vn/ · Hotline: 038.260.2840</p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-vtn-line px-3 py-1 text-[11px] font-bold text-vtn-muted transition hover:border-vtn-blue hover:text-vtn-blue"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-vtn-muted">Đánh giá: 4.5/33</p>
                  <div className="mt-1 flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={star <= 4 ? "h-4 w-4 fill-vtn-lime text-vtn-lime" : "h-4 w-4 fill-vtn-line text-vtn-line"}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </article>

            <aside className="lg:sticky lg:top-6 lg:self-start">
              <h2 className="text-xl font-extrabold text-vtn-ink">
                Ưu đãi <span className="text-vtn-blue">hot</span>
              </h2>
              <div className="mt-5 grid gap-5">
                {offers.map((offer, index) => (
                  <OfferCard key={index} title={offer.title} imageUrl={offer.imageUrl} />
                ))}
              </div>

              <button
                className="mt-8 flex w-full items-center gap-3 rounded-2xl border border-vtn-line bg-white p-3 text-left transition hover:border-vtn-blue"
                onClick={openChat}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-vtn-lime text-vtn-dark">
                  <Bot className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-vtn-ink">Cần hỗ trợ nhanh?</span>
                  <span className="block text-xs text-vtn-muted">Chat với tư vấn viên ngay</span>
                </span>
                <Search className="h-4 w-4 shrink-0 text-vtn-blue" />
              </button>
            </aside>
          </div>
        </Container>
      </section>

      <section className="section bg-white">
        <h2 className="section-title">
          Bài viết <span className="accent">liên quan</span>
        </h2>
        <Container className="mt-10">
          <div className="grid gap-6 md:grid-cols-3">
            {newsPosts.slice(0, 3).map((post, index) => (
              <Link key={index} href={`/blog/${post.slug ?? index + 1}`} className="group">
                <Card className="flex h-full flex-col overflow-hidden rounded-2xl border border-vtn-line bg-white shadow-[var(--shadow-sm)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]">
                  <div className="overflow-hidden">
                    <img
                      src={`https://picsum.photos/seed/related${index + 1}/600/332`}
                      alt={post.title}
                      className="h-[176px] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-vtn-muted">
                      <Calendar className="h-3.5 w-3.5" />
                      {post.meta}
                    </span>
                    <h3 className="mt-2 line-clamp-2 text-[15px] font-bold leading-snug text-vtn-ink group-hover:text-vtn-blue">
                      {post.title}
                    </h3>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-vtn-blue">
                      Đọc tiếp
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" className="h-11">
              <Link href="/blog">Xem tất cả bài viết</Link>
            </Button>
          </div>
        </Container>
      </section>

      <div className="dark-divider" />
    </SitePageShell>
  )
}
