// Kiểu dùng chung của cơ chế Nháp / Xuất bản (plan §7.2). Không biết gì về VTN: loại mục, bảng typed, nhãn
// trường do lib/admin truyền vào qua EntityDefinition và PublishingStore.
import type { z } from "zod"

/** Người đang thao tác (ghi vào nháp, revision, nhật ký hoạt động). */
export type Actor = { id: string; name: string }

/** Lỗi theo trường: tên trường → câu báo lỗi tiếng Việt. Khoá `""` là lỗi chung (khung đỏ đầu form). */
export type FieldErrors = Record<string, string>

/** Dữ liệu một mục: object phẳng các trường của form (cũng là hình dạng lưu trong nháp và revision). */
export type EntityData = Record<string, unknown>

/**
 * Mốc phiên bản client đang sửa trên đó: version của nháp (null = chưa có nháp) và revision mới nhất (null =
 * chưa từng Xuất bản qua Trang quản trị). Lưu / Xuất bản mà mốc đã cũ (người khác vừa lưu hoặc xuất bản)
 * → bị từ chối, không tự gộp (docs/admin-ui.md §5).
 */
export type VersionToken = { draftVersion: number | null; revisionId: string | null }

/** Nháp đang lưu trong DB. */
export type StoredDraft = { data: unknown; version: number; updatedAt: Date; updatedByName: string | null }

/** Revision mới nhất của một mục. */
export type StoredRevision = { id: string; publishedAt: Date; publishedByName: string | null }

/** Một dòng của tab Lịch sử: một lần Xuất bản (docs/admin-ui.md §4). */
export type RevisionSummary = { id: string; publishedAt: Date; publishedBy: string | null; changedFields: string[] }

/** Một dòng nhật ký hoạt động. */
export type AuditEntry = {
  actor: Actor
  action: string
  entityType: string
  entityId: string
  entityLabel: string
  detail?: Record<string, unknown>
}

/** Thao tác trên bảng drafts / revisions / audit_log, luôn chạy trong một transaction. */
export interface PublishingTx {
  /** Đọc nháp và khoá dòng (SELECT … FOR UPDATE) tới hết transaction. */
  getDraft(entityType: string, entityId: string): Promise<StoredDraft | null>
  /** Ghi nháp (thêm mới khi `version === 1`, ngược lại cập nhật). */
  putDraft(entityType: string, entityId: string, data: unknown, version: number, actor: Actor): Promise<{ updatedAt: Date }>
  deleteDraft(entityType: string, entityId: string): Promise<void>
  latestRevision(entityType: string, entityId: string): Promise<StoredRevision | null>
  addRevision(
    entityType: string,
    entityId: string,
    data: unknown,
    changedFields: string[],
    actor: Actor,
  ): Promise<{ id: string; publishedAt: Date }>
  /** Ảnh chụp của một revision thuộc đúng mục này; không có → null. */
  getRevision(entityType: string, entityId: string, revisionId: string): Promise<{ data: unknown; publishedAt: Date } | null>
  audit(entry: AuditEntry): Promise<void>
}

/** Cửa vào DB. `Db` là kiểu transaction của ORM, truyền nguyên cho EntityDefinition. */
export interface PublishingStore<Db> {
  transaction<R>(fn: (tx: PublishingTx, db: Db) => Promise<R>): Promise<R>
}

/** Một nơi đang dùng mục (chặn Xoá — docs/admin-ui.md §6). */
export type Usage = { label: string; href?: string }

/**
 * Cấu hình một loại mục (Danh mục, Trường, Khoá học…). `T` là dữ liệu đã qua validate đầy đủ — cũng là
 * hình dạng đọc ra từ bảng typed, để so "trường nào đổi" được.
 */
export type EntityDefinition<T extends EntityData, Db> = {
  /** Giá trị `entity_type` trong drafts / revisions / audit_log. */
  type: string
  /** Validate nhẹ khi Lưu nháp: đúng kiểu, không quá dài; cho phép thiếu trường. */
  draftSchema: z.ZodType<EntityData>
  /** Validate đầy đủ khi Xuất bản — cùng schema mà form dùng để báo lỗi trước khi mở hộp xác nhận. */
  publishSchema: z.ZodType<T>
  /** Tên hiển thị của mục (nhật ký hoạt động). */
  label(data: EntityData): string
  /** Bản đang chạy trên site, cùng hình dạng `T`; null = chưa xuất bản. */
  readPublished(db: Db, id: string): Promise<T | null>
  /** Ghi bản đang chạy (thêm mới khi `before === null`). Lỗi ràng buộc DB → ném, xem `dbErrorToFields`. */
  writePublished(db: Db, id: string, data: T, before: T | null): Promise<void>
  /** Kiểm tra cần đọc bản đang chạy (vd không đổi đường dẫn sau khi đã xuất bản). */
  checkPublish?(data: T, before: T | null): FieldErrors | null
  /** Đổi lỗi ràng buộc DB (unique, check…) thành lỗi theo trường; null = lỗi không lường trước. */
  dbErrorToFields?(error: unknown): FieldErrors | null
  /** Những nơi đang dùng mục; khác rỗng thì không Xoá. */
  usages?(db: Db, id: string): Promise<Usage[]>
  /** Xoá bản đang chạy. */
  deletePublished?(db: Db, id: string): Promise<void>
}

export type Conflict = { reason: "conflict"; by: string | null; at: Date }

/** Phiên đăng nhập đã hết: chưa ghi gì, form giữ nội dung và mời đăng nhập lại (#248). */
export type SignedOut = { ok: false; reason: "signed-out" }

export type SaveDraftResult =
  | { ok: true; draft: { version: number; savedAt: Date } | null; token: VersionToken }
  | { ok: false; reason: "invalid"; errors: FieldErrors }
  | ({ ok: false } & Conflict)

export type PublishResult<T> =
  | { ok: true; data: T; changedFields: string[]; publishedAt: Date | null; token: VersionToken }
  | { ok: false; reason: "invalid"; errors: FieldErrors }
  | ({ ok: false } & Conflict)

/** Khôi phục: revision thành nháp (`data` = giá trị mới của form). */
export type RestoreResult =
  | { ok: true; data: EntityData; draft: { version: number; savedAt: Date } | null; token: VersionToken }
  | { ok: false; reason: "invalid"; errors: FieldErrors }
  | { ok: false; reason: "not-found" }
  | ({ ok: false } & Conflict)

export type DeleteResult =
  | { ok: true }
  | { ok: false; reason: "in-use"; usages: Usage[] }
  | ({ ok: false } & Conflict)
