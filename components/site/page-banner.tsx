"use client"

import { Headbanner } from "@/components/site/headbanner"
import { SiteSearch } from "@/components/site/site-search"
import type { HeadbannerSlide } from "@/lib/types"

// Banner dải thấp 1920:340 (điện thoại cao 202px) với Ô tìm kiếm nằm GIỮA banner —
// CONTACT-01, CLASS-01. Không dùng transform để thanh tìm kiếm vẫn dính (fixed) được khi cuộn.

type PageBannerProps = {
  slides: HeadbannerSlide[]
  /** <h1> ẩn của trang; rỗng = không có. */
  title: string
}

export function PageBanner({ slides, title }: PageBannerProps) {
  return (
    <div className="relative">
      <Headbanner slides={slides} title={title} ratio="1920 / 340" mobileRatio="390 / 202" />
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-center [&>*]:pointer-events-auto">
        <SiteSearch />
      </div>
    </div>
  )
}
