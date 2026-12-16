// Luồng Lưu nháp / Xuất bản / Xoá (plan §7.2), không phụ thuộc ORM hay Next: lib/admin truyền vào
// PublishingStore (bảng drafts / revisions / audit_log) và EntityDefinition (bảng typed của loại mục).
// Gọi revalidateTag sau khi commit là việc của Server Action (lib/admin) — ở đây không biết gì về cache.
import { changedFields, sameData, validate } from "./data"
import type {
  Actor,
  Conflict,
  DeleteResult,
  EntityData,
  EntityDefinition,
  FieldErrors,
  PublishingStore,
  PublishingTx,
  PublishResult,
  SaveDraftResult,
  StoredDraft,
  StoredRevision,
  VersionToken,
} from "./types"

export type EditInput = { id: string; data: unknown; expected: VersionToken; actor: Actor }

/** Đọc nháp + revision mới nhất và so với mốc client gửi lên. Lệch → Conflict (ai, lúc nào). */
async function checkToken(
  tx: PublishingTx,
  type: string,
  id: string,
  expected: VersionToken,
): Promise<{ draft: StoredDraft | null; revision: StoredRevision | null; conflict: Conflict | null }> {
  const [draft, revision] = [await tx.getDraft(type, id), await tx.latestRevision(type, id)]
  const draftOk = (draft?.version ?? null) === expected.draftVersion
  const revisionOk = (revision?.id ?? null) === expected.revisionId
  if (draftOk && revisionOk) return { draft, revision, conflict: null }
  // Ai làm mốc đổi: bản mới hơn trong hai cái.
  const byDraft = draft && (!revision || draft.updatedAt >= revision.publishedAt)
  const conflict: Conflict = byDraft
    ? { reason: "conflict", by: draft.updatedByName, at: draft.updatedAt }
    : { reason: "conflict", by: revision?.publishedByName ?? null, at: revision?.publishedAt ?? new Date() }
  return { draft, revision, conflict }
}

/** Unique (entity_type, entity_id) của drafts bị vi phạm = hai người cùng tạo nháp đầu tiên. */
function isUniqueViolation(error: unknown): boolean {
  for (let e: unknown = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    if ((e as { code?: unknown }).code === "23505") return true
  }
  return false
}

/**
 * Lưu nháp: validate nhẹ, kiểm mốc phiên bản, ghi `drafts` (version + 1). Nháp trùng khớp bản trên site
 * → xoá nháp (mục trở về "Khớp với bản trên site").
 */
export async function saveDraft<T extends EntityData, Db>(
  store: PublishingStore<Db>,
  entity: EntityDefinition<T, Db>,
  input: EditInput,
): Promise<SaveDraftResult> {
  const light = validate(entity.draftSchema, input.data)
  if (!light.ok) return { ok: false, reason: "invalid", errors: light.errors }
  const data = light.data
  try {
    return await store.transaction(async (tx, db): Promise<SaveDraftResult> => {
      const { draft, revision, conflict } = await checkToken(tx, entity.type, input.id, input.expected)
      if (conflict) return { ok: false, ...conflict }
      const revisionId = revision?.id ?? null

      const published = await entity.readPublished(db, input.id)
      const full = entity.publishSchema.safeParse(data)
      if (published && full.success && sameData(full.data, published)) {
        if (draft) await tx.deleteDraft(entity.type, input.id)
        return { ok: true, draft: null, token: { draftVersion: null, revisionId } }
      }

      const version = (draft?.version ?? 0) + 1
      const { updatedAt } = await tx.putDraft(entity.type, input.id, data, version, input.actor)
      return { ok: true, draft: { version, savedAt: updatedAt }, token: { draftVersion: version, revisionId } }
    })
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, reason: "conflict", by: null, at: new Date() }
    throw error
  }
}

/**
 * Xuất bản, trong một transaction: kiểm mốc → zod đầy đủ → ghi bảng typed → revision → xoá nháp → nhật ký.
 * Bất kỳ bước nào lỗi → rollback, không ghi gì. Dữ liệu gửi lên là bản trên form (Xuất bản lưu luôn
 * phần chưa lưu, docs/admin-ui.md §5).
 */
export async function publish<T extends EntityData, Db>(
  store: PublishingStore<Db>,
  entity: EntityDefinition<T, Db>,
  input: EditInput,
): Promise<PublishResult<T>> {
  const full = validate(entity.publishSchema, input.data)
  if (!full.ok) return { ok: false, reason: "invalid", errors: full.errors }
  const data = full.data
  try {
    return await store.transaction(async (tx, db): Promise<PublishResult<T>> => {
      const { draft, revision, conflict } = await checkToken(tx, entity.type, input.id, input.expected)
      if (conflict) return { ok: false, ...conflict }

      const before = await entity.readPublished(db, input.id)
      const checked = entity.checkPublish?.(data, before)
      if (checked) return { ok: false, reason: "invalid", errors: checked }

      const changed = changedFields(before, data)
      if (before && changed.length === 0) {
        // Không có gì khác bản trên site: chỉ dọn nháp (nếu có), không thêm revision.
        if (draft) await tx.deleteDraft(entity.type, input.id)
        return { ok: true, data, changedFields: [], publishedAt: null, token: { draftVersion: null, revisionId: revision?.id ?? null } }
      }

      await entity.writePublished(db, input.id, data, before)
      const added = await tx.addRevision(entity.type, input.id, data, changed, input.actor)
      if (draft) await tx.deleteDraft(entity.type, input.id)
      await tx.audit({
        actor: input.actor,
        action: "publish",
        entityType: entity.type,
        entityId: input.id,
        entityLabel: entity.label(data),
        detail: { changedFields: changed, created: before === null },
      })
      return { ok: true, data, changedFields: changed, publishedAt: added.publishedAt, token: { draftVersion: null, revisionId: added.id } }
    })
  } catch (error) {
    const errors: FieldErrors | null = entity.dbErrorToFields?.(error) ?? null
    if (errors) return { ok: false, reason: "invalid", errors }
    throw error
  }
}

/**
 * Xoá mục: bản đang chạy (nếu có, và không nơi nào đang dùng) + nháp; ghi nhật ký. Mục chưa từng xuất bản
 * thì chỉ là xoá nháp. Revision cũ giữ lại (Nhật ký hoạt động vẫn đọc được).
 */
export async function remove<T extends EntityData, Db>(
  store: PublishingStore<Db>,
  entity: EntityDefinition<T, Db>,
  input: Omit<EditInput, "data">,
): Promise<DeleteResult> {
  return store.transaction(async (tx, db): Promise<DeleteResult> => {
    const { draft, conflict } = await checkToken(tx, entity.type, input.id, input.expected)
    if (conflict) return { ok: false, ...conflict }

    const published = await entity.readPublished(db, input.id)
    if (published) {
      const usages = (await entity.usages?.(db, input.id)) ?? []
      if (usages.length) return { ok: false, reason: "in-use", usages }
      if (!entity.deletePublished) throw new Error(`publishing: ${entity.type} không xoá được`)
      await entity.deletePublished(db, input.id)
    }
    if (draft) await tx.deleteDraft(entity.type, input.id)
    await tx.audit({
      actor: input.actor,
      action: "delete",
      entityType: entity.type,
      entityId: input.id,
      entityLabel: entity.label(((published ?? draft?.data) as EntityData | null) ?? {}),
      detail: { published: published !== null },
    })
    return { ok: true }
  })
}
