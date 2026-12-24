// Chạy bằng `pnpm test:db` trên Postgres thật (xem vitest.db.config.ts, docs/db.md).
import { randomBytes } from "node:crypto"

import { and, eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { insertLead } from "@/lib/db/leads"
import { runMigrations } from "@/lib/db/migrate"
import * as s from "@/lib/db/schema"
import { LEAD_SHEET_TOPIC } from "@/lib/lead-sheet"

import { listActivity } from "./activity"
import { EMPTY_LEAD_FILTERS, type LeadFilters } from "./lead-filters"
import {
  type Actor,
  countLeadsByStatus,
  exportLeads,
  getLead,
  leadFilterOptions,
  leadPulse,
  listLeads,
  nextWaitingLead,
  retryLeadSheet,
  saveLeadNote,
  setLeadProgress,
} from "./leads"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>
let actor: Actor

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
  const [user] = await db.insert(s.users).values({ name: "Tư vấn Lan", email: "lan@example.com", role: "editor" }).returning()
  actor = { id: user.id, name: user.name }
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

beforeEach(async () => {
  await db.delete(s.auditLog)
  await db.delete(s.outbox)
  await db.delete(s.leads)
})

const at = (iso: string) => new Date(iso)
const filters = (patch: Partial<LeadFilters> = {}): LeadFilters => ({ ...EMPTY_LEAD_FILTERS, ...patch })

/** Ghi Lead đúng như /api/lead (kèm việc outbox chép Sheet). */
function add(patch: { name?: string; phone?: string; course?: string; source?: string; receivedAt: string }) {
  const receivedAt = at(patch.receivedAt)
  return insertLead(db, {
    name: patch.name ?? "Nguyễn Văn An",
    phone: patch.phone ?? "0901234567",
    course: patch.course,
    source: patch.source ?? "Trang chủ · Chân trang",
    receivedAt,
    policyVersion: "2026-12-16",
    consentShownAt: receivedAt,
  })
}

describe("danh sách Lead", () => {
  it("mới nhất trước; đếm theo trạng thái; Lead mới ở trạng thái Mới", async () => {
    const a = await add({ name: "A", phone: "0900000001", receivedAt: "2026-12-10T01:00:00Z" })
    const b = await add({ name: "B", phone: "0900000002", receivedAt: "2026-12-12T01:00:00Z" })
    await setLeadProgress(db, actor, a, { status: "da_lien_he" })
    const result = await listLeads(db, filters())
    expect(result.rows.map((r) => r.name)).toEqual(["B", "A"])
    expect(result.rows.find((r) => r.id === b)?.status).toBe("moi")
    expect(result.counts).toMatchObject({ all: 2, moi: 1, da_lien_he: 1, da_dang_ky: 0 })
    expect((await listLeads(db, filters({ status: "da_lien_he" }))).rows.map((r) => r.id)).toEqual([a])
    expect(await countLeadsByStatus(db)).toMatchObject({ all: 2, moi: 1 })
  })

  it("lọc theo khoá học, nguồn, khoảng ngày (giờ Việt Nam), tên không dấu, một phần SĐT", async () => {
    await add({ name: "Nguyễn Thị Đào", phone: "0912345678", course: "NVSP", source: "Khoá học · Gọi lại", receivedAt: "2026-12-14T16:59:00Z" }) // 23:59 ngày 14 (VN)
    await add({ name: "Trần Văn Bình", phone: "0987654321", course: "Kế toán", receivedAt: "2026-12-14T17:00:00Z" }) // 00:00 ngày 15 (VN)
    const names = async (f: Partial<LeadFilters>) => (await listLeads(db, filters(f))).rows.map((r) => r.name)
    expect(await names({ course: "NVSP" })).toEqual(["Nguyễn Thị Đào"])
    expect(await names({ source: "Khoá học · Gọi lại" })).toEqual(["Nguyễn Thị Đào"])
    expect(await names({ from: "2026-12-15" })).toEqual(["Trần Văn Bình"])
    expect(await names({ to: "2026-12-14" })).toEqual(["Nguyễn Thị Đào"])
    expect(await names({ from: "2026-12-14", to: "2026-12-15" })).toHaveLength(2)
    expect(await names({ q: "dao" })).toEqual(["Nguyễn Thị Đào"])
    expect(await names({ q: "TRẦN văn" })).toEqual(["Trần Văn Bình"])
    expect(await names({ q: "654 321" })).toEqual(["Trần Văn Bình"])
    expect(await names({ q: "100%" })).toEqual([])
    // Số trên tab tính theo bộ lọc (trừ tab).
    expect((await listLeads(db, filters({ course: "NVSP" }))).counts.all).toBe(1)
    expect(await leadFilterOptions(db)).toEqual({ courses: ["Kế toán", "NVSP"], sources: ["Khoá học · Gọi lại", "Trang chủ · Chân trang"] })
  })

  it("phân trang ở server, 50 dòng một trang", async () => {
    for (let i = 0; i < 53; i++) await add({ name: `L${i}`, phone: `09${String(i).padStart(8, "0")}`, receivedAt: new Date(Date.UTC(2026, 11, 1, 0, i)).toISOString() })
    const first = await listLeads(db, filters())
    expect(first).toMatchObject({ total: 53, page: 1, pageCount: 2 })
    expect(first.rows).toHaveLength(50)
    const second = await listLeads(db, filters(), 2)
    expect(second.rows.map((r) => r.name)).toEqual(["L2", "L1", "L0"])
    expect((await listLeads(db, filters(), 99)).page).toBe(2)
  })

  it("nhóm theo SĐT và cảnh báo lần gửi lại trong 24 giờ (D19)", async () => {
    const first = await add({ phone: "0911111111", receivedAt: "2026-12-10T08:00:00Z" })
    const again = await add({ phone: "0911111111", source: "Khoá học · Gọi lại", receivedAt: "2026-12-11T07:59:00Z" }) // 23 giờ 59 phút sau
    const later = await add({ phone: "0911111111", receivedAt: "2026-12-13T08:00:00Z" }) // hơn 24 giờ sau lần trước
    const other = await add({ phone: "0922222222", receivedAt: "2026-12-11T08:00:00Z" })
    const rows = new Map((await listLeads(db, filters())).rows.map((r) => [r.id, r]))
    expect(rows.get(first)).toMatchObject({ phoneCount: 3, recentDuplicate: false })
    expect(rows.get(again)).toMatchObject({ phoneCount: 3, recentDuplicate: true })
    expect(rows.get(later)).toMatchObject({ phoneCount: 3, recentDuplicate: false })
    expect(rows.get(other)).toMatchObject({ phoneCount: 1, recentDuplicate: false })
    const detail = await getLead(db, again)
    expect(detail?.recentDuplicate).toBe(true)
    expect(detail?.samePhone.map((l) => l.id)).toEqual([later, first])
  })

  it("trạng thái chép Sheet lấy từ outbox: đang chờ / đã chép / lỗi", async () => {
    const pending = await add({ name: "Chờ", phone: "0900000001", receivedAt: "2026-12-10T01:00:00Z" })
    const done = await add({ name: "Xong", phone: "0900000002", receivedAt: "2026-12-10T02:00:00Z" })
    const dead = await add({ name: "Lỗi", phone: "0900000003", receivedAt: "2026-12-10T03:00:00Z" })
    await db.update(s.outbox).set({ status: "done", doneAt: at("2026-12-10T02:00:05Z") }).where(eq(s.outbox.dedupeKey, `${LEAD_SHEET_TOPIC}:${done}`))
    await db.update(s.outbox).set({ status: "dead", attempts: 12, lastError: "Apps Script trả HTTP 500" }).where(eq(s.outbox.dedupeKey, `${LEAD_SHEET_TOPIC}:${dead}`))
    const rows = new Map((await listLeads(db, filters())).rows.map((r) => [r.id, r.sync]))
    expect(rows.get(pending)).toEqual({ state: "pending", attempts: 0, lastError: null })
    expect(rows.get(done)).toEqual({ state: "done", at: at("2026-12-10T02:00:05Z") })
    expect(rows.get(dead)).toEqual({ state: "failed", attempts: 12, lastError: "Apps Script trả HTTP 500" })
  })
})

describe("Lead tiếp", () => {
  it("Lead Mới chờ lâu nhất, khác Lead đang xem; hết thì null", async () => {
    const newest = await add({ name: "Mới nhất", phone: "0900000003", receivedAt: "2026-12-12T01:00:00Z" })
    const oldest = await add({ name: "Lâu nhất", phone: "0900000001", receivedAt: "2026-12-10T01:00:00Z" })
    const middle = await add({ name: "Ở giữa", phone: "0900000002", receivedAt: "2026-12-11T01:00:00Z" })
    expect(await nextWaitingLead(db, newest)).toEqual({ id: oldest, name: "Lâu nhất" })
    expect(await nextWaitingLead(db, oldest)).toEqual({ id: middle, name: "Ở giữa" })
    // Lead đã gọi thì không còn chờ.
    await setLeadProgress(db, actor, oldest, { status: "khong_lien_lac_duoc" })
    expect(await nextWaitingLead(db, newest)).toEqual({ id: middle, name: "Ở giữa" })
    await setLeadProgress(db, actor, middle, { status: "da_lien_he" })
    expect(await nextWaitingLead(db, newest)).toBeNull()
  })
})

describe("Hẹn gọi lại trong danh sách và menu", () => {
  it("tab Hẹn gọi lại: mọi Lead có lịch, hẹn sớm nhất trước; đếm và Xuất CSV theo tab", async () => {
    const a = await add({ name: "Hẹn sau", phone: "0900000001", receivedAt: "2026-12-10T01:00:00Z" })
    const b = await add({ name: "Hẹn trước", phone: "0900000002", receivedAt: "2026-12-09T01:00:00Z" })
    await add({ name: "Không hẹn", phone: "0900000003", receivedAt: "2026-12-11T01:00:00Z" })
    await setLeadProgress(db, actor, a, { status: "da_lien_he", callBackAt: new Date(Date.now() + 2 * 86_400_000) })
    await setLeadProgress(db, actor, b, { status: "khong_lien_lac_duoc", callBackAt: new Date(Date.now() + 86_400_000) })
    const result = await listLeads(db, filters({ callback: true }))
    expect(result.rows.map((r) => r.name)).toEqual(["Hẹn trước", "Hẹn sau"])
    expect(result).toMatchObject({ total: 2, counts: { all: 3, callback: 2, moi: 1, da_lien_he: 1 } })
    expect((await exportLeads(db, actor, filters({ callback: true }))).map((r) => r.name)).toEqual(["Hẹn sau", "Hẹn trước"])
    expect((await listActivity(db, { actorId: null, entityType: "lead" })).rows[0].detail).toBe("Có hẹn gọi lại")
  })

  it("số trên menu và Lead tiếp: Lead Mới + Lead đã tới giờ hẹn; tới hẹn được gọi trước Lead Mới", async () => {
    const now = new Date()
    const current = await add({ name: "Đang xem", phone: "0900000001", receivedAt: "2026-12-10T01:00:00Z" })
    const waiting = await add({ name: "Mới", phone: "0900000002", receivedAt: "2026-12-09T01:00:00Z" })
    const due = await add({ name: "Tới hẹn", phone: "0900000003", receivedAt: "2026-12-11T01:00:00Z" })
    await setLeadProgress(db, actor, current, { status: "da_dang_ky" })
    await setLeadProgress(db, actor, due, { status: "da_lien_he", callBackAt: new Date(now.getTime() + 3_600_000) })
    // Chưa tới giờ.
    expect((await leadPulse(db, now)).count).toBe(1)
    expect((await nextWaitingLead(db, current, now))?.id).toBe(waiting)
    // Hai giờ sau.
    const later = new Date(now.getTime() + 2 * 3_600_000)
    expect((await leadPulse(db, later)).count).toBe(2)
    expect((await nextWaitingLead(db, current, later))?.id).toBe(due)
  })

  it("nhịp đổi khi có Lead mới hoặc có người xử lý, đứng yên khi không có gì", async () => {
    const now = new Date()
    const id = await add({ receivedAt: "2026-12-10T01:00:00Z" })
    const first = await leadPulse(db, now)
    expect(await leadPulse(db, now)).toEqual(first)
    await add({ phone: "0900000009", receivedAt: "2026-12-10T02:00:00Z" })
    const second = await leadPulse(db, now)
    expect(second.version).not.toBe(first.version)
    // Ghi chú không đổi số Lead cần gọi nhưng vẫn là thay đổi.
    await saveLeadNote(db, actor, id, "Hỏi học phí", "")
    const third = await leadPulse(db, now)
    expect(third.count).toBe(second.count)
    expect(third.version).not.toBe(second.version)
  })
})

describe("xử lý Lead", () => {
  it("đổi trạng thái ghi audit_log; cùng trạng thái không ghi; trạng thái lạ bị từ chối (cả ở DB)", async () => {
    const id = await add({ receivedAt: "2026-12-10T01:00:00Z" })
    expect(await setLeadProgress(db, actor, id, { status: "da_lien_he" })).toEqual({ ok: true, changed: true, callBackAt: null })
    expect(await setLeadProgress(db, actor, id, { status: "da_lien_he" })).toEqual({ ok: true, changed: false, callBackAt: null })
    // Người khác vừa đổi: màn của mình còn thấy "Mới" → không ghi đè.
    expect(await setLeadProgress(db, actor, id, { status: "khong_quan_tam" }, { status: "moi" })).toEqual({ ok: false, reason: "status-conflict" })
    expect(await setLeadProgress(db, actor, id, { status: "da_lien_he" }, { status: "moi" })).toEqual({ ok: true, changed: false, callBackAt: null })
    expect(await setLeadProgress(db, actor, id, { status: "xoa" })).toEqual({ ok: false, reason: "invalid-status" })
    expect(await setLeadProgress(db, actor, "00000000-0000-0000-0000-000000000000", { status: "moi" })).toEqual({ ok: false, reason: "not-found" })
    expect(await setLeadProgress(db, actor, "khong-phai-uuid", { status: "moi" })).toEqual({ ok: false, reason: "not-found" })
    await expect(db.update(s.leads).set({ status: "da_xu_ly" }).where(eq(s.leads.id, id))).rejects.toThrow()
    const log = await db.select().from(s.auditLog)
    expect(log).toHaveLength(1)
    expect(log[0]).toMatchObject({ entityType: "lead", entityId: id, action: "status-change", actorName: "Tư vấn Lan", detail: { from: "moi", to: "da_lien_he" } })
  })

  it("hẹn gọi lại: lưu cùng trạng thái, dời, bỏ; người khác vừa dời thì từ chối; mọi lần vào Lịch sử", async () => {
    const id = await add({ receivedAt: "2026-12-10T01:00:00Z" })
    const soon = new Date(Date.now() + 3 * 86_400_000)
    const later = new Date(soon.getTime() + 86_400_000)
    expect(await setLeadProgress(db, actor, id, { status: "khong_lien_lac_duoc", callBackAt: soon }, { status: "moi", callBackAt: null })).toEqual({
      ok: true,
      changed: true,
      callBackAt: soon,
    })
    expect(await getLead(db, id)).toMatchObject({ status: "khong_lien_lac_duoc", callBackAt: soon })
    // Cùng trạng thái, cùng giờ → không ghi gì thêm.
    expect(await setLeadProgress(db, actor, id, { status: "khong_lien_lac_duoc", callBackAt: soon })).toMatchObject({ changed: false })
    expect(await setLeadProgress(db, actor, id, { status: "khong_lien_lac_duoc", callBackAt: later })).toMatchObject({ changed: true })
    // Màn của mình còn thấy giờ cũ → không ghi đè, kể cả khi trạng thái vẫn đúng.
    expect(await setLeadProgress(db, actor, id, { status: "da_lien_he" }, { status: "khong_lien_lac_duoc", callBackAt: soon })).toEqual({ ok: false, reason: "status-conflict" })
    expect(await setLeadProgress(db, actor, id, { status: "khong_lien_lac_duoc", callBackAt: null })).toMatchObject({ changed: true, callBackAt: null })
    expect((await getLead(db, id))?.history.map((h) => h.action)).toEqual(["callback", "callback", "status-change"])
    expect((await getLead(db, id))?.history.map((h) => h.summary.replace(/\d\d:\d\d [\d/]{10}/g, "…"))).toEqual([
      "Bỏ hẹn gọi lại …",
      "Dời hẹn gọi lại: … → …",
      "Đổi trạng thái: Mới → Không liên lạc được, hẹn gọi lại …",
    ])
  })

  it("ghi kết quả gọi: lịch đã tới thì xong (kể cả kết quả như cũ), lịch ngày sau còn; Đã đăng ký thì bỏ lịch", async () => {
    const id = await add({ receivedAt: "2026-12-10T01:00:00Z" })
    const past = new Date(Date.now() - 3_600_000)
    const future = new Date(Date.now() + 5 * 86_400_000)
    await setLeadProgress(db, actor, id, { status: "khong_lien_lac_duoc", callBackAt: past })
    expect(await setLeadProgress(db, actor, id, { status: "khong_lien_lac_duoc" })).toEqual({ ok: true, changed: true, callBackAt: null })
    expect((await getLead(db, id))?.history[0].summary).toMatch(/^Đã gọi theo hẹn .+, vẫn Không liên lạc được$/)
    // Hoàn tác trả lại được cả lịch đã qua giờ.
    expect(await setLeadProgress(db, actor, id, { status: "khong_lien_lac_duoc", callBackAt: past }, { status: "khong_lien_lac_duoc", callBackAt: null })).toMatchObject({ callBackAt: past })

    await setLeadProgress(db, actor, id, { status: "khong_lien_lac_duoc", callBackAt: future })
    expect(await setLeadProgress(db, actor, id, { status: "da_lien_he" })).toEqual({ ok: true, changed: true, callBackAt: future })
    expect(await setLeadProgress(db, actor, id, { status: "da_dang_ky" })).toEqual({ ok: true, changed: true, callBackAt: null })
  })

  it("lịch hẹn không hợp lệ bị từ chối: trạng thái không đi cùng lịch, quá xa, không phải ngày (cả ở DB)", async () => {
    const id = await add({ receivedAt: "2026-12-10T01:00:00Z" })
    const soon = new Date(Date.now() + 86_400_000)
    const invalid = { ok: false, reason: "invalid-callback" }
    expect(await setLeadProgress(db, actor, id, { status: "da_dang_ky", callBackAt: soon })).toEqual(invalid)
    expect(await setLeadProgress(db, actor, id, { status: "moi", callBackAt: soon })).toEqual(invalid)
    expect(await setLeadProgress(db, actor, id, { status: "da_lien_he", callBackAt: new Date(Date.now() + 400 * 86_400_000) })).toEqual(invalid)
    expect(await setLeadProgress(db, actor, id, { status: "da_lien_he", callBackAt: new Date("x") })).toEqual(invalid)
    expect(await setLeadProgress(db, actor, id, { status: "da_lien_he", callBackAt: "2026-12-25" })).toEqual(invalid)
    await expect(db.update(s.leads).set({ callBackAt: soon }).where(eq(s.leads.id, id))).rejects.toThrow()
    expect(await db.select().from(s.auditLog)).toEqual([])
  })

  it("ghi chú: lưu, từ chối khi người khác vừa sửa, xoá; mỗi lần lưu vào Lịch sử", async () => {
    const id = await add({ receivedAt: "2026-12-10T01:00:00Z" })
    expect(await saveLeadNote(db, actor, id, "  Hẹn gọi lại chiều mai\r\n", "")).toEqual({ ok: true, changed: true })
    expect((await getLead(db, id))?.note).toBe("Hẹn gọi lại chiều mai")
    expect(await saveLeadNote(db, actor, id, "Bản khác", "")).toEqual({ ok: false, reason: "note-conflict" })
    expect(await saveLeadNote(db, actor, id, "x".repeat(2001), "Hẹn gọi lại chiều mai")).toEqual({ ok: false, reason: "note-too-long" })
    expect(await saveLeadNote(db, actor, id, "", "Hẹn gọi lại chiều mai")).toEqual({ ok: true, changed: true })
    await setLeadProgress(db, actor, id, { status: "da_dang_ky" })
    const detail = await getLead(db, id)
    expect(detail?.history.map((h) => h.summary)).toEqual(["Đổi trạng thái: Mới → Đã đăng ký", "Xoá ghi chú", "Sửa ghi chú: “Hẹn gọi lại chiều mai”"])
    expect(detail).toMatchObject({ policyVersion: "2026-12-16", consentShownAt: at("2026-12-10T01:00:00Z"), status: "da_dang_ky", note: "" })
  })

  it("gửi lại sang Sheet chỉ với Lead chép lỗi: việc về hàng chờ, đủ lượt thử lại", async () => {
    const id = await add({ receivedAt: "2026-12-10T01:00:00Z" })
    expect(await retryLeadSheet(db, actor, id)).toEqual({ ok: false, reason: "not-failed" })
    const key = `${LEAD_SHEET_TOPIC}:${id}`
    await db.update(s.outbox).set({ status: "dead", attempts: 12, lastError: "HTTP 500" }).where(eq(s.outbox.dedupeKey, key))
    expect(await retryLeadSheet(db, actor, id)).toEqual({ ok: true, changed: true })
    const [job] = await db.select().from(s.outbox).where(eq(s.outbox.dedupeKey, key))
    expect(job).toMatchObject({ status: "pending", attempts: 0, lockedUntil: null })
    expect(job.runAt.getTime()).toBeLessThanOrEqual(Date.now() + 1000)
    expect((await getLead(db, id))?.history.map((h) => h.action)).toEqual(["sheet-retry"])
  })
})

describe("Xuất CSV", () => {
  it("đúng bộ lọc đang chọn, kể cả tab trạng thái, không phân trang", async () => {
    for (let i = 0; i < 55; i++) await add({ name: `L${i}`, phone: `09${String(i).padStart(8, "0")}`, course: i % 2 ? "NVSP" : "Kế toán", receivedAt: new Date(Date.UTC(2026, 11, 1, 0, i)).toISOString() })
    const rows = await exportLeads(db, actor, filters({ course: "NVSP" }))
    expect(rows).toHaveLength(27)
    expect(rows[0]).toMatchObject({ name: "L53", status: "moi", phoneCount: 1, recentDuplicate: false, policyVersion: "2026-12-16" })
    const [one] = await db.select({ id: s.leads.id }).from(s.leads).where(eq(s.leads.name, "L1"))
    await setLeadProgress(db, actor, one.id, { status: "khong_quan_tam" })
    expect((await exportLeads(db, actor, filters({ status: "khong_quan_tam" }))).map((r) => r.name)).toEqual(["L1"])
  })

  it("mỗi lần xuất ghi một dòng Nhật ký hoạt động: người xuất, bộ lọc không định danh, số Lead (#199)", async () => {
    const lead = await add({ name: "Nguyễn Văn An", phone: "0901234567", receivedAt: "2026-12-05T03:00:00Z" })
    await add({ name: "Trần Thị Bình", phone: "0907654321", receivedAt: "2026-12-06T03:00:00Z" })
    await add({ name: "Lê Văn Cường", phone: "0912345678", source: "Liên hệ", receivedAt: "2026-12-07T03:00:00Z" })

    const rows = await exportLeads(db, actor, filters({ status: "moi", source: "Trang chủ · Chân trang", from: "2026-12-01", to: "2026-12-31", q: "0901234567" }))
    expect(rows).toHaveLength(1)

    const activity = await listActivity(db, { actorId: actor.id, entityType: "lead" })
    expect(activity.rows).toEqual([
      expect.objectContaining({
        actorName: "Tư vấn Lan",
        actionLabel: "Xuất CSV",
        typeLabel: "Lead",
        entityLabel: "Xuất CSV Lead (1 dòng)",
        href: null,
        detail: "Trạng thái: Mới; Nguồn: Trang chủ · Chân trang; Từ 01/12/2026 đến 31/12/2026; Có tìm theo từ khoá",
      }),
    ])

    // Không ghi dữ liệu cá nhân: chuỗi tìm (SĐT / họ tên) không nằm trong dòng nhật ký.
    const [raw] = await db.select().from(s.auditLog)
    expect(raw.entityId).toBeNull()
    expect(JSON.stringify(raw)).not.toMatch(/0901234567|Nguyễn/)

    // Dòng export không thuộc Lead nào: không hiện ở Lịch sử của Lead.
    expect((await getLead(db, lead))?.history).toEqual([])

    // Quy tắc xoá Lead (O7) xoá audit_log theo (entity_type, entity_id) của Lead đó — dòng export ở lại.
    await setLeadProgress(db, actor, lead, { status: "da_lien_he" })
    await db.delete(s.auditLog).where(and(eq(s.auditLog.entityType, "lead"), eq(s.auditLog.entityId, lead)))
    await db.delete(s.leads).where(eq(s.leads.id, lead))
    expect((await listActivity(db, { actorId: null, entityType: "lead" })).rows.map((r) => r.action)).toEqual(["export"])
  })

  it("không lọc gì → ghi \"Toàn bộ Lead\" và đúng số dòng", async () => {
    await add({ name: "A", phone: "0900000001", receivedAt: "2026-12-05T03:00:00Z" })
    await add({ name: "B", phone: "0900000002", receivedAt: "2026-12-06T03:00:00Z" })
    await exportLeads(db, actor, filters())
    const { rows } = await listActivity(db, { actorId: null, entityType: null })
    expect(rows).toEqual([expect.objectContaining({ entityLabel: "Xuất CSV Lead (2 dòng)", detail: "Toàn bộ Lead (không lọc)" })])
  })
})
