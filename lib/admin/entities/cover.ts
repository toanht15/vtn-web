import { mediaThumbs } from "../media"
import type { DbOrTx } from "../publishing-store"

// Ảnh đại diện của một mục cho màn danh sách (RowThumb) và ô "Khách đang thấy trên site" (LiveTile): ảnh Thư viện hoặc
// ảnh tĩnh có sẵn của site.

export type Cover = { mediaId: string } | { path: string } | null | undefined

/** Ảnh của Khoá học, Bài viết: ảnh Thư viện, chưa chọn thì ảnh tĩnh từ bản dựng site. */
export const imageCover = (data: { image?: { mediaId: string } | null; imagePath?: string }): Cover =>
  data.image ?? (data.imagePath ? { path: data.imagePath } : null)

/** Đọc mọi ảnh trong một câu truy vấn, trả hàm đổi từng ảnh sang URL ("" khi không có, hoặc ảnh không còn). */
export async function coverUrls(db: DbOrTx, covers: readonly Cover[], minWidth?: number): Promise<(cover: Cover) => string> {
  const thumbs = await mediaThumbs(db, covers.flatMap((cover) => (cover && "mediaId" in cover ? [cover.mediaId] : [])), minWidth)
  return (cover) => {
    if (!cover) return ""
    return "path" in cover ? cover.path : (thumbs.get(cover.mediaId) ?? "")
  }
}

/** Ảnh cho ô "Khách đang thấy trên site" ("" khi mục chưa lên site hoặc không có ảnh). */
export async function liveCoverUrl(db: DbOrTx, cover: Cover): Promise<string> {
  return (await coverUrls(db, [cover], 640))(cover)
}
