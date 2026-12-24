import { and, asc, desc, eq, ne, type SQL, sql } from "drizzle-orm"

import type { Db } from "@/lib/db/client"
import { auditLog, leads, outbox } from "@/lib/db/schema"
import { LEAD_SHEET_TOPIC } from "@/lib/lead-sheet"
import { DEFAULT_LEAD_STATUS, isLeadStatus, LEAD_STATUS_VALUES, type LeadStatus, leadStatusLabel } from "@/lib/lead-status"

import type { LeadCsvRow } from "./lead-csv"
import { LEAD_PAGE_SIZE, type LeadFilters, phoneQuery } from "./lead-filters"

// Màn Lead (#171): đọc danh sách / chi tiết, đổi trạng thái, ghi chú, gửi lại sang Sheet, dữ liệu Xuất CSV.
// Server Action kiểm quyền `leads.manage` trước khi gọi tới (lib/admin/lead-actions.ts). Không "server-only"
// để `pnpm test:db` chạy thẳng trên Postgres. Các hàm đọc ở đây dùng lại được cho Tổng quan (#172) và email
// báo Lead mới (#170): `countLeadsByStatus`, `listLeads`, `getLead`.
//
// Dữ liệu cá nhân: không log nội dung Lead ở đây (không console.*), lỗi trả về chỉ là mã lý do.

export const LEAD_ENTITY = "lead"

/** Hai lần gửi cùng SĐT cách nhau ít hơn chừng này → lần sau có cảnh báo gửi lại (D19). */
export const LEAD_DUPLICATE_WINDOW_HOURS = 24

export const LEAD_NOTE_MAX = 2000

/** Bản chép sang Google Sheet (outbox `lead.sheet`): đã chép / đang chờ (kể cả đang thử lại) / lỗi / không có việc. */
export type LeadSheetSync =
  | { state: "done"; at: Date | null }
  | { state: "pending"; attempts: number; lastError: string | null }
  | { state: "failed"; attempts: number; lastError: string | null }
  | { state: "none" }

export type LeadListRow = {
  id: string
  name: string
  phone: string
  course: string | null
  source: string
  status: LeadStatus
  receivedAt: Date
  /** Số Lead cùng SĐT (kể cả Lead này), trên toàn bảng — không theo bộ lọc. */
  phoneCount: number
  /** Có Lead cùng SĐT gửi trước đó trong vòng 24 giờ (D19). */
  recentDuplicate: boolean
  sync: LeadSheetSync
}

export type LeadListResult = {
  rows: LeadListRow[]
  /** Số Lead khớp bộ lọc (không tính tab trạng thái): `all` + từng trạng thái — cho hàng tab. */
  counts: Record<LeadStatus | "all", number>
  /** Số Lead khớp bộ lọc + tab đang mở (để phân trang). */
  total: number
  page: number
  pageCount: number
}

// ── Điều kiện lọc ────────────────────────────────────────────────────────

const ACCENTED = "àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ"
const FOLD_FROM = ACCENTED + ACCENTED.toUpperCase()
const FOLD_TO = [...FOLD_FROM].map((c) => c.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D")).join("")

/** Bỏ dấu tiếng Việt + chữ thường, ở cả JS (ô tìm) lẫn SQL (cột họ tên), không cần extension `unaccent`. */
export function foldVietnamese(text: string): string {
  return [...text.toLowerCase()].map((c) => FOLD_TO[FOLD_FROM.indexOf(c)]?.toLowerCase() ?? c).join("")
}

const foldSql = (column: SQL | typeof leads.name) => sql`lower(translate(${column}, ${FOLD_FROM}, ${FOLD_TO}))`

const escapeLike = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`)

const VN_TZ = "Asia/Ho_Chi_Minh"

/** Điều kiện SQL của bộ lọc, trừ tab trạng thái (để đếm số trên từng tab). */
function filterConditions(filters: LeadFilters): SQL[] {
  const where: SQL[] = []
  if (filters.course) where.push(eq(leads.course, filters.course))
  if (filters.source) where.push(eq(leads.source, filters.source))
  if (filters.from) where.push(sql`${leads.receivedAt} >= (${filters.from}::date)::timestamp at time zone ${VN_TZ}`)
  if (filters.to) where.push(sql`${leads.receivedAt} < ((${filters.to}::date + 1)::timestamp at time zone ${VN_TZ})`)
  const q = filters.q.trim()
  if (q) {
    const phone = phoneQuery(q)
    where.push(
      phone
        ? sql`${leads.phone} like ${`%${escapeLike(phone)}%`}`
        : sql`${foldSql(leads.name)} like ${`%${escapeLike(foldVietnamese(q))}%`}`,
    )
  }
  return where
}

// Cột của dòng ngoài viết đủ "leads"."…": Drizzle bỏ tên bảng khi câu chỉ có một bảng, và trong subquery cột
// trần sẽ trỏ nhầm vào l2.
const phoneCountSql = sql<number>`(select count(*)::int from ${leads} l2 where l2.phone = "leads"."phone")`
const recentDuplicateSql = sql<boolean>`exists (
  select 1 from ${leads} l2
  where l2.phone = "leads"."phone" and l2.id <> "leads"."id"
    and l2.received_at <= "leads"."received_at"
    and l2.received_at > "leads"."received_at" - make_interval(hours => ${LEAD_DUPLICATE_WINDOW_HOURS})
)`

/** Việc outbox chép Lead này sang Sheet (dedupe_key duy nhất — lib/db/leads.ts → insertLead). */
const sheetJoin = sql`${outbox.dedupeKey} = ${`${LEAD_SHEET_TOPIC}:`} || ${leads.id}::text`

type SyncColumns = { syncStatus: string | null; syncAttempts: number | null; syncError: string | null; syncDoneAt: Date | null }

const syncColumns = {
  syncStatus: outbox.status,
  syncAttempts: outbox.attempts,
  syncError: outbox.lastError,
  syncDoneAt: outbox.doneAt,
}

function toSync(row: SyncColumns): LeadSheetSync {
  if (row.syncStatus === "done") return { state: "done", at: row.syncDoneAt }
  if (row.syncStatus === "dead") return { state: "failed", attempts: row.syncAttempts ?? 0, lastError: row.syncError }
  if (row.syncStatus === "pending") return { state: "pending", attempts: row.syncAttempts ?? 0, lastError: row.syncError }
  return { state: "none" }
}

// ── Đọc ──────────────────────────────────────────────────────────────────

/** Số Lead theo trạng thái (và tổng), theo bộ lọc nếu có. Tổng quan (#172) gọi không bộ lọc. */
export async function countLeadsByStatus(db: Db, filters?: LeadFilters): Promise<Record<LeadStatus | "all", number>> {
  const where = filters ? filterConditions(filters) : []
  const rows = await db
    .select({ status: leads.status, count: sql<number>`count(*)::int` })
    .from(leads)
    .where(where.length ? and(...where) : undefined)
    .groupBy(leads.status)
  const counts = Object.fromEntries([["all", 0], ...LEAD_STATUS_VALUES.map((s) => [s, 0])]) as Record<LeadStatus | "all", number>
  for (const row of rows) {
    if (isLeadStatus(row.status)) counts[row.status] = row.count
    counts.all += row.count
  }
  return counts
}

/** Danh sách Lead, mới nhất trước, `LEAD_PAGE_SIZE` dòng một trang (phân trang ở server). */
export async function listLeads(db: Db, filters: LeadFilters, page = 1, pageSize = LEAD_PAGE_SIZE): Promise<LeadListResult> {
  const base = filterConditions(filters)
  const where = filters.status ? [...base, eq(leads.status, filters.status)] : base
  const counts = await countLeadsByStatus(db, filters)
  const total = filters.status ? counts[filters.status] : counts.all
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(Math.max(1, page), pageCount)
  const rows = await db
    .select({
      id: leads.id,
      name: leads.name,
      phone: leads.phone,
      course: leads.course,
      source: leads.source,
      status: leads.status,
      receivedAt: leads.receivedAt,
      phoneCount: phoneCountSql,
      recentDuplicate: recentDuplicateSql,
      ...syncColumns,
    })
    .from(leads)
    .leftJoin(outbox, sheetJoin)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(leads.receivedAt), desc(leads.id))
    .limit(pageSize)
    .offset((current - 1) * pageSize)
  return {
    rows: rows.map((row) => ({
      id: row.id,
      name: row.name,
      phone: row.phone,
      course: row.course,
      source: row.source,
      status: row.status as LeadStatus,
      receivedAt: row.receivedAt,
      phoneCount: row.phoneCount,
      recentDuplicate: row.recentDuplicate,
      sync: toSync(row),
    })),
    counts,
    total,
    page: current,
    pageCount,
  }
}

/** Các giá trị đang có cho ô lọc Khoá học / Nguồn (lấy từ chính bảng `leads`, vì đó là chữ khách đã gửi). */
export async function leadFilterOptions(db: Db): Promise<{ courses: string[]; sources: string[] }> {
  const [courses, sources] = await Promise.all([
    db.selectDistinct({ value: leads.course }).from(leads).where(sql`${leads.course} is not null`).orderBy(asc(leads.course)),
    db.selectDistinct({ value: leads.source }).from(leads).orderBy(asc(leads.source)),
  ])
  return {
    courses: courses.map((r) => r.value).filter((v): v is string => Boolean(v)),
    sources: sources.map((r) => r.value),
  }
}

export type LeadHistoryEntry = { id: string; at: Date; actorName: string; action: string; summary: string }

export type LeadDetail = {
  id: string
  name: string
  phone: string
  birthday: string | null
  gender: string | null
  email: string | null
  course: string | null
  source: string
  status: LeadStatus
  note: string
  policyVersion: string
  consentShownAt: Date
  receivedAt: Date
  recentDuplicate: boolean
  sync: LeadSheetSync
  /** Các Lead khác cùng SĐT, mới nhất trước (D19: nhóm lại để không gọi trùng). */
  samePhone: { id: string; name: string; source: string; status: LeadStatus; receivedAt: Date }[]
  /** Lịch sử xử lý (audit_log), mới nhất trước. */
  history: LeadHistoryEntry[]
}

/** Câu tóm tắt một dòng lịch sử, từ `audit_log.action` + `detail`. */
export function leadHistorySummary(action: string, detail: unknown): string {
  const d = (detail ?? {}) as Record<string, unknown>
  switch (action) {
    case "status-change":
      return `Đổi trạng thái: ${leadStatusLabel(String(d.from))} → ${leadStatusLabel(String(d.to))}`
    case "note":
      return typeof d.note === "string" && d.note ? `Sửa ghi chú: “${d.note}”` : "Xoá ghi chú"
    case "sheet-retry":
      return "Gửi lại sang Google Sheet"
    default:
      return action
  }
}

export async function getLead(db: Db, id: string): Promise<LeadDetail | null> {
  if (!isUuid(id)) return null
  const [row] = await db
    .select({ lead: leads, recentDuplicate: recentDuplicateSql, ...syncColumns })
    .from(leads)
    .leftJoin(outbox, sheetJoin)
    .where(eq(leads.id, id))
  if (!row) return null
  const [samePhone, history] = await Promise.all([
    db
      .select({ id: leads.id, name: leads.name, source: leads.source, status: leads.status, receivedAt: leads.receivedAt })
      .from(leads)
      .where(and(eq(leads.phone, row.lead.phone), ne(leads.id, id)))
      .orderBy(desc(leads.receivedAt))
      .limit(50),
    db
      .select({ id: auditLog.id, at: auditLog.at, actorName: auditLog.actorName, action: auditLog.action, detail: auditLog.detail })
      .from(auditLog)
      .where(and(eq(auditLog.entityType, LEAD_ENTITY), eq(auditLog.entityId, id)))
      .orderBy(desc(auditLog.at))
      .limit(100),
  ])
  const { lead } = row
  return {
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    birthday: lead.birthday,
    gender: lead.gender,
    email: lead.email,
    course: lead.course,
    source: lead.source,
    status: lead.status as LeadStatus,
    note: lead.note,
    policyVersion: lead.policyVersion,
    consentShownAt: lead.consentShownAt,
    receivedAt: lead.receivedAt,
    recentDuplicate: row.recentDuplicate,
    sync: toSync(row),
    samePhone: samePhone.map((r) => ({ ...r, status: r.status as LeadStatus })),
    history: history.map((h) => ({ id: h.id, at: h.at, actorName: h.actorName, action: h.action, summary: leadHistorySummary(h.action, h.detail) })),
  }
}

/** Lead nên gọi tiếp sau Lead `currentId`: đang ở trạng thái Mới, chờ lâu nhất. Hết Lead chờ → `null`. */
export async function nextWaitingLead(db: Db, currentId: string): Promise<{ id: string; name: string } | null> {
  const [row] = await db
    .select({ id: leads.id, name: leads.name })
    .from(leads)
    .where(and(eq(leads.status, DEFAULT_LEAD_STATUS), ne(leads.id, currentId)))
    .orderBy(asc(leads.receivedAt), asc(leads.id))
    .limit(1)
  return row ?? null
}

/** Tối đa chừng này dòng một file CSV (bảo vệ bộ nhớ); lọc hẹp hơn nếu chạm ngưỡng. */
export const LEAD_EXPORT_MAX = 20_000

/** `audit_log.action` của một lần Xuất CSV (#199). */
export const LEAD_EXPORT_ACTION = "export"

/** Bộ lọc của một lần Xuất CSV trong `audit_log.detail` — không định danh: chuỗi tìm (họ tên / SĐT) chỉ còn `search: true`. */
export type LeadExportDetail = {
  count: number
  filters: { status?: LeadStatus; course?: string; source?: string; from?: string; to?: string; search?: true }
}

export function leadExportDetail(filters: LeadFilters, count: number): LeadExportDetail {
  const f: LeadExportDetail["filters"] = {}
  if (filters.status) f.status = filters.status
  if (filters.course) f.course = filters.course
  if (filters.source) f.source = filters.source
  if (filters.from) f.from = filters.from
  if (filters.to) f.to = filters.to
  if (filters.q) f.search = true
  return { count, filters: f }
}

/**
 * Mọi Lead khớp bộ lọc (kể cả tab trạng thái), mới nhất trước — cho Xuất CSV; ghi lần xuất vào Nhật ký hoạt động.
 * Route chỉ gọi sau khi kiểm quyền `leads.manage`.
 */
export async function exportLeads(db: Db, actor: Actor, filters: LeadFilters): Promise<LeadCsvRow[]> {
  const base = filterConditions(filters)
  const where = filters.status ? [...base, eq(leads.status, filters.status)] : base
  const rows = await db
    .select({
      receivedAt: leads.receivedAt,
      name: leads.name,
      phone: leads.phone,
      birthday: leads.birthday,
      gender: leads.gender,
      email: leads.email,
      course: leads.course,
      source: leads.source,
      status: leads.status,
      note: leads.note,
      phoneCount: phoneCountSql,
      recentDuplicate: recentDuplicateSql,
      policyVersion: leads.policyVersion,
      consentShownAt: leads.consentShownAt,
    })
    .from(leads)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(leads.receivedAt), desc(leads.id))
    .limit(LEAD_EXPORT_MAX)
  // Ghi Nhật ký hoạt động (#199) sau khi đọc xong: người xuất, bộ lọc (không có chuỗi tìm), số Lead. Không thuộc Lead
  // nào (`entity_id` NULL) — quy tắc xoá Lead (O7) xoá theo `entity_id` nên không xoá dòng này.
  await db.insert(auditLog).values({
    actorId: actor.id,
    actorName: actor.name,
    action: LEAD_EXPORT_ACTION,
    entityType: LEAD_ENTITY,
    entityId: null,
    entityLabel: `Xuất CSV Lead (${rows.length} dòng)`,
    detail: leadExportDetail(filters, rows.length),
  })
  return rows
}

/** Số Lead còn ở trạng thái Mới — con số cạnh "Lead" trên menu, đọc mỗi lần mở trang. */
export async function countNewLeads(db: Db): Promise<number> {
  return db.$count(leads, eq(leads.status, DEFAULT_LEAD_STATUS))
}

// ── Ghi ──────────────────────────────────────────────────────────────────

export type Actor = { id: string; name: string }

export type LeadChangeResult = { ok: true; changed: boolean } | { ok: false; reason: LeadChangeError }

export type LeadChangeError = "not-found" | "invalid-status" | "status-conflict" | "note-too-long" | "note-conflict" | "not-failed"

/** Lời nhắn cho người dùng (docs/admin-ui.md §7: nói việc làm được, không mã lỗi). */
export const LEAD_CHANGE_ERRORS: Record<LeadChangeError, string> = {
  "not-found": "Không tìm thấy Lead này — có thể đã bị xoá. Tải lại trang.",
  "invalid-status": "Trạng thái không hợp lệ. Chọn một trạng thái trong danh sách.",
  "status-conflict": "Người khác vừa đổi trạng thái Lead này nên chưa ghi. Xem trạng thái mới rồi chọn lại nếu cần.",
  "note-too-long": `Ghi chú dài quá ${LEAD_NOTE_MAX} ký tự.`,
  "note-conflict": "Ghi chú vừa được người khác sửa. Tải lại trang để xem bản mới; chép phần bạn đang viết ra trước.",
  "not-failed": "Lead này không ở trạng thái chép lỗi — không cần gửi lại.",
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const isUuid = (value: string) => UUID.test(value)

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0]

async function lockLead(tx: Tx, id: string) {
  if (!isUuid(id)) return null
  const [row] = await tx.select({ id: leads.id, name: leads.name, status: leads.status, note: leads.note }).from(leads).where(eq(leads.id, id)).for("update")
  return row ?? null
}

async function audit(tx: Tx, actor: Actor, lead: { id: string; name: string }, action: string, detail: unknown) {
  await tx.insert(auditLog).values({
    actorId: actor.id,
    actorName: actor.name,
    action,
    entityType: LEAD_ENTITY,
    entityId: lead.id,
    // Tên Lead (dữ liệu cá nhân) nằm trong audit_log: xoá Lead (hết hạn lưu, O7, hoặc theo yêu cầu khách) phải
    // xoá luôn các dòng audit_log của nó (entity_type = 'lead').
    entityLabel: lead.name,
    detail,
  })
}

/**
 * Đổi trạng thái; ghi nhật ký `status-change` { from, to }. Cùng trạng thái → không làm gì. `expected` là trạng thái
 * người bấm đang thấy: khác bản trong DB nghĩa là người khác vừa xử lý Lead này → từ chối, không ghi đè. Cần vì đổi
 * bằng một chạm, không có bước xem lại trước khi lưu.
 */
export async function changeLeadStatus(db: Db, actor: Actor, id: string, status: unknown, expected?: unknown): Promise<LeadChangeResult> {
  if (!isLeadStatus(status)) return { ok: false, reason: "invalid-status" }
  return db.transaction(async (tx) => {
    const lead = await lockLead(tx, id)
    if (!lead) return { ok: false, reason: "not-found" } as const
    if (lead.status === status) return { ok: true, changed: false } as const
    if (expected !== undefined && lead.status !== expected) return { ok: false, reason: "status-conflict" } as const
    await tx.update(leads).set({ status }).where(eq(leads.id, id))
    await audit(tx, actor, lead, "status-change", { from: lead.status, to: status })
    return { ok: true, changed: true } as const
  })
}

/**
 * Lưu ghi chú; ghi nhật ký `note` { note } (bản mới). `base` là ghi chú lúc người này mở trang: khác bản trong
 * DB nghĩa là người khác vừa sửa → từ chối, không ghi đè (docs/admin-ui.md §5 "Hai người cùng sửa").
 */
export async function saveLeadNote(db: Db, actor: Actor, id: string, note: unknown, base: unknown): Promise<LeadChangeResult> {
  const text = typeof note === "string" ? note.replace(/\r\n/g, "\n").trim() : ""
  if (text.length > LEAD_NOTE_MAX) return { ok: false, reason: "note-too-long" }
  return db.transaction(async (tx) => {
    const lead = await lockLead(tx, id)
    if (!lead) return { ok: false, reason: "not-found" } as const
    if (typeof base === "string" && base.replace(/\r\n/g, "\n").trim() !== lead.note) return { ok: false, reason: "note-conflict" } as const
    if (lead.note === text) return { ok: true, changed: false } as const
    await tx.update(leads).set({ note: text }).where(eq(leads.id, id))
    await audit(tx, actor, lead, "note", { note: text })
    return { ok: true, changed: true } as const
  })
}

/**
 * Gửi lại sang Sheet một Lead chép lỗi (outbox `dead`): đưa việc về hàng chờ, chạy ngay, đủ số lần thử lại từ đầu.
 * Worker (`pnpm worker`) nhận ở lượt kế tiếp. Ghi nhật ký `sheet-retry`.
 */
export async function retryLeadSheet(db: Db, actor: Actor, id: string): Promise<LeadChangeResult> {
  return db.transaction(async (tx) => {
    const lead = await lockLead(tx, id)
    if (!lead) return { ok: false, reason: "not-found" } as const
    const requeued = await tx
      .update(outbox)
      .set({ status: "pending", attempts: 0, runAt: sql`now()`, lockedUntil: null })
      .where(and(eq(outbox.dedupeKey, `${LEAD_SHEET_TOPIC}:${id}`), eq(outbox.status, "dead")))
      .returning({ id: outbox.id })
    if (!requeued.length) return { ok: false, reason: "not-failed" } as const
    await audit(tx, actor, lead, "sheet-retry", null)
    return { ok: true, changed: true } as const
  })
}
