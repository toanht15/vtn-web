"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"

import { BlogCard, HotOffersColumn, formatDate } from "@/components/site/blog-cards"
import { BlogHeader } from "@/components/site/blog-header"
import { CardRail } from "@/components/site/card-rail"
import { Container } from "@/components/site/container"
import { SitePageShell } from "@/components/site/site-page-shell"
import { postsWithHashtag } from "@/lib/blog"
import type { BlogCategory, BlogPostSummary, HeadbannerSlide } from "@/lib/types"

// BLOG-01 → BLOG-04. Lọc theo ?cat=<chuyên mục> hoặc ?tag=<hashtag> (đọc lúc mount để trang vẫn tĩnh).

const PAGE_SIZE = 6
const MAX_POSTS = 18

type BlogPageProps = {
  headbannerSlides: HeadbannerSlide[]
  blogCategories: BlogCategory[]
  /** Mọi bài, không kèm body — trang danh sách chỉ hiện thẻ. */
  posts: BlogPostSummary[]
  hotOffers: BlogPostSummary[]
}

export function BlogPage({ headbannerSlides, blogCategories, posts, hotOffers }: BlogPageProps) {
  const [categoryId, setCategoryId] = useState("all")
  const [tag, setTag] = useState<string | null>(null)
  const [limit, setLimit] = useState(PAGE_SIZE)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const cat = params.get("cat")
    const hashtag = params.get("tag")
    requestAnimationFrame(() => {
      if (cat && blogCategories.some((item) => item.id === cat)) setCategoryId(cat)
      if (hashtag) setTag(hashtag)
    })
  }, [blogCategories])

  const sorted = useMemo(() => [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), [posts])
  const filtered = tag
    ? postsWithHashtag(tag, sorted)
    : sorted.filter((post) => categoryId === "all" || post.categoryId === categoryId)
  const [featured, ...rest] = filtered
  const listed = rest.slice(0, Math.min(limit, MAX_POSTS))
  const canLoadMore = rest.length > listed.length && listed.length < MAX_POSTS
  const activeLabel = blogCategories.find((item) => item.id === categoryId)?.label

  return (
    <SitePageShell>
      <BlogHeader
        headbannerSlides={headbannerSlides}
        blogCategories={blogCategories}
        activeCategoryId={categoryId}
        onSelectCategory={(id) => {
          setCategoryId(id)
          setTag(null)
          setLimit(PAGE_SIZE)
        }}
      />

      <section className="vtn-section">
        <Container>
          <div className="blog-layout">
            <div className="min-w-0">
              <h1 className="section-title !mx-0 !max-w-none !text-left max-sm:!text-center">Blog</h1>
              {tag ? (
                <p className="mt-3 text-[18px] text-vtn-ink">
                  Chủ đề <strong className="text-vtn-primary">#{tag}</strong> ·{" "}
                  <Link href="/blog" className="tap-inline underline underline-offset-4" onClick={() => setTag(null)}>
                    xem tất cả
                  </Link>
                </p>
              ) : activeLabel ? (
                <p className="mt-3 text-[18px] text-vtn-ink">Chuyên mục {activeLabel}</p>
              ) : null}

              {featured ? (
                <Link href={`/blog/${featured.slug}`} className="blog-featured block">
                  <div className="blog-featured-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={featured.image} alt="" aria-hidden="true" />
                  </div>
                  <p className="blog-card-meta">{formatDate(featured.publishedAt)}</p>
                  <h2 className="blog-featured-title">{featured.title}</h2>
                </Link>
              ) : (
                <p className="mt-10 text-[18px]">Chưa có bài viết nào.</p>
              )}

              {listed.length ? (
                <CardRail label="Danh sách bài viết" className="blog-list">
                  {listed.map((post) => (
                    <BlogCard key={post.slug} post={post} />
                  ))}
                </CardRail>
              ) : null}

              {canLoadMore ? (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    className="h-[50px] rounded-[26px] bg-vtn-primary px-8 text-[18px] font-black text-white transition hover:-translate-y-0.5 hover:brightness-[.92]"
                    onClick={() => setLimit((value) => value + PAGE_SIZE)}
                  >
                    Xem thêm
                  </button>
                </div>
              ) : null}
            </div>

            <HotOffersColumn offers={hotOffers} />
          </div>
        </Container>
      </section>
    </SitePageShell>
  )
}
