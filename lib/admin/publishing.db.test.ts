// Nháp / Xuất bản trên Postgres thật (#161): bảng drafts / revisions / audit_log, Danh mục và Trường với
// đúng các ràng buộc DB có sẵn. Chạy bằng `pnpm test:db` (docs/db.md). Luồng thuần: lib/admin-kit/publishing.
import { randomBytes, randomUUID } from "node:crypto"

import { and, eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { publish, remove, restore, saveDraft } from "@/lib/admin-kit/publishing/workflow"
import { listedCategories } from "@/lib/course-catalog"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { contentFromFiles } from "@/lib/db/content"
import { runMigrations } from "@/lib/db/migrate"
import { readCatalog } from "@/lib/db/read-content"
import { readPreviewDrafts } from "@/lib/db/read-drafts"
import * as s from "@/lib/db/schema"
import { seedContent } from "@/lib/db/seed"

import { listRows, loadEditState } from "./edit-state"
import { categoryEntity, listPublishedCategories } from "./entities/category"
import { categoryPublishSchema } from "./entities/category-schema"
import { listPublishedUniversities, universityEntity } from "./entities/university"
import { universityPublishSchema } from "./entities/university-schema"
import { createPublishingStore } from "./publishing-store"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>
let store: ReturnType<typeof createPublishingStore>
let actor: { id: string; name: string }

const fresh = { draftVersion: null, revisionId: null }

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
  await seedContent(db, contentFromFiles())
  const [user] = await db.insert(s.users).values({ name: "Biên tập Minh", email: "minh@example.com", role: "editor" }).returning()
  actor = { id: user.id, name: user.name }
  store = createPublishingStore(db)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

async function idOf(table: typeof s.categories | typeof s.universities, slug: string) {
  const [row] = await db.select({ id: table.id }).from(table).where(eq(table.slug, slug))
  return row.id
}

describe("dữ liệu seed qua được validate Xuất bản (sửa mục cũ không bị chặn oan)", () => {
  it("mọi Danh mục và Trường", async () => {
    for (const row of await listPublishedCategories(db)) expect(categoryPublishSchema.parse(row.data)).toEqual(row.data)
    for (const row of await listPublishedUniversities(db)) expect(universityPublishSchema.parse(row.data)).toEqual(row.data)
  })
})

describe("Trường: Lưu nháp → site chưa đổi → Xuất bản → site đổi", () => {
  it("chạy đủ luồng, có revision + nhật ký (ai, lúc nào)", async () => {
    const id = await idOf(s.universities, "dh-vinh")
    const before = await loadEditState(db, universityEntity, id)
    expect(before).toMatchObject({ draft: null, token: fresh, published: { fullName: "Trường Đại học Vinh" } })

    const edited = { ...before.published!, fullName: "Trường Đại học Vinh (đã sửa)", shortName: "Đại học\r\nVinh " }
    const saved = await saveDraft(store, universityEntity, { id, data: edited, expected: before.token, actor })
    expect(saved).toMatchObject({ ok: true, draft: { version: 1 } })
    expect((await readCatalog(db)).universities.find((u) => u.id === "dh-vinh")?.fullName).toBe("Trường Đại học Vinh")

    const rows = await listRows(db, "university", (await listPublishedUniversities(db)).map((r) => ({ ...r, extra: null })))
    expect(rows[0]).toMatchObject({ id, status: "changed", lastEdit: { by: "Biên tập Minh" }, data: { fullName: edited.fullName } })

    if (!saved.ok) throw new Error("save")
    const published = await publish(store, universityEntity, { id, data: edited, expected: saved.token, actor })
    expect(published).toMatchObject({ ok: true, changedFields: ["fullName"] })
    const catalog = await readCatalog(db)
    expect(catalog.universities.find((u) => u.id === "dh-vinh")).toEqual({
      id: "dh-vinh",
      fullName: "Trường Đại học Vinh (đã sửa)",
      shortName: "Đại học\nVinh",
    })

    const after = await loadEditState(db, universityEntity, id)
    expect(after.draft).toBeNull()
    expect(after.lastPublished?.by).toBe("Biên tập Minh")
    const [revision] = await db.select().from(s.revisions).where(eq(s.revisions.entityId, id))
    expect(revision).toMatchObject({ entityType: "university", changedFields: ["fullName"], publishedBy: actor.id })
    const [audit] = await db.select().from(s.auditLog).where(eq(s.auditLog.entityId, id))
    expect(audit).toMatchObject({ actorId: actor.id, actorName: "Biên tập Minh", action: "publish", entityLabel: "Trường Đại học Vinh (đã sửa)" })
    expect(audit.at).toBeInstanceOf(Date)
  })

  it("lưu đè bản cũ hơn bị từ chối, nói đúng người", async () => {
    const id = await idOf(s.universities, "dh-sai-gon")
    const state = await loadEditState(db, universityEntity, id)
    const data = { ...state.published!, fullName: "Sửa lần 1" }
    expect(await saveDraft(store, universityEntity, { id, data, expected: state.token, actor })).toMatchObject({ ok: true })
    const stale = await saveDraft(store, universityEntity, { id, data: { ...data, fullName: "Sửa lần 2" }, expected: state.token, actor })
    expect(stale).toMatchObject({ ok: false, reason: "conflict", by: "Biên tập Minh" })
  })

  it("hai lần lưu nháp đầu tiên cùng lúc: một lần được, lần kia bị từ chối", async () => {
    const id = await idOf(s.universities, "dh-su-pham-hn")
    const state = await loadEditState(db, universityEntity, id)
    const results = await Promise.all(
      ["A", "B"].map((x) => saveDraft(store, universityEntity, { id, data: { ...state.published!, fullName: x }, expected: state.token, actor })),
    )
    expect(results.filter((r) => r.ok)).toHaveLength(1)
    expect(results.filter((r) => !r.ok && r.reason === "conflict")).toHaveLength(1)
  })
})

describe("Danh mục: giữ đúng ràng buộc DB", () => {
  it("tạo mới: Lưu nháp chưa lên site; Xuất bản thêm vào cuối, `listed`, tên ngắn có xuống dòng", async () => {
    const id = randomUUID()
    const data = { slug: "an-toan-lao-dong", label: "An toàn lao động", shortLabel: "An toàn\nlao động", listed: false }
    const saved = await saveDraft(store, categoryEntity, { id, data: { ...data, slug: "" }, expected: fresh, actor })
    expect(saved).toMatchObject({ ok: true })
    expect(await db.$count(s.categories, eq(s.categories.id, id))).toBe(0)

    if (!saved.ok) throw new Error("save")
    const missingSlug = await publish(store, categoryEntity, { id, data: { ...data, slug: "" }, expected: saved.token, actor })
    expect(missingSlug).toEqual({ ok: false, reason: "invalid", errors: { slug: "Nhập đường dẫn." } })

    const published = await publish(store, categoryEntity, { id, data, expected: saved.token, actor })
    expect(published).toMatchObject({ ok: true, changedFields: ["slug", "label", "shortLabel", "listed"] })
    const catalog = await readCatalog(db)
    expect(catalog.categories.at(-1)).toEqual({ id: "an-toan-lao-dong", label: "An toàn lao động", shortLabel: "An toàn\nlao động", listed: false })
    expect(listedCategories(catalog.categories).map((c) => c.id)).not.toContain("an-toan-lao-dong")
    expect(await db.$count(s.drafts, and(eq(s.drafts.entityType, "category"), eq(s.drafts.entityId, id)))).toBe(0)
  })

  it("ẩn rồi hiện lại một danh mục đang có khoá; bỏ trống tên ngắn → null", async () => {
    const id = await idOf(s.categories, "tin-hoc")
    let state = await loadEditState(db, categoryEntity, id)
    const hidden = await publish(store, categoryEntity, { id, data: { ...state.published!, listed: false }, expected: state.token, actor })
    expect(hidden).toMatchObject({ ok: true, changedFields: ["listed"] })
    expect(listedCategories((await readCatalog(db)).categories).map((c) => c.id)).not.toContain("tin-hoc")

    state = await loadEditState(db, categoryEntity, id)
    await publish(store, categoryEntity, { id, data: { ...state.published!, listed: true, shortLabel: "  " }, expected: state.token, actor })
    const [row] = await db.select().from(s.categories).where(eq(s.categories.id, id))
    expect(row).toMatchObject({ listed: true, shortLabel: null })
  })

  it("trùng đường dẫn → lỗi đúng trường, không ghi gì (kể cả revision, nhật ký)", async () => {
    const revisionsBefore = await db.$count(s.revisions)
    const auditBefore = await db.$count(s.auditLog)
    const result = await publish(store, categoryEntity, {
      id: randomUUID(),
      data: { slug: "bao-chi", label: "Báo chí 2", shortLabel: "", listed: true },
      expected: fresh,
      actor,
    })
    expect(result).toEqual({ ok: false, reason: "invalid", errors: { slug: "Đường dẫn này đã có danh mục khác dùng." } })
    expect(await db.$count(s.revisions)).toBe(revisionsBefore)
    expect(await db.$count(s.auditLog)).toBe(auditBefore)
  })

  it("không đổi đường dẫn của danh mục đã xuất bản", async () => {
    const id = await idOf(s.categories, "ke-toan")
    const state = await loadEditState(db, categoryEntity, id)
    const result = await publish(store, categoryEntity, { id, data: { ...state.published!, slug: "ke-toan-moi" }, expected: state.token, actor })
    expect(result).toMatchObject({ ok: false, reason: "invalid", errors: { slug: expect.stringContaining("không đổi đường dẫn") } })
  })

  it("Xoá: còn khoá thuộc danh mục → chặn, nêu tên khoá; danh mục trống → xoá được, ghi nhật ký", async () => {
    const used = await idOf(s.categories, "van-thu-luu-tru")
    const blocked = await remove(store, categoryEntity, { id: used, expected: (await loadEditState(db, categoryEntity, used)).token, actor })
    expect(blocked).toMatchObject({ ok: false, reason: "in-use" })
    if (!blocked.ok && blocked.reason === "in-use") expect(blocked.usages[0].href).toMatch(/^\/khoa-hoc\//)
    expect(await db.$count(s.categories, eq(s.categories.id, used))).toBe(1)

    const empty = await idOf(s.categories, "an-toan-lao-dong")
    const removed = await remove(store, categoryEntity, { id: empty, expected: (await loadEditState(db, categoryEntity, empty)).token, actor })
    expect(removed).toEqual({ ok: true })
    expect(await db.$count(s.categories, eq(s.categories.id, empty))).toBe(0)
    const [audit] = await db.select().from(s.auditLog).where(and(eq(s.auditLog.entityId, empty), eq(s.auditLog.action, "delete")))
    expect(audit).toMatchObject({ entityLabel: "An toàn lao động", actorName: "Biên tập Minh" })
  })

  it("người dùng bị xoá: revision / nhật ký vẫn còn, actor_id → null, giữ tên", async () => {
    const [ghost] = await db.insert(s.users).values({ name: "Người cũ", email: "cu@example.com" }).returning()
    const id = await idOf(s.categories, "bao-chi")
    const state = await loadEditState(db, categoryEntity, id)
    await publish(store, categoryEntity, { id, data: { ...state.published!, label: "Báo chí – Truyền thông" }, expected: state.token, actor: { id: ghost.id, name: ghost.name } })
    await db.delete(s.users).where(eq(s.users.id, ghost.id))
    const [audit] = await db.select().from(s.auditLog).where(eq(s.auditLog.entityId, id))
    expect(audit).toMatchObject({ actorId: null, actorName: "Người cũ" })
    expect((await loadEditState(db, categoryEntity, id)).lastPublished).toMatchObject({ by: null })
  })
})

describe("Xem trước (#163): readCatalog chồng nháp đã lưu, bản đang chạy giữ nguyên", () => {
  it("Danh mục sửa + Danh mục mới chỉ có nháp", async () => {
    const id = await idOf(s.categories, "van-thu-luu-tru")
    const state = await loadEditState(db, categoryEntity, id)
    const saved = await saveDraft(store, categoryEntity, { id, data: { ...state.published!, label: "Văn thư (NHÁP)" }, expected: state.token, actor })
    expect(saved.ok).toBe(true)
    const newId = randomUUID()
    await saveDraft(store, categoryEntity, { id: newId, data: { slug: "danh-muc-nhap", label: "Danh mục nháp", shortLabel: "", listed: true }, expected: fresh, actor })

    const live = await readCatalog(db)
    expect(live.categories.find((c) => c.id === "van-thu-luu-tru")?.label).not.toContain("NHÁP")
    expect(live.categories.some((c) => c.id === "danh-muc-nhap")).toBe(false)

    const preview = await readCatalog(db, await readPreviewDrafts(db))
    expect(preview.categories.find((c) => c.id === "van-thu-luu-tru")?.label).toBe("Văn thư (NHÁP)")
    expect(preview.categories.at(-1)).toEqual({ id: "danh-muc-nhap", label: "Danh mục nháp" })
    // Khoá vẫn trỏ đúng danh mục (theo id), dù nhãn đổi.
    expect(preview.courses.filter((c) => c.categoryId === "van-thu-luu-tru").length).toBe(
      live.courses.filter((c) => c.categoryId === "van-thu-luu-tru").length,
    )

    // Dọn: xoá hai nháp.
    await db.delete(s.drafts).where(eq(s.drafts.entityType, "category"))
  })
})

describe("Khôi phục (#163): revision → nháp, phải Xuất bản mới lên site", () => {
  it("Trường: hai lần Xuất bản → khôi phục bản 1 → site vẫn bản 2 → Xuất bản → site bản 1", async () => {
    const id = await idOf(s.universities, "dh-sai-gon")
    const start = await loadEditState(db, universityEntity, id)
    const original = start.published!
    const v1 = await publish(store, universityEntity, { id, data: { ...original, fullName: "Bản 1" }, expected: start.token, actor })
    if (!v1.ok) throw new Error("v1")
    const v2 = await publish(store, universityEntity, { id, data: { ...original, fullName: "Bản 2" }, expected: v1.token, actor })
    if (!v2.ok) throw new Error("v2")

    const state = await loadEditState(db, universityEntity, id)
    expect(state.history.map((r) => r.changedFields)).toEqual([["fullName"], ["fullName"]])
    expect(state.history[0]).toMatchObject({ publishedBy: "Biên tập Minh" })
    const oldest = state.history[1]

    const restored = await restore(store, universityEntity, { id, revisionId: oldest.id, expected: state.token, actor })
    expect(restored).toMatchObject({ ok: true, data: { fullName: "Bản 1" }, draft: { version: 1 } })
    expect((await readCatalog(db)).universities.find((u) => u.id === "dh-sai-gon")?.fullName).toBe("Bản 2")
    const [audit] = await db
      .select()
      .from(s.auditLog)
      .where(and(eq(s.auditLog.entityId, id), eq(s.auditLog.action, "restore")))
    expect(audit).toMatchObject({ actorName: "Biên tập Minh", detail: { revisionId: oldest.id } })

    if (!restored.ok) throw new Error("restore")
    const republished = await publish(store, universityEntity, { id, data: restored.data, expected: restored.token, actor })
    expect(republished).toMatchObject({ ok: true, changedFields: ["fullName"] })
    expect((await readCatalog(db)).universities.find((u) => u.id === "dh-sai-gon")?.fullName).toBe("Bản 1")

    // Revision của mục khác → not-found.
    const other = await idOf(s.universities, "dh-vinh")
    const otherState = await loadEditState(db, universityEntity, other)
    expect(await restore(store, universityEntity, { id: other, revisionId: oldest.id, expected: otherState.token, actor })).toEqual({
      ok: false,
      reason: "not-found",
    })
  })
})
