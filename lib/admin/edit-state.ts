import { and, desc, eq, inArray } from "drizzle-orm"

import { contentStatus, type ContentStatus } from "@/lib/admin-kit/publishing/status"
import type { EntityData, EntityDefinition, RevisionSummary, VersionToken } from "@/lib/admin-kit/publishing/types"
import { drafts, revisions, users } from "@/lib/db/schema"

import { isNewItemUrl, type NewItemSearch } from "./paths"
import type { DbOrTx } from "./publishing-store"

// Đọc trạng thái Nháp / Xuất bản cho trang sửa và màn danh sách. Không "server-only": pnpm test:db dùng.

/** Ai sửa lần cuối, lúc nào (cột "Sửa lần cuối", dòng trạng thái). */
export type LastEdit = { by: string | null; at: Date }

/** Mọi thứ trang sửa cần để dựng form (props của form client). */
export type EditState<T extends EntityData> = {
  id: string
  published: T | null
  draft: { data: EntityData; savedAt: Date; savedBy: string | null } | null
  token: VersionToken
  lastPublished: LastEdit | null
  /** Tab Lịch sử (#163): các lần Xuất bản, mới nhất trước, tối đa `HISTORY_LIMIT`. */
  history: RevisionSummary[]
}

/** Tab Lịch sử hiện ngần này lần Xuất bản gần nhất. */
export const HISTORY_LIMIT = 50

export async function loadEditState<T extends EntityData>(
  db: DbOrTx,
  entity: EntityDefinition<T, DbOrTx>,
  id: string,
): Promise<EditState<T>> {
  const [published, [draft], history] = await Promise.all([
    entity.readPublished(db, id),
    db
      .select({ data: drafts.data, version: drafts.version, savedAt: drafts.updatedAt, savedBy: users.name })
      .from(drafts)
      .leftJoin(users, eq(users.id, drafts.updatedBy))
      .where(and(eq(drafts.entityType, entity.type), eq(drafts.entityId, id))),
    loadHistory(db, entity.type, id),
  ])
  const revision = history[0]
  return {
    id,
    published,
    draft: draft ? { data: draft.data as EntityData, savedAt: draft.savedAt, savedBy: draft.savedBy } : null,
    token: { draftVersion: draft?.version ?? null, revisionId: revision?.id ?? null },
    lastPublished: revision ? { by: revision.publishedBy, at: revision.publishedAt } : null,
    history,
  }
}

/** Các lần Xuất bản của một mục (tab Lịch sử): người · lúc · trường đổi, mới nhất trước. */
export async function loadHistory(db: DbOrTx, entityType: string, id: string): Promise<RevisionSummary[]> {
  return db
    .select({ id: revisions.id, publishedAt: revisions.publishedAt, publishedBy: users.name, changedFields: revisions.changedFields })
    .from(revisions)
    .leftJoin(users, eq(users.id, revisions.publishedBy))
    .where(and(eq(revisions.entityType, entityType), eq(revisions.entityId, id)))
    .orderBy(desc(revisions.publishedAt), desc(revisions.id))
    .limit(HISTORY_LIMIT)
}

/** Một dòng của màn danh sách. `data` là nháp nếu có (tên đang soạn), không thì bản trên site. */
export type ListRow<T extends EntityData, Extra> = {
  id: string
  data: Partial<T>
  status: ContentStatus
  lastEdit: LastEdit | null
  extra: Extra | null
}

/**
 * Gộp bản trên site + nháp + lần Xuất bản gần nhất của một loại mục. Sắp xếp: sửa gần nhất lên trước, mục
 * chưa sửa lần nào giữ thứ tự của site (docs/admin-ui.md §3).
 */
export async function listRows<T extends EntityData, Extra>(
  db: DbOrTx,
  entityType: string,
  published: { id: string; data: T; extra: Extra }[],
): Promise<ListRow<T, Extra>[]> {
  const [draftRows, revisionRows] = await Promise.all([
    db
      .select({ entityId: drafts.entityId, data: drafts.data, at: drafts.updatedAt, by: users.name })
      .from(drafts)
      .leftJoin(users, eq(users.id, drafts.updatedBy))
      .where(eq(drafts.entityType, entityType)),
    published.length
      ? db
          .selectDistinctOn([revisions.entityId], { entityId: revisions.entityId, at: revisions.publishedAt, by: users.name })
          .from(revisions)
          .leftJoin(users, eq(users.id, revisions.publishedBy))
          .where(and(eq(revisions.entityType, entityType), inArray(revisions.entityId, published.map((p) => p.id))))
          .orderBy(revisions.entityId, desc(revisions.publishedAt))
      : Promise.resolve([]),
  ])
  const draftById = new Map(draftRows.map((row) => [row.entityId, row]))
  const revisionById = new Map(revisionRows.map((row) => [row.entityId, row]))
  const latest = (...edits: (LastEdit | null | undefined)[]) =>
    edits.reduce<LastEdit | null>((best, edit) => (edit && (!best || edit.at > best.at) ? edit : best), null)

  const rows: ListRow<T, Extra>[] = published.map((item) => {
    const draft = draftById.get(item.id)
    const revision = revisionById.get(item.id)
    return {
      id: item.id,
      data: draft ? { ...item.data, ...(draft.data as Partial<T>) } : item.data,
      status: contentStatus({ published: true, hasDraft: Boolean(draft) }),
      lastEdit: latest(draft && { by: draft.by, at: draft.at }, revision && { by: revision.by, at: revision.at }),
      extra: item.extra,
    }
  })
  const publishedIds = new Set(published.map((item) => item.id))
  for (const draft of draftRows) {
    if (publishedIds.has(draft.entityId)) continue
    rows.push({
      id: draft.entityId,
      data: draft.data as Partial<T>,
      status: contentStatus({ published: false, hasDraft: true }),
      lastEdit: { by: draft.by, at: draft.at },
      extra: null,
    })
  }
  const order = new Map(rows.map((row, index) => [row.id, index]))
  return rows.sort(
    (a, b) => (b.lastEdit?.at.getTime() ?? 0) - (a.lastEdit?.at.getTime() ?? 0) || order.get(a.id)! - order.get(b.id)!,
  )
}

/**
 * Trang sửa đang mở cho mục mới chưa lưu lần nào (`newItemPath`). Đã có nháp, bản trên site hay Lịch sử (mục từng xuất
 * bản rồi bị xoá) thì không còn là mục mới, dù URL còn `?moi=1`.
 */
export function isNewItem(state: Pick<EditState<EntityData>, "published" | "draft" | "token">, search: NewItemSearch): boolean {
  return isNewItemUrl(search) && !state.published && !state.draft && state.token.revisionId === null
}
