"use client"

import { useState } from "react"
import Link from "next/link"

import { BlogCard, HotOffersColumn, formatDate } from "@/components/site/blog-cards"
import { BlogHeader } from "@/components/site/blog-header"
import { Container } from "@/components/site/container"
import { Markdown } from "@/components/site/markdown"
import { PagedSlider } from "@/components/site/paged-slider"
import { SitePageShell } from "@/components/site/site-page-shell"
import { useSiteSettings } from "@/components/site/site-settings"
import { telHref } from "@/lib/contact"
import type { BlogCategory, BlogPost, BlogPostSummary, HeadbannerSlide } from "@/lib/types"

// POST-01 → POST-05. Lượt xem và đánh giá sao cố tình chưa hiển thị (CONTEXT.md → BlogPost).

type BlogPostPageProps = {
  headbannerSlides: HeadbannerSlide[]
  blogCategories: BlogCategory[]
  post: BlogPost
  /** Bài liên quan (relatedPosts, tối đa 6) — server đã chọn. */
  related: BlogPostSummary[]
  hotOffers: BlogPostSummary[]
}

export function BlogPostPage({ headbannerSlides, blogCategories, post, related, hotOffers }: BlogPostPageProps) {
  const { companyInfo } = useSiteSettings()
  const [copied, setCopied] = useState(false)

  const category = blogCategories.find((item) => item.id === post.categoryId)

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <SitePageShell>
      <BlogHeader headbannerSlides={headbannerSlides} blogCategories={blogCategories} activeCategoryId={post.categoryId} />

      <section className="vtn-section">
        <Container>
          <div className="article-layout">
            <article className="min-w-0">
              <div className="aspect-[16/9] overflow-hidden rounded-[25px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.image} alt="" aria-hidden="true" className="h-full w-full object-cover" />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-vtn-ink/80">
                {category ? (
                  <Link href={`/blog?cat=${category.id}`} className="news-card-tag">
                    {category.label}
                  </Link>
                ) : null}
                <span>{formatDate(post.publishedAt)}</span>
                <button type="button" className="post-share ml-auto" onClick={share} aria-label="Chia sẻ: sao chép đường dẫn bài viết">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/blog/share.svg" alt="" aria-hidden="true" loading="lazy" />
                </button>
                <span role="status" aria-live="polite" className="w-full text-right text-[14px] text-vtn-primary">
                  {copied ? "Đã sao chép đường dẫn bài viết" : ""}
                </span>
              </div>

              <h1 className="mt-2 text-[36px] font-bold leading-tight text-vtn-ink max-[860px]:text-[28px]">{post.title}</h1>

              <Markdown source={post.body} className="post-body mt-8" />

              <div className="post-body mt-8">
                <p>
                  <strong>Mọi thông tin liên hệ:</strong>
                  <br />
                  {companyInfo.name}
                  <br />
                  {companyInfo.address}
                  <br />
                  Website: {companyInfo.website}
                  <br />
                  Hotline: <a href={telHref(companyInfo.hotline)} className="tap-inline">{companyInfo.hotline}</a> (Phòng Đào tạo)
                </p>
              </div>

              {post.hashtags?.length ? (
                <ul className="mt-8 flex max-w-[470px] flex-wrap gap-[10px]" aria-label="Chủ đề">
                  {post.hashtags.map((tag) => (
                    <li key={tag}>
                      <Link
                        href={`/blog?tag=${encodeURIComponent(tag)}`}
                        className="post-hashtag"
                      >
                        #{tag}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>

            <HotOffersColumn offers={hotOffers} />
          </div>
        </Container>
      </section>

      {related.length ? (
        <section className="vtn-section">
          <Container>
            <h2 className="section-title !mx-0 !max-w-none !text-left max-sm:!text-center">Bài viết liên quan</h2>
            <div className="-mx-3 mt-[70px]">
              <PagedSlider
                items={related}
                itemKey={(item) => item.slug}
                unit="bài"
                lastLabel="Xem tất cả bài viết"
                onLast={() => {
                  window.location.href = "/blog"
                }}
                renderItem={(item) => <BlogCard post={item} />}
              />
            </div>
          </Container>
        </section>
      ) : null}
    </SitePageShell>
  )
}
