"use client"

import { useState } from "react"
import { ArrowRight, Bot, Search } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Container } from "@/components/site/container"
import { OfferCard } from "@/components/site/offer-card"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useChatModal } from "@/components/site/chat-modal"
import { educationImages, newsImageUrls, newsPosts, offers } from "@/lib/site-data"
import { cn } from "@/lib/utils"

const categories = ["Ưu đãi", "Sự kiện", "Tin tức", "Trường học", "Tài liệu", "Cộng đồng", "Thư viện"]

export default function BlogPage() {
  const { openChat } = useChatModal()
  const [active, setActive] = useState(2)
  const featured = newsPosts[3] ?? newsPosts[0]

  return (
    <SitePageShell
      mainClassName="site-surface"
      headerClassName="premium-hero"
      headerInnerClassName="min-h-[460px] pb-12 pt-32 md:pt-36"
      headerProps={{ logoVariant: "grid" }}
      headerContent={
        <Container data-reveal>
          <span className="eyebrow">Tin tức giáo dục</span>
          <h1 className="mt-6 max-w-4xl text-[44px] font-black leading-[1.04] text-vtn-dark md:text-[72px]">
            Cập nhật tuyển sinh, chứng chỉ và chuyển động giáo dục.
          </h1>
          <p className="mt-6 max-w-2xl text-base font-medium leading-8 text-vtn-dark/70">
            Tin mới, ưu đãi, lịch khai giảng và hướng dẫn hồ sơ dành cho học viên trên toàn quốc.
          </p>
        </Container>
      }
    >
      <section className="px-4 py-8">
        <div className="bezel mx-auto max-w-5xl" data-reveal>
          <div className="bezel-core no-scrollbar flex items-center gap-2 overflow-x-auto p-2">
            {categories.map((category, index) => (
              <button
                key={`${category}-${index}`}
                className={cn(
                  "min-h-11 shrink-0 rounded-full px-5 text-xs font-black motion-smooth",
                  active === index ? "bg-vtn-blue text-white" : "text-vtn-dark/60 hover:bg-vtn-lavender",
                )}
                onClick={() => setActive(index)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-14 md:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div>
              <div className="bezel overflow-hidden" data-reveal>
                <div className="bezel-core grid overflow-hidden lg:grid-cols-[1.1fr_0.9fr]">
                  <Image
                    src={educationImages.blogFeature}
                    alt={featured.title}
                    width={900}
                    height={680}
                    unoptimized
                    className="h-[340px] w-full object-cover lg:h-full"
                  />
                  <div className="flex flex-col justify-between p-6 md:p-8">
                    <div>
                      <span className="rounded-full bg-vtn-lime px-3 py-1 text-[11px] font-black text-vtn-dark">
                        {featured.tag}
                      </span>
                      <div className="mt-5 text-xs font-bold text-vtn-blue">{featured.meta}</div>
                      <h2 className="mt-3 text-[28px] font-black leading-tight text-vtn-dark">
                        {featured.title}
                      </h2>
                      <p className="mt-4 text-sm leading-7 text-vtn-dark/65">{featured.excerpt}</p>
                    </div>
                    <Button asChild className="magnetic-button group mt-7 h-auto w-fit bg-vtn-blue text-white hover:bg-vtn-blue-deep">
                      <Link href={`/blog/${featured.slug}`}>
                        Đọc bài viết
                        <span className="button-orb bg-white/15 text-white">
                          <ArrowRight className="h-4 w-4" strokeWidth={1.45} />
                        </span>
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {newsPosts.slice(0, 6).map((post, index) => (
                  <Link key={`${post.title}-${index}`} href={`/blog/${post.slug ?? index + 1}`} data-reveal style={{ transitionDelay: `${index * 55}ms` }}>
                    <article className="bezel group h-full overflow-hidden motion-smooth hover:-translate-y-1">
                      <div className="bezel-core h-full overflow-hidden">
                        <Image
                          src={newsImageUrls[index % newsImageUrls.length]}
                          alt={post.title}
                          width={700}
                          height={420}
                          unoptimized
                          className="h-[190px] w-full object-cover"
                        />
                        <div className="flex min-h-[176px] flex-col justify-between p-5">
                          <div>
                            <div className="text-[11px] font-bold text-vtn-blue">{post.meta}</div>
                            <h3 className="mt-2 text-[16px] font-black leading-snug text-vtn-dark">{post.title}</h3>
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
                <Button className="btn-blue h-auto">Xem thêm</Button>
              </div>
            </div>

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
                      <p className="text-sm font-black text-white">Hỏi nhanh khóa học</p>
                      <p className="text-xs text-white/60">Nhận gợi ý theo nhu cầu</p>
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

      <div className="dark-divider" />
    </SitePageShell>
  )
}
