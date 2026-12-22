import { and, desc, eq, sql } from "drizzle-orm"

import type { PublishingStore, PublishingTx } from "@/lib/admin-kit/publishing/types"
import type { Db } from "@/lib/db/client"
import { auditLog, drafts, revisions, users } from "@/lib/db/schema"

// PublishingStore của VTN: bảng drafts / revisions / audit_log (lib/db/schema.ts, migration 0005) cho cơ chế
// Nháp / Xuất bản chung ở lib/admin-kit/publishing. Không "server-only" để `pnpm test:db` import được.

/** Transaction Drizzle — EntityDefinition của VTN đọc/ghi bảng typed qua kiểu này. */
export type DbTx = Parameters<Parameters<Db["transaction"]>[0]>[0]

/** Đọc ngoài hoặc trong transaction (màn danh sách, trang sửa). */
export type DbOrTx = Db | DbTx

function publishingTx(tx: DbTx): PublishingTx {
  const entity = (table: typeof drafts | typeof revisions, type: string, id: string) =>
    and(eq(table.entityType, type), eq(table.entityId, id))
  return {
    async getDraft(type, id) {
      // Khoá theo mục tới hết transaction: hai lần Lưu / Xuất bản cùng một mục chạy lần lượt, kể cả khi
      // chưa có dòng nháp nào để FOR UPDATE.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`${type}:${id}`}, 0))`)
      const [row] = await tx
        .select({ data: drafts.data, version: drafts.version, updatedAt: drafts.updatedAt, updatedById: drafts.updatedBy, updatedByName: users.name })
        .from(drafts)
        .leftJoin(users, eq(users.id, drafts.updatedBy))
        .where(entity(drafts, type, id))
        .for("update", { of: drafts })
      return row ?? null
    },
    async putDraft(type, id, data, version, actor) {
      const values = { data, version, updatedBy: actor.id, updatedAt: new Date() }
      const [row] =
        version === 1
          ? await tx.insert(drafts).values({ entityType: type, entityId: id, ...values }).returning({ updatedAt: drafts.updatedAt })
          : await tx.update(drafts).set(values).where(entity(drafts, type, id)).returning({ updatedAt: drafts.updatedAt })
      return row
    },
    async deleteDraft(type, id) {
      await tx.delete(drafts).where(entity(drafts, type, id))
    },
    async latestRevision(type, id) {
      const [row] = await tx
        .select({
          id: revisions.id,
          data: revisions.data,
          publishedAt: revisions.publishedAt,
          publishedById: revisions.publishedBy,
          publishedByName: users.name,
        })
        .from(revisions)
        .leftJoin(users, eq(users.id, revisions.publishedBy))
        .where(entity(revisions, type, id))
        .orderBy(desc(revisions.publishedAt), desc(revisions.id))
        .limit(1)
      return row ?? null
    },
    async addRevision(type, id, data, changedFields, actor) {
      const [row] = await tx
        .insert(revisions)
        .values({ entityType: type, entityId: id, data, changedFields, publishedBy: actor.id })
        .returning({ id: revisions.id, publishedAt: revisions.publishedAt })
      return row
    },
    async getRevision(type, id, revisionId) {
      const [row] = await tx
        .select({ data: revisions.data, publishedAt: revisions.publishedAt })
        .from(revisions)
        .where(and(entity(revisions, type, id), eq(revisions.id, revisionId)))
      return row ?? null
    },
    async audit(entry) {
      await tx.insert(auditLog).values({
        actorId: entry.actor.id,
        actorName: entry.actor.name,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        entityLabel: entry.entityLabel,
        detail: entry.detail ?? null,
      })
    },
  }
}

export function createPublishingStore(db: Db): PublishingStore<DbOrTx> {
  return { transaction: (fn) => db.transaction((tx) => fn(publishingTx(tx), tx)) }
}
