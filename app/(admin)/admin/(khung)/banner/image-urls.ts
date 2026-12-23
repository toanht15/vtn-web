import { type BannerImageValue, bannerMediaId } from "@/lib/admin/entities/banner-image"
import { mediaThumbs } from "@/lib/admin/media"
import type { DbOrTx } from "@/lib/admin/publishing-store"

/** URL ảnh nhỏ của các ảnh banner, đúng thứ tự: ảnh tĩnh của site giữ đường dẫn, ảnh Thư viện lấy biến thể nhỏ, không có → "". */
export async function bannerImageUrls(db: DbOrTx, images: readonly (BannerImageValue | null | undefined)[], minWidth?: number): Promise<string[]> {
  const thumbs = await mediaThumbs(db, images.flatMap((image) => bannerMediaId(image ?? null) ?? []), minWidth)
  return images.map((image) => (!image ? "" : "path" in image ? image.path : (thumbs.get(image.mediaId) ?? "")))
}
