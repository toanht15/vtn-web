// Ảnh từ Thư viện ảnh (#162) phía site: đường dẫn công khai và srcset. Thuần, dùng được ở server lẫn client.
//
// Mỗi ảnh có nhiều biến thể (WebP + AVIF ở vài chiều rộng — lib/admin-kit/media/process.ts), lưu ở lớp lưu
// trữ chung dưới khoá `<id ảnh>/<rộng>w.<định dạng>`. Đường dẫn công khai luôn là `/media/<khoá>` (route
// app/(admin)/media/[...key]), dù file nằm ở ổ đĩa local hay S3/R2: đổi nơi lưu không đổi URL trong DB/HTML.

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
