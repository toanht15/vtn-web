// Ảnh từ Thư viện ảnh (#162) phía site: đường dẫn công khai và srcset. Thuần, dùng được ở server lẫn client.
//
// Mỗi ảnh có nhiều biến thể (WebP + AVIF ở vài chiều rộng — lib/admin-kit/media/process.ts), lưu ở lớp lưu
// trữ chung dưới khoá `<id ảnh>/<rộng>w.<định dạng>`. Đường dẫn công khai luôn là `/media/<khoá>` (route
// app/(admin)/media/[...key]), dù file nằm ở ổ đĩa local hay S3/R2: đổi nơi lưu không đổi URL trong DB/HTML.

import { staticAvifSrcSet } from "./static-avif"

export type MediaVariant = { key: string; width: number; height: number; format: "webp" | "avif" }

/** Ảnh đủ để hiển thị: kích thước gốc + các biến thể. */
export type MediaImage = { width: number; height: number; variants: readonly MediaVariant[] }

export const MEDIA_PATH_PREFIX = "/media"

export const mediaUrl = (key: string) => `${MEDIA_PATH_PREFIX}/${key}`

/** `srcset` của một định dạng, chiều rộng tăng dần. */
export function mediaSrcSet(image: MediaImage, format: MediaVariant["format"]): string {
  return image.variants
    .filter((v) => v.format === format)
    .slice().sort((a, b) => a.width - b.width)
    .map((v) => `${mediaUrl(v.key)} ${v.width}w`)
    .join(", ")
}

/** Biến thể WebP nhỏ nhất rộng ≥ `minWidth` (không có thì lớn nhất) — cho `src` dự phòng, ảnh thu nhỏ. */
export function mediaVariant(image: MediaImage, minWidth: number, format: MediaVariant["format"] = "webp"): MediaVariant | null {
  const sorted = image.variants.filter((v) => v.format === format).slice().sort((a, b) => a.width - b.width)
  return sorted.find((v) => v.width >= minWidth) ?? sorted.at(-1) ?? null
}

// ── Ảnh của site: ảnh tĩnh trong public/ hoặc ảnh từ Thư viện ảnh (#168) ──────────────────────────────

/**
 * Ảnh một chỗ trên site có thể dùng: đường dẫn ảnh tĩnh có sẵn trong `public/` (chuỗi, vd
 * "/home/banner-home01-headbanner.webp") hoặc ảnh từ Thư viện ảnh (`MediaImage`, có nhiều biến thể).
 */
export type SiteImage = string | MediaImage

export const isMediaImage = (image: SiteImage): image is MediaImage => typeof image !== "string"

/** Một thẻ `<source>` của `<picture>`. */
export type PictureSource = { srcSet: string; type?: string; media?: string; sizes?: string }

/**
 * Các `<source>` cho một ảnh trong `<picture>`. Ảnh tĩnh: AVIF nếu có (lib/static-avif.ts), rồi chính file đó khi
 * có `media` (ảnh điện thoại; ảnh chính thì thẻ `<img>` lo). Ảnh Thư viện: AVIF rồi WebP, trình duyệt chọn cỡ theo `sizes`.
 */
export function pictureSources(image: SiteImage, { media, sizes = "100vw" }: { media?: string; sizes?: string } = {}): PictureSource[] {
  if (!isMediaImage(image)) {
    const avif = staticAvifSrcSet(image)
    return [...(avif ? [{ type: "image/avif", srcSet: avif, sizes, ...(media ? { media } : {}) }] : []), ...(media ? [{ srcSet: image, media }] : [])]
  }
  return (["avif", "webp"] as const)
    .map((format) => ({ type: `image/${format}`, srcSet: mediaSrcSet(image, format), sizes, ...(media ? { media } : {}) }))
    .filter((source) => source.srcSet)
}

/** `src` của thẻ `<img>`: đường dẫn ảnh tĩnh, hoặc biến thể WebP lớn nhất của ảnh Thư viện. */
export function imageSrc(image: SiteImage): string {
  if (!isMediaImage(image)) return image
  const variant = mediaVariant(image, image.width)
  return variant ? mediaUrl(variant.key) : ""
}
