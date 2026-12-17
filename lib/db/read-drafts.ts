import type { Db } from "./client"
import type { PreviewDraft } from "./draft-overlay"
import { drafts } from "./schema"

/**
 * Mọi nháp đang lưu, cho Xem trước (#163). Chỉ gọi khi draftMode bật — tức người xem đã đăng nhập Trang
 * quản trị (app/(admin)/admin/xem-truoc). Ít dòng (mỗi mục tối đa một nháp), nên đọc hết một lần.
 */
export async function readPreviewDrafts(db: Db): Promise<PreviewDraft[]> {
  const rows = await db.select({ entityType: drafts.entityType, entityId: drafts.entityId, data: drafts.data }).from(drafts)
  return rows.map((row) => ({ ...row, data: isRecord(row.data) ? row.data : {} }))
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
