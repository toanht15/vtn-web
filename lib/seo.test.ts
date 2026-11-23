import { describe, expect, it } from "vitest"

import { DEFAULT_OG_IMAGE, SITE_NAME, pageMetadata } from "@/lib/seo"

describe("pageMetadata", () => {
  it("luôn có ảnh chia sẻ — trang con khai báo openGraph là mất ảnh của layout", () => {
    const meta = pageMetadata({ title: "Blog", description: "x", path: "/blog" })
    expect(meta.openGraph?.images).toEqual([DEFAULT_OG_IMAGE])
  })

  it("dùng ảnh riêng của bài khi có", () => {
    const meta = pageMetadata({ title: "Bài", description: "x", path: "/blog/bai", image: "/a.jpg", type: "article" })
    expect(meta.openGraph?.images).toEqual(["/a.jpg"])
  })

  it("giữ siteName, locale, canonical và gắn tên thương hiệu vào og:title", () => {
    const meta = pageMetadata({ title: "Liên hệ", description: "x", path: "/lien-he" })
    expect(meta.title).toBe("Liên hệ")
    expect(meta.alternates?.canonical).toBe("/lien-he")
    expect(meta.openGraph).toMatchObject({ siteName: SITE_NAME, locale: "vi_VN", url: "/lien-he", title: `Liên hệ | ${SITE_NAME}` })
  })

  it("trang chủ không đặt title để dùng title mặc định của layout", () => {
    expect(pageMetadata({ description: "x", path: "/" })).not.toHaveProperty("title")
  })
})
