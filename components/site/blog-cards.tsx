"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Link from "next/link"

import { CardRail } from "@/components/site/card-rail"
import type { BlogPost } from "@/lib/types"

// Thẻ bài (BLOG-03, POST-05) và cột "Ưu đãi hot" (BLOG-04, POST-04).
// Lượt xem cố tình không hiển thị (CONTEXT.md → BlogPost).

export function formatDate(iso: string) {
  const [year, month, day] = iso.split("-")
  return `${day}/${month}/${year}`
}

export function BlogCard({ post }: { post: BlogPost }) {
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

/**
 * Cột ghim 2 chiều: vừa màn hình → ghim trên cách đỉnh 110px; cao hơn màn hình → cuộn tới
 * hết đáy rồi ghim dưới (top âm). Điện thoại không ghim.
 */
function useTwoWaySticky<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [top, setTop] = useState(110)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setTop(Math.min(110, window.innerHeight - el.offsetHeight - 24))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    window.addEventListener("resize", update)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", update)
    }
  }, [])
  return { ref, style: { "--sticky-top": `${top}px` } as CSSProperties }
}

export function HotOffersColumn({ offers }: { offers: BlogPost[] }) {
  const { ref, style } = useTwoWaySticky<HTMLElement>()
  return (
    <aside ref={ref} className="hot-offers" style={style} aria-labelledby="hot-offers-title">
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
              <img src="/home/arrow-home06-button.svg" alt="" aria-hidden="true" />
            </div>
          </Link>
        ))}
      </CardRail>
    </aside>
  )
}
