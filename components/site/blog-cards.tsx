"use client"

import Link from "next/link"

import { CardRail } from "@/components/site/card-rail"
import type { BlogPostSummary } from "@/lib/types"

// Thẻ bài (BLOG-03, POST-05) và cột "Ưu đãi hot" (BLOG-04, POST-04).
// Lượt xem cố tình không hiển thị (CONTEXT.md → BlogPost).

export function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

export function BlogCard({ post }: { post: BlogPostSummary }) {
  return (
    <Link href={`/blog/${post.slug}`} className="blog-card">
      <div className="blog-card-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.image} alt="" aria-hidden="true" loading="lazy" />
      </div>
      <div className="blog-card-row">
        <p className="blog-card-meta">{formatDate(post.publishedAt)}</p>
        <span className="blog-card-arrow" aria-hidden="true" />
      </div>
      <h3 className="blog-card-title">{post.title}</h3>
    </Link>
  )
}

export function HotOffersColumn({ offers }: { offers: BlogPostSummary[] }) {
  // Website: cột đứng yên dưới thanh tìm kiếm và cuộn riêng (feedback Hiệp #7) — xem globals.css.
  return (
    <aside className="hot-offers" aria-labelledby="hot-offers-title">
      <h2 id="hot-offers-title" className="section-title hot-offers-title">
        Ưu đãi hot
      </h2>
      <CardRail label="Ưu đãi hot" className="hot-offers-rail">
        {offers.slice(0, 3).map((offer) => (
          <Link key={offer.slug} href={`/blog/${offer.slug}`} className="hot-offer">
            <div className="hot-offer-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={offer.image} alt="" aria-hidden="true" loading="lazy" />
            </div>
            <div className="hot-offer-body">
              <h3>{offer.title}</h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/home/arrow-home06-button.svg" alt="" aria-hidden="true" loading="lazy" />
            </div>
          </Link>
        ))}
      </CardRail>
    </aside>
  )
}
