import { and, asc, desc, eq, isNotNull, type SQL, sql } from "drizzle-orm"

import { auditLog } from "@/lib/db/schema"

import { activityActionLabel, activityDetail, activityHref, activityType } from "./activity-types"
import type { DbOrTx } from "./publishing-store"

// Nhật ký hoạt động (#172): đọc `audit_log` — ai làm gì, lúc nào — lọc theo người và loại nội dung, phân trang
// ở server. Chỉ Quản trị viên (`audit.view`); trang kiểm quyền trước khi gọi. Không "server-only": pnpm test:db.

export const ACTIVITY_PAGE_SIZE = 50

/** Tên tham số trên URL (`?nguoi=<id người dùng>&loai=<entity_type>&trang=`). */
export const ACTIVITY_PARAMS = { actor: "nguoi", type: "loai", page: "trang" } as const

export type ActivityFilters = { actorId: string | null; entityType: string | null }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const TYPE = /^[a-z][a-z0-9-]{0,40}$/

type Params = Record<string, string | string[] | undefined>

const read = (params: Params, key: string) => {
  const value = params[key]
  return ((Array.isArray(value) ? value[0] : value) ?? "").trim()
}

/** Đọc bộ lọc + trang từ query string; giá trị lạ bị bỏ qua. */
export function parseActivityParams(params: Params): { filters: ActivityFilters; page: number } {
  const actor = read(params, ACTIVITY_PARAMS.actor)
  const type = read(params, ACTIVITY_PARAMS.type)
  const page = Number.parseInt(read(params, ACTIVITY_PARAMS.page), 10)
  return {
    filters: { actorId: UUID.test(actor) ? actor.toLowerCase() : null, entityType: TYPE.test(type) ? type : null },
    page: Number.isFinite(page) && page > 0 ? page : 1,
  }
}

/** Link tới Nhật ký với bộ lọc + trang (bỏ ô trống). */
export function activityListHref(basePath: string, filters: ActivityFilters, page = 1): string {
  const params = new URLSearchParams()
  if (filters.actorId) params.set(ACTIVITY_PARAMS.actor, filters.actorId)
  if (filters.entityType) params.set(ACTIVITY_PARAMS.type, filters.entityType)
  if (page > 1) params.set(ACTIVITY_PARAMS.page, String(page))
  const qs = params.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export type ActivityRow = {
  id: string
  at: Date
  /** Tên lúc làm (`actor_name`) — vẫn đọc được khi người dùng đã bị xoá. */
  actorName: string
  action: string
  actionLabel: string
  typeLabel: string
  entityLabel: string
  /** Trang của mục (null: loại không có trang, hoặc mục đã xoá). */
  href: string | null
  detail: string
}

export type ActivityPage = { rows: ActivityRow[]; total: number; page: number; pageCount: number }

function conditions(filters: ActivityFilters): SQL | undefined {
  const where: SQL[] = []
  if (filters.actorId) where.push(eq(auditLog.actorId, filters.actorId))
  if (filters.entityType) where.push(eq(auditLog.entityType, filters.entityType))
  return where.length ? and(...where) : undefined
}

export async function listActivity(db: DbOrTx, filters: ActivityFilters, page = 1, pageSize = ACTIVITY_PAGE_SIZE): Promise<ActivityPage> {
  const where = conditions(filters)
  const [{ total }] = await db.select({ total: sql<number>`count(*)::int` }).from(auditLog).where(where)
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(page, pageCount)
  const rows = await db
    .select()
    .from(auditLog)
    .where(where)
    .orderBy(desc(auditLog.at), desc(auditLog.id))
    .limit(pageSize)
    .offset((current - 1) * pageSize)
  return {
    rows: rows.map((row) => ({
      id: row.id,
      at: row.at,
      actorName: row.actorName,
      action: row.action,
      actionLabel: activityActionLabel(row.action, row.detail),
      typeLabel: activityType(row.entityType).label,
      entityLabel: row.entityLabel,
      href: activityHref(row.entityType, row.entityId, row.action),
      detail: activityDetail(row.entityType, row.action, row.detail),
    })),
    total,
    page: current,
    pageCount,
  }
}

export type ActivityFilterOptions = {
  /** Người từng có dòng nhật ký (tên mới nhất họ dùng), theo tên. Người đã bị xoá không lọc được. */
  actors: { id: string; name: string }[]
  /** Loại nội dung có trong nhật ký, theo nhãn. */
  types: { value: string; label: string }[]
}

export async function activityFilterOptions(db: DbOrTx): Promise<ActivityFilterOptions> {
  const [actors, types] = await Promise.all([
    db
      .selectDistinctOn([auditLog.actorId], { id: auditLog.actorId, name: auditLog.actorName })
      .from(auditLog)
      .where(isNotNull(auditLog.actorId))
      .orderBy(asc(auditLog.actorId), desc(auditLog.at)),
    db.selectDistinct({ value: auditLog.entityType }).from(auditLog),
  ])
  const byLabel = (a: { label: string }, b: { label: string }) => a.label.localeCompare(b.label, "vi")
  return {
    actors: actors
      .flatMap((a) => (a.id ? [{ id: a.id, name: a.name }] : []))
      .sort((a, b) => a.name.localeCompare(b.name, "vi")),
    types: types.map(({ value }) => ({ value, label: activityType(value).label })).sort(byLabel),
  }
}
