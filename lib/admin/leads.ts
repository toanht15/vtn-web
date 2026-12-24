import { and, asc, desc, eq, isNotNull, lte, ne, or, type SQL, sql } from "drizzle-orm"

import type { Db } from "@/lib/db/client"
import { auditLog, leads, outbox } from "@/lib/db/schema"
import { LEAD_SHEET_TOPIC } from "@/lib/lead-sheet"
import { canCallBack, DEFAULT_LEAD_STATUS, isLeadStatus, LEAD_STATUS_VALUES, type LeadStatus, leadStatusLabel } from "@/lib/lead-status"

import { CALLBACK_MAX_DAYS, callbackAfterCall, callbackChange, callbackSuffix } from "./lead-callback"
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
  callBackAt: Date | null
  receivedAt: Date
  /** Số Lead cùng SĐT (kể cả Lead này), trên toàn bảng — không theo bộ lọc. */
  phoneCount: number
  /** Có Lead cùng SĐT gửi trước đó trong vòng 24 giờ (D19). */
  recentDuplicate: boolean
  sync: LeadSheetSync
}

/** `all`: mọi Lead; `callback`: Lead đang có lịch hẹn gọi lại (đếm trùng với trạng thái của nó). */
export type LeadCounts = Record<LeadStatus | "all" | "callback", number>

export type LeadListResult = {
  rows: LeadListRow[]
  /** Số Lead khớp bộ lọc (không tính tab đang mở), cho hàng tab. */
  counts: LeadCounts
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

/** Điều kiện của tab đang mở: một trạng thái, hoặc mọi Lead đang có lịch hẹn. */
function tabCondition(filters: LeadFilters): SQL[] {
  if (filters.callback) return [isNotNull(leads.callBackAt)]
  return filters.status ? [eq(leads.status, filters.status)] : []
}

/** Số Lead theo trạng thái (và tổng), theo bộ lọc nếu có. Tổng quan (#172) gọi không bộ lọc. */
export async function countLeadsByStatus(db: Db, filters?: LeadFilters): Promise<LeadCounts> {
  const where = filters ? filterConditions(filters) : []
  const rows = await db
    .select({ status: leads.status, count: sql<number>`count(*)::int`, callback: sql<number>`count(${leads.callBackAt})::int` })
    .from(leads)
    .where(where.length ? and(...where) : undefined)
    .groupBy(leads.status)
  const counts = Object.fromEntries(["all", "callback", ...LEAD_STATUS_VALUES].map((key) => [key, 0])) as LeadCounts
  for (const row of rows) {
    if (isLeadStatus(row.status)) counts[row.status] = row.count
    counts.all += row.count
    counts.callback += row.callback
  }
  return counts
}

/** Danh sách Lead, mới nhất trước (tab Hẹn gọi lại: giờ hẹn gần nhất trước), `LEAD_PAGE_SIZE` dòng một trang. */
export async function listLeads(db: Db, filters: LeadFilters, page = 1, pageSize = LEAD_PAGE_SIZE): Promise<LeadListResult> {
  const base = filterConditions(filters)
  const where = [...base, ...tabCondition(filters)]
  const counts = await countLeadsByStatus(db, filters)
  const total = counts[filters.callback ? "callback" : (filters.status ?? "all")]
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
      callBackAt: leads.callBackAt,
      receivedAt: leads.receivedAt,
      phoneCount: phoneCountSql,
      recentDuplicate: recentDuplicateSql,
      ...syncColumns,
    })
    .from(leads)
    .leftJoin(outbox, sheetJoin)
    .where(where.length ? and(...where) : undefined)
    .orderBy(...(filters.callback ? [asc(leads.callBackAt)] : []), desc(leads.receivedAt), desc(leads.id))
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
      callBackAt: row.callBackAt,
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
  callBackAt: Date | null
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
      return `Đổi trạng thái: ${leadStatusLabel(String(d.from))} → ${leadStatusLabel(String(d.to))}${callbackSuffix(d)}`
    case "callback":
      return callbackChange(d)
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
    callBackAt: lead.callBackAt,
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

/** Cần gọi ngay: Lead Mới, hoặc đã tới giờ hẹn gọi lại. */
const needsCall = (now: Date) => or(eq(leads.status, DEFAULT_LEAD_STATUS), lte(leads.callBackAt, now))

/** Lead nên gọi tiếp sau Lead `currentId`: tới giờ hẹn trước (hẹn sớm nhất), rồi Lead Mới chờ lâu nhất. Hết → `null`. */
export async function nextWaitingLead(db: Db, currentId: string, now: Date = new Date()): Promise<{ id: string; name: string } | null> {
  const [row] = await db
    .select({ id: leads.id, name: leads.name })
    .from(leads)
    .where(and(needsCall(now), ne(leads.id, currentId)))
    // Lead Mới không có lịch hẹn nên `call_back_at` NULL, xếp sau.
    .orderBy(asc(leads.callBackAt), asc(leads.receivedAt), asc(leads.id))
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
  filters: { status?: LeadStatus; callback?: true; course?: string; source?: string; from?: string; to?: string; search?: true }
}

export function leadExportDetail(filters: LeadFilters, count: number): LeadExportDetail {
  const f: LeadExportDetail["filters"] = {}
  if (filters.status) f.status = filters.status
  if (filters.callback) f.callback = true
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
  const where = [...base, ...tabCondition(filters)]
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
      callBackAt: leads.callBackAt,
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

export type LeadPulse = {
  /** Số Lead cần gọi ngay (`needsCall`): con số cạnh "Lead" trên menu. */
  count: number
  /** Đổi khi có Lead mới, có người xử lý Lead, có lịch tới giờ, hoặc sau mỗi 10 phút (để các chữ "Chờ …" không cũ). */
  version: string
}

const PULSE_REFRESH_MS = 10 * 60_000

/** Trình duyệt hỏi mỗi phút (components/admin/lead-pulse.tsx). Không có dữ liệu cá nhân trong câu trả lời. */
export async function leadPulse(db: Db, now: Date = new Date()): Promise<LeadPulse> {
  const [count, [newest], [handled]] = await Promise.all([
    db.$count(leads, needsCall(now)),
    db.select({ at: leads.receivedAt }).from(leads).orderBy(desc(leads.receivedAt)).limit(1),
    db.select({ at: auditLog.at }).from(auditLog).where(eq(auditLog.entityType, LEAD_ENTITY)).orderBy(desc(auditLog.at)).limit(1),
  ])
  const version = [count, newest?.at.getTime() ?? 0, handled?.at.getTime() ?? 0, Math.floor(now.getTime() / PULSE_REFRESH_MS)].join("-")
  return { count, version }
}

// ── Ghi ──────────────────────────────────────────────────────────────────

export type Actor = { id: string; name: string }

export type LeadChangeResult = { ok: true; changed: boolean } | { ok: false; reason: LeadChangeError }

export type LeadChangeError = "not-found" | "invalid-status" | "invalid-callback" | "status-conflict" | "note-too-long" | "note-conflict" | "not-failed"

/** Lời nhắn cho người dùng (docs/admin-ui.md §7: nói việc làm được, không mã lỗi). */
export const LEAD_CHANGE_ERRORS: Record<LeadChangeError, string> = {
  "not-found": "Không tìm thấy Lead này — có thể đã bị xoá. Tải lại trang.",
  "invalid-status": "Trạng thái không hợp lệ. Chọn một trạng thái trong danh sách.",
  "invalid-callback": "Giờ hẹn gọi lại không hợp lệ. Chọn một giờ trong vòng một năm tới.",
  "status-conflict": "Người khác vừa đổi trạng thái hoặc lịch hẹn của Lead này nên chưa ghi. Xem lại rồi chọn lại nếu cần.",
  "note-too-long": `Ghi chú dài quá ${LEAD_NOTE_MAX} ký tự.`,
  "note-conflict": "Ghi chú vừa được người khác sửa. Tải lại trang để xem bản mới; chép phần bạn đang viết ra trước.",
  "not-failed": "Lead này không ở trạng thái chép lỗi — không cần gửi lại.",
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const isUuid = (value: string) => UUID.test(value)

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0]

async function lockLead(tx: Tx, id: string) {
  if (!isUuid(id)) return null
  const [row] = await tx.select({ id: leads.id, name: leads.name, status: leads.status, callBackAt: leads.callBackAt, note: leads.note }).from(leads).where(eq(leads.id, id)).for("update")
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

/** Trạng thái và lịch hẹn của Lead. `callBackAt` bỏ trống: lúc ghi thì áp `callbackAfterCall`, lúc so thì bỏ qua. */
export type LeadProgress = { status: unknown; callBackAt?: unknown }

export type LeadProgressResult = { ok: true; changed: boolean; callBackAt: Date | null } | { ok: false; reason: LeadChangeError }

const sameTime = (a: Date | null, b: Date | null) => (a?.getTime() ?? null) === (b?.getTime() ?? null)

/** Giờ hẹn người dùng gửi lên. Giờ đã qua vẫn nhận: Hoàn tác trả lại lịch vừa tới hẹn. */
function readCallback(value: unknown, now: Date): Date | null | undefined {
  if (value === null) return null
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return undefined
  return value.getTime() - now.getTime() <= CALLBACK_MAX_DAYS * 86_400_000 ? value : undefined
}

/**
 * Ghi kết quả một cuộc gọi: trạng thái và lịch hẹn gọi lại. Đổi trạng thái ghi nhật ký `status-change` { from, to } (kèm
 * `callBackFrom` / `callBackTo` nếu lịch đổi theo); chỉ đổi lịch ghi `callback` { from, to, status? }. Không có gì đổi → không
 * làm gì. `expected` là thứ người bấm đang thấy: khác bản trong DB nghĩa là người khác vừa xử lý Lead này → từ chối, không
 * ghi đè. Cần vì lưu bằng một chạm, không có bước xem lại.
 */
export async function setLeadProgress(db: Db, actor: Actor, id: string, to: LeadProgress, expected?: LeadProgress): Promise<LeadProgressResult> {
  const { status } = to
  if (!isLeadStatus(status)) return { ok: false, reason: "invalid-status" }
  const now = new Date()
  const asked = to.callBackAt === undefined ? null : readCallback(to.callBackAt, now)
  if (asked === undefined || (asked && !canCallBack(status))) return { ok: false, reason: "invalid-callback" }
  return db.transaction(async (tx) => {
    const lead = await lockLead(tx, id)
    if (!lead) return { ok: false, reason: "not-found" } as const
    const callBackAt = to.callBackAt === undefined ? callbackAfterCall(lead.callBackAt, status, now) : asked
    const callbackChanged = !sameTime(lead.callBackAt, callBackAt)
    if (lead.status === status && !callbackChanged) return { ok: true, changed: false, callBackAt } as const
    const stale =
      expected &&
      (lead.status !== expected.status || (expected.callBackAt !== undefined && !sameTime(lead.callBackAt, expected.callBackAt as Date | null)))
    if (stale) return { ok: false, reason: "status-conflict" } as const

    await tx.update(leads).set({ status, callBackAt }).where(eq(leads.id, id))
    if (lead.status === status) {
      await audit(tx, actor, lead, "callback", { from: lead.callBackAt, to: callBackAt, ...(to.callBackAt === undefined && { status }) })
    } else {
      const callback = callbackChanged && { callBackFrom: lead.callBackAt, callBackTo: callBackAt }
      await audit(tx, actor, lead, "status-change", { from: lead.status, to: status, ...callback })
    }
    return { ok: true, changed: true, callBackAt } as const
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
