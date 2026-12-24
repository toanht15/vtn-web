// Chạy bằng `pnpm test:db` trên Postgres thật (xem vitest.db.config.ts, docs/db.md).
import { randomBytes, randomUUID } from "node:crypto"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import { publish, saveDraft } from "@/lib/admin-kit/publishing/workflow"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { contentFromFiles } from "@/lib/db/content"
import { seedContent } from "@/lib/db/seed"
import { insertLead } from "@/lib/db/leads"
import { runMigrations } from "@/lib/db/migrate"
import * as s from "@/lib/db/schema"

import { activityFilterOptions, listActivity } from "./activity"
import { ENTITIES } from "./entities"
import { startOfTomorrow } from "./lead-callback"
import { setLeadProgress } from "./leads"
import { closingCohorts, dueCallbacks, leadCountsByDay, pendingDrafts, waitingLeads } from "./overview"
import { createPublishingStore } from "./publishing-store"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>
let store: ReturnType<typeof createPublishingStore>
let lan: { id: string; name: string }
let minh: { id: string; name: string }

const fresh = { draftVersion: null, revisionId: null }

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
  await seedContent(db, contentFromFiles())
  const [a, b] = await db
    .insert(s.users)
    .values([
      { name: "Biên tập Lan", email: "lan@example.com", role: "editor" },
      { name: "Quản trị Minh", email: "minh@example.com", role: "admin" },
    ])
    .returning()
  lan = { id: a.id, name: a.name }
  minh = { id: b.id, name: b.name }
  store = createPublishingStore(db)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

beforeEach(async () => {
  await db.delete(s.auditLog)
  await db.delete(s.drafts)
  await db.delete(s.outbox)
  await db.delete(s.leads)
})

const lead = (name: string, receivedAt: string) =>
  insertLead(db, {
    name,
    phone: `09${Math.floor(10_000_000 + Math.random() * 89_999_999)}`,
    course: "Nghiệp vụ Văn thư",
    source: "Popup Nhận tư vấn ngay",
    policyVersion: "2026-12-01",
    consentShownAt: new Date(receivedAt),
    receivedAt: new Date(receivedAt),
  })

describe("Tổng quan — Lead chờ gọi", () => {
  it("đếm và liệt kê Lead ở trạng thái Mới, chờ lâu nhất trước; Lead đã liên hệ rời danh sách", async () => {
    await lead("Trần Bình", "2026-12-12T02:00:00Z")
    const first = await lead("Nguyễn An", "2026-12-10T02:00:00Z")
    await lead("Lê Chi", "2026-12-14T02:00:00Z")

    const summary = await waitingLeads(db, 2)
    expect(summary.count).toBe(3)
    expect(summary.oldest.map((l) => l.name)).toEqual(["Nguyễn An", "Trần Bình"])
    expect(summary.oldest[0]).toMatchObject({ id: first, status: "moi", course: "Nghiệp vụ Văn thư", phone: expect.stringMatching(/^09\d{8}$/) })

    await setLeadProgress(db, lan, first, { status: "da_lien_he" }, { status: "moi" })
    const after = await waitingLeads(db)
    expect(after.count).toBe(2)
    expect(after.oldest.map((l) => l.name)).toEqual(["Trần Bình", "Lê Chi"])
  })
})

describe("Tổng quan — Hẹn gọi lại hôm nay", () => {
  it("lịch tới hết hôm nay (giờ Việt Nam) kể cả quá hẹn, sớm nhất trước; lịch ngày mai chưa hiện; gọi xong thì rời ô", async () => {
    const now = new Date()
    const tomorrow = startOfTomorrow(now)
    const at = async (name: string, callBackAt: Date) => {
      const id = await lead(name, "2026-12-10T02:00:00Z")
      await setLeadProgress(db, lan, id, { status: "da_lien_he", callBackAt })
      return id
    }
    await at("Cuối ngày hôm nay", new Date(tomorrow.getTime() - 1000))
    const overdue = await at("Quá hẹn", new Date(now.getTime() - 3 * 86_400_000))
    await at("Đầu ngày mai", tomorrow)

    const due = await dueCallbacks(db, now)
    expect(due.count).toBe(2)
    expect(due.soonest.map((l) => l.name)).toEqual(["Quá hẹn", "Cuối ngày hôm nay"])
    expect(await dueCallbacks(db, now, 1)).toMatchObject({ count: 2, soonest: [{ name: "Quá hẹn", status: "da_lien_he" }] })

    await setLeadProgress(db, lan, overdue, { status: "da_lien_he" })
    expect((await dueCallbacks(db, now)).soonest.map((l) => l.name)).toEqual(["Cuối ngày hôm nay"])
  })
})

describe("Tổng quan — Lead 30 ngày", () => {
  it("gộp theo ngày giờ Việt Nam (đổi ngày lúc 17:00 UTC), mọi trạng thái, bỏ Lead trước ngày đầu", async () => {
    await lead("Trước nửa đêm", "2026-12-10T16:59:59Z") // 23:59:59 ngày 10
    await lead("Đúng nửa đêm", "2026-12-10T17:00:00Z") // 00:00 ngày 11
    const handled = await lead("Cuối ngày 11", "2026-12-11T16:59:59Z")
    await setLeadProgress(db, lan, handled, { status: "da_lien_he" })
    await lead("Ngày 13", "2026-12-13T05:00:00Z")

    expect(Object.fromEntries(await leadCountsByDay(db, "2026-12-10"))).toEqual({ "2026-12-10": 1, "2026-12-11": 2, "2026-12-13": 1 })
    expect(Object.fromEntries(await leadCountsByDay(db, "2026-12-11"))).toEqual({ "2026-12-11": 2, "2026-12-13": 1 })
  })
})

describe("Tổng quan — Nháp đang dở", () => {
  it("nháp của mục mới là Nháp, nháp của mục đã xuất bản là Có thay đổi; tên lấy từ nháp; link tới trang sửa", async () => {
    const [category] = await db.select().from(s.categories).where(eq(s.categories.slug, "bao-chi"))
    const published = await ENTITIES.category.definition.readPublished(db, category.id)
    await saveDraft(store, ENTITIES.category.definition, { id: category.id, data: { ...published, label: "Báo chí (sửa)" }, expected: fresh, actor: lan })
    const newId = randomUUID()
    await saveDraft(store, ENTITIES.category.definition, { id: newId, data: { slug: "", label: "Danh mục mới", shortLabel: "", listed: true }, expected: fresh, actor: minh })

    const { count, latest } = await pendingDrafts(db)
    expect(count).toBe(2)
    // Lưu gần nhất trước.
    expect(latest.map((d) => [d.label, d.status, d.savedBy, d.typeLabel])).toEqual([
      ["Danh mục mới", "draft", "Quản trị Minh", "Danh mục"],
      ["Báo chí (sửa)", "changed", "Biên tập Lan", "Danh mục"],
    ])
    expect(latest[1].href).toBe(`/admin/danh-muc/${category.id}`)
    expect((await pendingDrafts(db, 1)).latest).toHaveLength(1)
  })

  it("nháp của loại mục lạ (dữ liệu cũ) vẫn hiện, không link", async () => {
    await db.insert(s.drafts).values({ entityType: "khong-ro", entityId: randomUUID(), data: {}, updatedBy: lan.id })
    const { latest } = await pendingDrafts(db)
    expect(latest[0]).toMatchObject({ label: "khong-ro", href: null, status: "draft" })
  })
})

describe("Tổng quan — Đợt sắp hết hạn đăng ký", () => {
  it("đúng Đợt đang tuyển của site, hạn trong cửa sổ, hạn gần nhất trước; khoá Ngừng tuyển bỏ qua", async () => {
    const courses = await db.select().from(s.courses)
    const cohorts = await db.select().from(s.cohorts)
    const minus3 = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) - 3 * 86_400_000).toISOString().slice(0, 10)
    // Một đợt có thật trong seed mà, vào ngày "hạn − 3", đúng là Đợt đang tuyển của khoá (khai giảng sớm nhất
    // sau hôm đó) — khoá không Ngừng tuyển.
    const target = cohorts.find((c) => {
      if (!c.registrationDeadline) return false
      const day = minus3(c.registrationDeadline)
      const course = courses.find((x) => x.id === c.courseId)!
      if (course.status === "ngung_tuyen" || c.startDate <= day) return false
      return !cohorts.some((o) => o.courseId === c.courseId && o.id !== c.id && o.startDate > day && o.startDate < c.startDate)
    })!
    expect(target).toBeDefined()
    const deadline = target.registrationDeadline!
    const today = minus3(deadline)

    const found = await closingCohorts(db, today, 14)
    for (const item of found) {
      expect(item.daysLeft).toBeGreaterThanOrEqual(0)
      expect(item.daysLeft).toBeLessThanOrEqual(14)
      expect(item.href).toBe(`/admin/khoa-hoc/${item.courseId}`)
    }
    expect(found.map((f) => f.deadline)).toEqual([...found.map((f) => f.deadline)].sort())
    expect(found.find((f) => f.courseId === target.courseId)).toMatchObject({ code: target.code, deadline, daysLeft: 3 })
    // Cửa sổ 2 ngày: hạn còn 3 ngày chưa vào.
    expect((await closingCohorts(db, today, 2)).map((f) => f.courseId)).not.toContain(target.courseId)

    // Cửa sổ 0 ngày: chỉ đợt hết hạn đúng hôm nay.
    expect((await closingCohorts(db, deadline, 0)).every((f) => f.daysLeft === 0)).toBe(true)

    // Ngừng tuyển → rời khối.
    await db.update(s.courses).set({ status: "ngung_tuyen", featured: false }).where(eq(s.courses.id, found[0].courseId))
    try {
      expect((await closingCohorts(db, today, 14)).map((f) => f.courseId)).not.toContain(found[0].courseId)
    } finally {
      const original = courses.find((c) => c.id === found[0].courseId)!
      await db.update(s.courses).set({ status: original.status, featured: original.featured }).where(eq(s.courses.id, original.id))
    }
  })
})

describe("Nhật ký hoạt động", () => {
  it("mới nhất trước, mô tả bằng tiếng Việt, lọc theo người và loại nội dung, phân trang", async () => {
    const [category] = await db.select().from(s.categories).where(eq(s.categories.slug, "bao-chi"))
    const published = await ENTITIES.category.definition.readPublished(db, category.id)
    const result = await publish(store, ENTITIES.category.definition, {
      id: category.id,
      data: { ...published, label: "Báo chí (Nhật ký)" },
      expected: fresh,
      actor: lan,
    })
    expect(result.ok).toBe(true)
    const leadId = await lead("Phạm Dung", "2026-12-15T02:00:00Z")
    await setLeadProgress(db, minh, leadId, { status: "da_lien_he" })

    const all = await listActivity(db, { actorId: null, entityType: null })
    expect(all.total).toBe(2)
    expect(all.rows.map((r) => [r.actorName, r.actionLabel, r.typeLabel, r.entityLabel, r.detail])).toEqual([
      ["Quản trị Minh", "Đổi trạng thái", "Lead", "Phạm Dung", "Mới → Đã liên hệ"],
      ["Biên tập Lan", "Xuất bản", "Danh mục", "Báo chí (Nhật ký)", "Đổi: Tên danh mục"],
    ])
    expect(all.rows[1].href).toBe(`/admin/danh-muc/${category.id}`)

    expect((await listActivity(db, { actorId: lan.id, entityType: null })).rows.map((r) => r.entityLabel)).toEqual(["Báo chí (Nhật ký)"])
    expect((await listActivity(db, { actorId: null, entityType: "lead" })).rows.map((r) => r.actorName)).toEqual(["Quản trị Minh"])
    expect((await listActivity(db, { actorId: lan.id, entityType: "lead" })).total).toBe(0)

    const page2 = await listActivity(db, { actorId: null, entityType: null }, 2, 1)
    expect(page2).toMatchObject({ page: 2, pageCount: 2, total: 2 })
    expect(page2.rows.map((r) => r.actorName)).toEqual(["Biên tập Lan"])
    // Trang quá cuối → trang cuối.
    expect((await listActivity(db, { actorId: null, entityType: null }, 99, 1)).page).toBe(2)

    const options = await activityFilterOptions(db)
    expect(options.actors).toEqual([
      { id: lan.id, name: "Biên tập Lan" },
      { id: minh.id, name: "Quản trị Minh" },
    ])
    expect(options.types).toEqual([
      { value: "category", label: "Danh mục" },
      { value: "lead", label: "Lead" },
    ])
  })

  it("người dùng đã xoá: dòng vẫn đọc được (tên lúc làm), không có trong bộ lọc người", async () => {
    const [gone] = await db.insert(s.users).values({ name: "Người cũ", email: "cu@example.com", role: "editor" }).returning()
    await db.insert(s.auditLog).values({
      actorId: gone.id,
      actorName: gone.name,
      action: "upload",
      entityType: "media",
      entityId: randomUUID(),
      entityLabel: "anh.jpg",
      detail: { width: 10, height: 20 },
    })
    await db.delete(s.users).where(eq(s.users.id, gone.id))
    const { rows } = await listActivity(db, { actorId: null, entityType: null })
    expect(rows[0]).toMatchObject({ actorName: "Người cũ", actionLabel: "Tải ảnh lên", detail: "10 × 20" })
    expect((await activityFilterOptions(db)).actors).toEqual([])
  })
})
