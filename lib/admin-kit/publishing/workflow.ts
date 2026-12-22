// Luồng Lưu nháp / Xuất bản / Xoá (plan §7.2), không phụ thuộc ORM hay Next: lib/admin truyền vào
// PublishingStore (bảng drafts / revisions / audit_log) và EntityDefinition (bảng typed của loại mục).
// Gọi revalidateTag sau khi commit là việc của Server Action (lib/admin) — ở đây không biết gì về cache.
import { changedFields, sameData, validate } from "./data"
import type {
  Actor,
  Conflict,
  Deleted,
  DeleteResult,
  EditBase,
  EntityData,
  EntityDefinition,
  FieldErrors,
  PublishingStore,
  PublishingTx,
  PublishResult,
  RestoreResult,
  SaveDraftResult,
  StoredDraft,
  StoredRevision,
} from "./types"

export type EditInput = EditBase & { id: string; data: unknown; actor: Actor }

type Current<T> = { draft: StoredDraft | null; revision: StoredRevision | null; published: T | null }

/**
 * Đọc mục (khoá tới hết transaction) và so với bản form đang sửa. Từ chối khi mục đã bị xoá, hoặc mốc lệch (người khác vừa
 * lưu → Conflict, nói ai, lúc nào) — trừ khi bản mới hơn chính là lần lưu trước của form này bị mất phản hồi.
 */
async function openItem<T extends EntityData, Db>(
  tx: PublishingTx,
  db: Db,
  entity: EntityDefinition<T, Db>,
  input: Omit<EditInput, "data">,
): Promise<Current<T> & { refused: Conflict | Deleted | null; revisionMoved: boolean }> {
  const { id, expected } = input
  // getDraft khoá mục: phải chạy trước hai lần đọc còn lại.
  const draft = await tx.getDraft(entity.type, id)
  const revision = await tx.latestRevision(entity.type, id)
  const published = await entity.readPublished(db, id)
  const current = { draft, revision, published }
  const draftOk = (draft?.version ?? null) === expected.draftVersion
  const revisionOk = (revision?.id ?? null) === expected.revisionId
  const accepted = { ...current, refused: null, revisionMoved: !revisionOk }

  // Xoá giữ lại revision, nên mốc có thể vẫn khớp: phải nhìn thẳng vào nháp và bản trên site.
  const existed = input.exists ?? (expected.draftVersion !== null || expected.revisionId !== null)
  if (existed && !draft && !published) return { ...accepted, refused: { reason: "deleted" } }

  if ((draftOk && revisionOk) || isOwnLostWrite(entity, current, input)) return accepted
  // Ai làm mốc đổi: bản mới hơn trong hai cái.
  const byDraft = draft && (!revision || draft.updatedAt >= revision.publishedAt)
  const refused: Conflict = byDraft
    ? { reason: "conflict", by: draft.updatedByName, at: draft.updatedAt }
    : { reason: "conflict", by: revision?.publishedByName ?? null, at: revision?.publishedAt ?? new Date() }
  return { ...accepted, refused }
}

/**
 * Mốc lệch chỉ vì những lần ghi trước của chính form này (server đã ghi, phản hồi bị mất — #250)? Mọi thứ khác với mốc
 * phải do đúng người này ghi VÀ có đúng nội dung form đã gửi; nội dung khác (người khác, hay chính họ ở tab khác) vẫn là
 * xung đột. Nhờ vậy ghi tiếp không bao giờ mất thứ gì mà form này chưa từng có.
 */
function isOwnLostWrite<T extends EntityData, Db>(
  entity: EntityDefinition<T, Db>,
  { draft, revision, published }: Current<T>,
  { expected, unconfirmed = [], actor }: Omit<EditInput, "data">,
): boolean {
  if (!unconfirmed.length) return false
  // So sau khi chuẩn hoá bằng đúng schema đã dùng lúc ghi.
  const sentTo = (schema: Parameters<typeof validate>[0], stored: unknown) =>
    unconfirmed.some((data) => {
      const parsed = validate(schema, data)
      return parsed.ok && sameData(parsed.data, stored)
    })

  const revisionChanged = (revision?.id ?? null) !== expected.revisionId
  if (revisionChanged && !(revision?.publishedById === actor.id && sentTo(entity.publishSchema, revision.data))) return false
  if (draft) return draft.updatedById === actor.id && sentTo(entity.draftSchema, draft.data)
  // Nháp không còn: Xuất bản đã xoá nó, hoặc lưu một bản trùng khớp bản trên site.
  return expected.draftVersion === null || revisionChanged || sentTo(entity.publishSchema, published)
}

/** Unique (entity_type, entity_id) của drafts bị vi phạm = hai người cùng tạo nháp đầu tiên. */
function isUniqueViolation(error: unknown): boolean {
  for (let e: unknown = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    if ((e as { code?: unknown }).code === "23505") return true
  }
  return false
}

/**
 * Ghi nháp (version + 1), trong transaction đã kiểm mốc. Nháp trùng khớp bản trên site → xoá nháp.
 */
async function storeDraft<T extends EntityData, Db>(
  tx: PublishingTx,
  entity: EntityDefinition<T, Db>,
  input: { id: string; actor: Actor },
  data: EntityData,
  current: Current<T> & { revisionMoved: boolean },
): Promise<Extract<SaveDraftResult, { ok: true }>> {
  const { draft, published } = current
  const revisionId = current.revision?.id ?? null
  // Lần Xuất bản mất phản hồi đã lên site: cho form biết bản trên site bây giờ.
  const live = current.revisionMoved && published ? { published } : {}
  const full = entity.publishSchema.safeParse(data)
  if (published && full.success && sameData(full.data, published)) {
    if (draft) await tx.deleteDraft(entity.type, input.id)
    return { ok: true, draft: null, token: { draftVersion: null, revisionId }, ...live }
  }
  const version = (draft?.version ?? 0) + 1
  const { updatedAt } = await tx.putDraft(entity.type, input.id, data, version, input.actor)
  return { ok: true, draft: { version, savedAt: updatedAt }, token: { draftVersion: version, revisionId }, ...live }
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
      const current = await openItem(tx, db, entity, input)
      if (current.refused) return { ok: false, ...current.refused }
      return storeDraft(tx, entity, input, data, current)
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
      const { draft, revision, published: before, refused } = await openItem(tx, db, entity, input)
      if (refused) return { ok: false, ...refused }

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
 * Khôi phục một revision (plan §7.2): ảnh chụp đó thành **nháp** — không ghi đè bản trên site, phải Xuất bản
 * mới lên. Kiểm mốc như Lưu nháp (người khác vừa lưu → Conflict). Ảnh chụp cũ thiếu trường mới thêm sau này
 * thì lấy trường đó từ bản đang chạy. Ghi nhật ký `restore`.
 */
export async function restore<T extends EntityData, Db>(
  store: PublishingStore<Db>,
  entity: EntityDefinition<T, Db>,
  input: Omit<EditInput, "data"> & { revisionId: string },
): Promise<RestoreResult> {
  try {
    return await store.transaction(async (tx, db): Promise<RestoreResult> => {
      const current = await openItem(tx, db, entity, input)
      if (current.refused) return { ok: false, ...current.refused }
      const snapshot = await tx.getRevision(entity.type, input.id, input.revisionId)
      if (!snapshot) return { ok: false, reason: "not-found" }

      const light = validate(entity.draftSchema, { ...(current.published ?? {}), ...(snapshot.data as EntityData) })
      if (!light.ok) return { ok: false, reason: "invalid", errors: light.errors }

      const saved = await storeDraft(tx, entity, input, light.data, current)
      await tx.audit({
        actor: input.actor,
        action: "restore",
        entityType: entity.type,
        entityId: input.id,
        entityLabel: entity.label(light.data),
        detail: { revisionId: input.revisionId, publishedAt: snapshot.publishedAt.toISOString() },
      })
      return { ...saved, data: light.data }
    })
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, reason: "conflict", by: null, at: new Date() }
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
    const { draft, published, refused } = await openItem(tx, db, entity, input)
    if (refused) return { ok: false, ...refused }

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
