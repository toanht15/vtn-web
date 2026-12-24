import { existsSync, statSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { imageSrc, pictureSources } from "./media"
import { blogHeadbannerSlides, courseHeadbannerSlides, homeHeadbannerSlides } from "./site-data"
import { STATIC_AVIF, staticAvifPath, staticAvifSrcSet } from "./static-avif"

const file = (path: string) => join(process.cwd(), "public", path)

describe("bản AVIF của ảnh tĩnh", () => {
  it.each(Object.entries(STATIC_AVIF))("%s: đủ file, bản lớn nhất nhẹ hơn WebP gốc", (webp, widths) => {
    for (const width of widths) expect(existsSync(file(staticAvifPath(webp, width))), `thiếu bản ${width} — chạy pnpm images:avif`).toBe(true)
    expect(statSync(file(staticAvifPath(webp, Math.max(...widths)))).size).toBeLessThan(statSync(file(webp)).size)
  })

  it("Headbanner nặng (Trang chủ, Khoá học, Blog) đều có bản AVIF cho cả điện thoại và máy tính", () => {
    for (const slide of [...homeHeadbannerSlides, ...courseHeadbannerSlides, ...blogHeadbannerSlides]) {
      for (const image of [slide.image, slide.mobileImage]) expect(typeof image === "string" && staticAvifSrcSet(image), String(image)).toBeTruthy()
    }
  })

  it("<source>: AVIF trước, WebP sau; ảnh không có bản AVIF giữ như cũ", () => {
    const mobile = "/home/bannermobile-home01-headbanner.webp"
    const media = "(max-width: 767px)"
    expect(pictureSources(mobile, { media })).toEqual([
      { type: "image/avif", srcSet: "/home/bannermobile-home01-headbanner-750.avif 750w, /home/bannermobile-home01-headbanner-1080.avif 1080w", sizes: "100vw", media },
      { srcSet: mobile, media },
    ])
    expect(pictureSources("/home/banner-home01-headbanner.webp").map((s) => s.type)).toEqual(["image/avif"])
    expect(imageSrc(mobile)).toBe(mobile)
    expect(pictureSources("/images/khac.webp")).toEqual([])
    expect(pictureSources("/images/khac.webp", { media })).toEqual([{ srcSet: "/images/khac.webp", media }])
    expect(staticAvifSrcSet("constructor")).toBeNull()
  })
})
