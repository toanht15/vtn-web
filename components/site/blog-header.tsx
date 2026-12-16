"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { Headbanner } from "@/components/site/headbanner"
import { SiteSearch } from "@/components/site/site-search"
import type { BlogCategory, HeadbannerSlide } from "@/lib/types"
import { cn } from "@/lib/utils"

// BLOG-01/02 · POST-01/02 — banner ảnh + Ô tìm kiếm + dòng chuyên mục (breadcrumb).

const CATEGORY_ICONS: Record<string, string> = {
  "tin-tuc": "/blog/paper.svg",
  "su-kien": "/blog/megaphone.svg",
  "uu-dai": "/blog/fire.svg",
  "cong-dong": "/blog/world-humanitarian-day.svg",
  "thu-vien": "/blog/files.svg",
}

const ORDER = ["tin-tuc", "su-kien", "uu-dai", "cong-dong", "thu-vien"]

type BlogHeaderProps = {
  headbannerSlides: HeadbannerSlide[]
  blogCategories: BlogCategory[]
  /** Chuyên mục đang xem (tô tím). */
  activeCategoryId?: string
  /** <h1> ẩn cho trang không có tiêu đề hiển thị trong banner. */
  title?: string
  onSelectCategory?: (id: string) => void
}

export function BlogHeader({ headbannerSlides, blogCategories, activeCategoryId, title, onSelectCategory }: BlogHeaderProps) {
  const ordered = ORDER.map((id) => blogCategories.find((item) => item.id === id)).filter((item) => item !== undefined)
  return (
    <>
      <Headbanner slides={headbannerSlides} title={title} />
      <SiteSearch className="-mt-[37px] max-[860px]:-mt-[48px]" />
      <nav className="blog-crumbs vtn-section-lead" aria-label="Chuyên mục blog">
        <div className="blog-crumbs-path">
          <Link href="/" aria-label="Trang chủ" className="blog-crumbs-home">
            <span className="blog-crumbs-ic">
              <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
                <path d="M4 11.5 12 4.5l8 7V20h-5.5v-5.5h-5V20H4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          <Link href="/blog" className={cn("blog-crumbs-cat", !activeCategoryId || activeCategoryId === "all" ? "is-active" : undefined)} onClick={() => onSelectCategory?.("all")}>
            <span className="blog-crumbs-ic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/blog/paper.svg" alt="" aria-hidden="true" />
            </span>
            Blog
          </Link>
          <ChevronRight className="blog-crumbs-sep h-4 w-4" aria-hidden="true" />
        </div>
        <ul className="blog-crumbs-cats no-scrollbar">
          {ordered.map((category, index) => (
            <li key={category.id}>
              {index > 0 ? <span className="blog-crumbs-bar" aria-hidden="true">|</span> : null}
              <Link
                href={`/blog?cat=${category.id}`}
                aria-current={activeCategoryId === category.id ? "page" : undefined}
                className={cn("blog-crumbs-cat", activeCategoryId === category.id && "is-active")}
                onClick={(event) => {
                  if (!onSelectCategory) return
                  event.preventDefault()
                  onSelectCategory(category.id)
                  window.history.replaceState(null, "", `/blog?cat=${category.id}`)
                }}
              >
                <span className="blog-crumbs-ic">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={CATEGORY_ICONS[category.id]} alt="" aria-hidden="true" />
                </span>
                {category.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
