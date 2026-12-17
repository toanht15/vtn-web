import { type MediaImage, mediaSrcSet, mediaUrl, mediaVariant } from "@/lib/media"

// Thẻ ảnh của site cho ảnh từ Thư viện ảnh (#162): <picture> có AVIF rồi WebP, trình duyệt tự chọn cỡ theo
// `sizes`. Không qua next/image: ảnh đã được sharp nén sẵn nhiều cỡ lúc upload, tối ưu lại chỉ tốn CPU.
// Luôn có width/height để không giật bố cục (plan §8 mục 4).

export function MediaPicture({
  image,
  alt,
  sizes = "100vw",
  className,
  priority = false,
}: {
  image: MediaImage
  /** Rỗng = ảnh trang trí. */
  alt: string
  sizes?: string
  className?: string
  /** Ảnh ở màn hình đầu (Headbanner): tải ngay, ưu tiên cao. */
  priority?: boolean
}) {
  const fallback = mediaVariant(image, image.width)
  if (!fallback) return null
  return (
    <picture>
      <source type="image/avif" srcSet={mediaSrcSet(image, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={mediaSrcSet(image, "webp")} sizes={sizes} />
      {/* Không qua next/image: biến thể đã nén sẵn, xem chú thích đầu file. */}
      <img
        src={mediaUrl(fallback.key)}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={className}
      />
    </picture>
  )
}
