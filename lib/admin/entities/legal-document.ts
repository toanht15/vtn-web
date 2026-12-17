import { asc, eq } from "drizzle-orm"

import type { EntityDefinition, FieldErrors } from "@/lib/admin-kit/publishing/types"
import { legalUpdatedAt, toLegalValues } from "@/lib/db/settings-entities"
import { legalDocuments } from "@/lib/db/schema"

import type { DbOrTx } from "../publishing-store"
import {
  LEGAL_DOCUMENT_TYPE,
  type LegalDocumentData,
  legalDocumentDraftSchema,
  legalDocumentPublishSchema,
} from "./legal-document-schema"

// Trang Pháp lý (#169): một mục = một dòng `legal_documents`. Danh sách cố định (route riêng cho từng trang): không
// Thêm / Xoá. Xuất bản đổi tiêu đề / tóm tắt / nội dung thì `updated_at` thành hôm nay (giờ Việt Nam) — với Chính
// sách bảo mật đó là `policy_version` ghi kèm mỗi Lead gửi sau đó (app/api/lead/route.ts).

export const legalDocumentEntity: EntityDefinition<LegalDocumentData, DbOrTx> = {
  type: LEGAL_DOCUMENT_TYPE,
  draftSchema: legalDocumentDraftSchema,
  publishSchema: legalDocumentPublishSchema,
  label: (data) => (typeof data.title === "string" && data.title.trim()) || "Trang pháp lý",
  async readPublished(db, id) {
    const [row] = await db.select().from(legalDocuments).where(eq(legalDocuments.id, id))
    return row ? toLegalValues(row) : null
  },
  async writePublished(db, id, data) {
    const [row] = await db.select().from(legalDocuments).where(eq(legalDocuments.id, id))
    if (!row) throw new Error(`Trang pháp lý ${id}: không có trong legal_documents`)
    await db
      .update(legalDocuments)
      .set({ title: data.title, summary: data.summary, body: data.body, updatedAt: legalUpdatedAt(data, row, new Date()) })
      .where(eq(legalDocuments.id, id))
  },
  checkPublish(data, before): FieldErrors | null {
    if (!before) return { "": "Không tìm thấy trang pháp lý. Tải lại trang." }
    // Đường dẫn là route riêng (app/(site)/<slug>), không đổi được.
    if (data.slug !== before.slug) return { slug: "Không đổi được đường dẫn của trang pháp lý." }
    return null
  },
}

/** Các trang pháp lý theo thứ tự (màn danh sách), kèm ngày cập nhật đang trên site. */
export async function listLegalDocuments(db: DbOrTx) {
  const rows = await db.select().from(legalDocuments).orderBy(asc(legalDocuments.position))
  return rows.map((row) => ({ id: row.id, data: toLegalValues(row), updatedAt: row.updatedAt }))
}

/** Ngày cập nhật đang trên site của một trang pháp lý (trang sửa). */
export async function legalDocumentUpdatedAt(db: DbOrTx, id: string): Promise<string | null> {
  const [row] = await db.select({ updatedAt: legalDocuments.updatedAt }).from(legalDocuments).where(eq(legalDocuments.id, id))
  return row?.updatedAt ?? null
}
