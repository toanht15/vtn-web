import { and, eq } from "drizzle-orm"

import { mediaUsages } from "@/lib/db/schema"

import type { DbTx } from "./publishing-store"

// Ghi "nơi đang dùng ảnh" (bảng `media_usages`, #162) từ `writePublished` / `deletePublished` của một loại mục
// có trường ảnh. Tách khỏi ./media.ts vì file đó đọc sổ đăng ký ./entities (để ghi tên nơi dùng), còn các
// EntityDefinition trong ./entities lại cần các hàm này — để chung một file là import vòng.

/**
 * Ghi lại các ảnh một mục đang dùng (thay toàn bộ dòng cũ của mục). Gọi trong `writePublished` của
 * EntityDefinition có trường ảnh, cùng transaction Xuất bản: `{ image: mediaId, mobileImage: null }`.
 * Ảnh đã bị xoá → khoá ngoại báo lỗi → Xuất bản rollback (map bằng `MEDIA_USAGE_FK` trong `dbErrorToFields`).
 */
export async function setMediaUsages(tx: DbTx, entityType: string, entityId: string, fields: Record<string, string | null | undefined>) {
  await clearMediaUsages(tx, entityType, entityId)
  const rows = Object.entries(fields)
    .filter((entry): entry is [string, string] => Boolean(entry[1]))
    .map(([field, mediaId]) => ({ mediaId, entityType, entityId, field }))
  if (rows.length) await tx.insert(mediaUsages).values(rows)
}

/** Xoá mọi dòng dùng ảnh của một mục — gọi trong `deletePublished`. */
export async function clearMediaUsages(tx: DbTx, entityType: string, entityId: string) {
  await tx.delete(mediaUsages).where(and(eq(mediaUsages.entityType, entityType), eq(mediaUsages.entityId, entityId)))
}

/** Tên ràng buộc khoá ngoại `media_usages → media` (ảnh vừa bị xoá trong lúc đang Xuất bản). */
export const MEDIA_USAGE_FK = "media_usages_media_id_media_id_fk"
