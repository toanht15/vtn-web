// Khoá học + Đợt qua Nháp / Xuất bản trên Postgres thật (#164): ràng buộc DB có sẵn (một khoá đại diện mỗi
// danh mục, khoá / đợt đang được Nhật ký trỏ tới không xoá được), Ngừng tuyển, ảnh Thư viện ảnh, Xem trước.
// Chạy bằng `pnpm test:db` (docs/db.md).
import { randomBytes, randomUUID } from "node:crypto"

import { and, eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { publish, remove, saveDraft } from "@/lib/admin-kit/publishing/workflow"
import { currentCohort } from "@/lib/course-catalog"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { contentFromFiles } from "@/lib/db/content"
import { runMigrations } from "@/lib/db/migrate"
import { readCatalog } from "@/lib/db/read-content"
import { readRedirects } from "@/lib/db/redirects"
import { readPreviewDrafts } from "@/lib/db/read-drafts"
import * as s from "@/lib/db/schema"
import { seedContent } from "@/lib/db/seed"

import { currentCohortLabel } from "./course-cohort-label"
import { loadEditState } from "./edit-state"
import { courseEntity, listPublishedCourses, referencedCohorts } from "./entities/course"
import { type CourseData, coursePublishSchema, emptyCohort } from "./entities/course-schema"
import { mediaUsageList } from "./media"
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
  const [user] = await db.insert(s.users).values({ name: "Biên tập Lan", email: "lan@example.com", role: "editor" }).returning()
  actor = { id: user.id, name: user.name }
  store = createPublishingStore(db)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

async function courseId(slug: string) {
  const [row] = await db.select({ id: s.courses.id }).from(s.courses).where(eq(s.courses.slug, slug))
  return row.id
}

/** Xuất bản dữ liệu `data` cho khoá `id` (đọc mốc phiên bản hiện tại). */
async function publishCourse(id: string, change: (data: CourseData) => CourseData) {
  const state = await loadEditState(db, courseEntity, id)
  return publish(store, courseEntity, { id, data: change(state.published!), expected: state.token, actor })
}

const catalogCourse = async (slug: string) => (await readCatalog(db)).courses.find((c) => c.slug === slug)

describe("dữ liệu seed qua được validate Xuất bản, đọc ra khớp site", () => {
  it("mọi khoá: publishSchema không đổi gì; Đợt đang tuyển khớp site", async () => {
    const today = "2026-12-17"
    const catalog = await readCatalog(db)
    for (const row of await listPublishedCourses(db)) {
      expect(coursePublishSchema.parse(row.data)).toEqual(row.data)
      const site = catalog.courses.find((c) => c.slug === row.data.slug)!
      expect(currentCohortLabel(row.data.cohorts, today)?.code ?? null).toBe(currentCohort(site, today)?.code ?? null)
    }
  })
})

describe("Khoá học: Lưu nháp → Xuất bản → site đổi", () => {
  it("sửa tên + Markdown + thêm đợt: nháp chưa lên site, Xuất bản thì lên, có revision", async () => {
    const id = await courseId("nghiep-vu-bao-chi")
    const state = await loadEditState(db, courseEntity, id)
    const newCohort = { ...emptyCohort(randomUUID()), code: "K99", startDate: "2099-01-10", registrationDeadline: "2099-01-05", sessionCount: 12, schedule: "Tối 2-4-6" }
    const edited: CourseData = {
      ...state.published!,
      title: "Báo chí – Truyền thông (đã sửa)",
      info: "**Học phí:** 1.000.000đ\n\n- Trực tuyến\n- Có ghi hình",
      cohorts: [...state.published!.cohorts, newCohort],
    }
    expect(await saveDraft(store, courseEntity, { id, data: edited, expected: state.token, actor })).toMatchObject({ ok: true })
    expect((await catalogCourse("nghiep-vu-bao-chi"))?.title).toBe(state.published!.title)

    const draftState = await loadEditState(db, courseEntity, id)
    const result = await publish(store, courseEntity, { id, data: edited, expected: draftState.token, actor })
    expect(result).toMatchObject({ ok: true, changedFields: ["title", "info", "cohorts"] })

    const site = await catalogCourse("nghiep-vu-bao-chi")
    expect(site).toMatchObject({ title: edited.title, info: edited.info })
    expect(site?.cohorts.at(-1)).toEqual({ code: "K99", startDate: "2099-01-10", registrationDeadline: "2099-01-05", sessionCount: 12, schedule: "Tối 2-4-6" })
    expect((await loadEditState(db, courseEntity, id)).published).toEqual(edited)
  })

  it("sửa, đổi thứ tự và đổi mã giữa hai đợt (không vấp unique mã đợt), xoá đợt không ai trỏ tới", async () => {
    const id = await courseId("boi-duong-chuyen-vien")
    const state = await loadEditState(db, courseEntity, id)
    const refs = await referencedCohorts(db, id)
    const [a, b, ...rest] = state.published!.cohorts
    expect(b).toBeDefined()
    const removable = rest.filter((c) => !refs.has(c.id))
    const kept = rest.filter((c) => refs.has(c.id))
    const result = await publishCourse(id, (data) => ({
      ...data,
      cohorts: [{ ...b, code: a.code }, { ...a, code: b.code, schedule: "Lịch mới" }, ...kept],
    }))
    expect(result).toMatchObject({ ok: true })
    const after = (await loadEditState(db, courseEntity, id)).published!.cohorts
    expect(after.map((c) => [c.id, c.code])).toEqual([[b.id, a.code], [a.id, b.code], ...kept.map((c) => [c.id, c.code])])
    for (const cohort of removable) {
      expect(await db.select().from(s.cohorts).where(eq(s.cohorts.id, cohort.id))).toEqual([])
    }
  })

  it("trùng mã đợt → lỗi ở Đợt, không ghi gì", async () => {
    const id = await courseId("boi-duong-chuyen-vien")
    const before = await loadEditState(db, courseEntity, id)
    const result = await publishCourse(id, (data) => ({ ...data, cohorts: data.cohorts.map((c) => ({ ...c, code: "K1" })) }))
    expect(result).toMatchObject({ ok: false, reason: "invalid", errors: { cohorts: expect.stringContaining("trùng") } })
    expect((await loadEditState(db, courseEntity, id)).history.length).toBe(before.history.length)
  })
})

describe("ràng buộc DB có sẵn", () => {
  it("đợt đang được Nhật ký lớp học trỏ tới: Xuất bản xoá đợt đó bị chặn, nói đúng mã đợt", async () => {
    const [entry] = await db.select({ courseId: s.classJournalEntries.courseId, cohortId: s.classJournalEntries.cohortId }).from(s.classJournalEntries).limit(1)
    const state = await loadEditState(db, courseEntity, entry.courseId)
    const target = state.published!.cohorts.find((c) => c.id === entry.cohortId)!
    expect((await referencedCohorts(db, entry.courseId)).get(target.id)?.[0]).toMatch(/^Nhật ký lớp học “/)
    const result = await publish(store, courseEntity, {
      id: entry.courseId,
      data: { ...state.published!, cohorts: state.published!.cohorts.filter((c) => c.id !== target.id) },
      expected: state.token,
      actor,
    })
    expect(result).toMatchObject({ ok: false, reason: "invalid", errors: { cohorts: expect.stringContaining(`đợt ${target.code}`) } })
    expect(await db.select().from(s.cohorts).where(eq(s.cohorts.id, target.id))).toHaveLength(1)
  })

  it("khoá đại diện mới tự gỡ khoá đại diện cũ cùng danh mục", async () => {
    const [old] = await db
      .select({ id: s.courses.id, categoryId: s.courses.categoryId })
      .from(s.courses)
      .where(eq(s.courses.featured, true))
      .limit(1)
    const [other] = await db
      .select({ id: s.courses.id, slug: s.courses.slug })
      .from(s.courses)
      .where(and(eq(s.courses.categoryId, old.categoryId), eq(s.courses.featured, false), eq(s.courses.status, "dang_tuyen")))
      .limit(1)
    expect(other).toBeDefined()
    expect(await publishCourse(other.id, (data) => ({ ...data, featured: true }))).toMatchObject({ ok: true, changedFields: ["featured"] })
    const featured = await db.select({ id: s.courses.id }).from(s.courses).where(and(eq(s.courses.categoryId, old.categoryId), eq(s.courses.featured, true)))
    expect(featured).toEqual([{ id: other.id }])
    // Trả lại như cũ.
    expect(await publishCourse(old.id, (data) => ({ ...data, featured: true }))).toMatchObject({ ok: true })
  })

  it("Ngừng tuyển: khoá rời danh mục (và tìm kiếm, chat, sitemap — cùng `courses`), trang riêng vẫn có", async () => {
    const id = await courseId("boi-duong-chuyen-vien-chinh")
    const [{ slug }] = await db.select({ slug: s.courses.slug }).from(s.courses).where(eq(s.courses.id, id))
    expect(await publishCourse(id, (data) => ({ ...data, status: "ngung_tuyen", featured: false }))).toMatchObject({ ok: true })
    const catalog = await readCatalog(db)
    expect(catalog.courses.some((c) => c.slug === slug)).toBe(false)
    expect(catalog.stoppedCourses.some((c) => c.slug === slug)).toBe(true)
    expect(catalog.courseTitles[slug]).toBeDefined()
    // Ngừng tuyển mà vẫn đánh dấu đại diện → bị chặn trước khi tới DB.
    expect(await publishCourse(id, (data) => ({ ...data, featured: true }))).toMatchObject({ ok: false, errors: { featured: expect.any(String) } })
    expect(await publishCourse(id, (data) => ({ ...data, status: "dang_tuyen" }))).toMatchObject({ ok: true })
    expect((await readCatalog(db)).courses.some((c) => c.slug === slug)).toBe(true)
  })

  it("Xoá: khoá đang được Nhật ký trỏ tới → chặn, liệt kê; khoá mới không ai trỏ tới → xoá được cùng đợt", async () => {
    const [entry] = await db.select({ courseId: s.classJournalEntries.courseId }).from(s.classJournalEntries).limit(1)
    const state = await loadEditState(db, courseEntity, entry.courseId)
    const blocked = await remove(store, courseEntity, { id: entry.courseId, expected: state.token, actor })
    expect(blocked).toMatchObject({ ok: false, reason: "in-use", usages: expect.arrayContaining([expect.objectContaining({ label: expect.stringMatching(/^Nhật ký lớp học/) })]) })

    const template = (await loadEditState(db, courseEntity, await courseId("nghiep-vu-bao-chi"))).published!
    const id = randomUUID()
    const created: CourseData = {
      ...template,
      slug: "khoa-moi-164",
      title: "Khoá mới 164",
      featured: false,
      cohorts: [{ ...emptyCohort(randomUUID()), code: "K1", startDate: "2099-03-01", schedule: "Tối", sessionCount: 10 }],
    }
    expect(await publish(store, courseEntity, { id, data: created, expected: fresh, actor })).toMatchObject({ ok: true })
    expect((await catalogCourse("khoa-moi-164"))?.cohorts).toHaveLength(1)
    const after = await loadEditState(db, courseEntity, id)
    expect(await remove(store, courseEntity, { id, expected: after.token, actor })).toEqual({ ok: true })
    expect(await db.select().from(s.cohorts).where(eq(s.cohorts.courseId, id))).toEqual([])
  })

  it("đổi đường dẫn khoá đã xuất bản → ghi chuyển hướng rút gọn, đổi về thì không tạo vòng (#165)", async () => {
    const id = await courseId("nghiep-vu-bao-chi")
    expect(await publishCourse(id, (data) => ({ ...data, slug: "bao-chi-moi" }))).toMatchObject({ ok: true })
    expect(await catalogCourse("bao-chi-moi")).toBeDefined()
    expect(await readRedirects(db)).toEqual({ "/khoa-hoc/nghiep-vu-bao-chi": "/khoa-hoc/bao-chi-moi" })

    // Đổi lần hai: link đầu tiên đi thẳng tới link cuối.
    expect(await publishCourse(id, (data) => ({ ...data, slug: "bao-chi-2" }))).toMatchObject({ ok: true })
    expect(await readRedirects(db)).toEqual({
      "/khoa-hoc/nghiep-vu-bao-chi": "/khoa-hoc/bao-chi-2",
      "/khoa-hoc/bao-chi-moi": "/khoa-hoc/bao-chi-2",
    })

    // Trùng đường dẫn của khoá khác → lỗi ở ô Đường dẫn, rollback cả chuyển hướng.
    expect(await publishCourse(id, (data) => ({ ...data, slug: "tam-ly-hoc-duong" }))).toMatchObject({
      ok: false,
      errors: { slug: expect.any(String) },
    })
    expect(Object.keys(await readRedirects(db))).toHaveLength(2)

    // Đổi về slug đầu: chuyển hướng đi từ nó bị gỡ, không vòng.
    expect(await publishCourse(id, (data) => ({ ...data, slug: "nghiep-vu-bao-chi" }))).toMatchObject({ ok: true })
    expect(await readRedirects(db)).toEqual({
      "/khoa-hoc/bao-chi-moi": "/khoa-hoc/nghiep-vu-bao-chi",
      "/khoa-hoc/bao-chi-2": "/khoa-hoc/nghiep-vu-bao-chi",
    })
  })

  it("khoá mới lấy lại một đường dẫn cũ → gỡ chuyển hướng đi từ nó; xoá khoá → gỡ chuyển hướng tới nó (#165)", async () => {
    const id = randomUUID()
    const base = (await loadEditState(db, courseEntity, await courseId("nghiep-vu-bao-chi"))).published!
    const created: CourseData = {
      ...base,
      slug: "bao-chi-moi",
      title: "Khoá lấy lại đường dẫn",
      featured: false,
      cohorts: [{ ...emptyCohort(randomUUID()), code: "K1", startDate: "2099-03-01", schedule: "Tối", sessionCount: 10 }],
    }
    expect(await publish(store, courseEntity, { id, data: created, expected: fresh, actor })).toMatchObject({ ok: true })
    expect(await readRedirects(db)).toEqual({ "/khoa-hoc/bao-chi-2": "/khoa-hoc/nghiep-vu-bao-chi" })

    expect(await publishCourse(id, (data) => ({ ...data, slug: "bao-chi-lay-lai" }))).toMatchObject({ ok: true })
    expect(await readRedirects(db)).toMatchObject({ "/khoa-hoc/bao-chi-moi": "/khoa-hoc/bao-chi-lay-lai" })
    const after = await loadEditState(db, courseEntity, id)
    expect(await remove(store, courseEntity, { id, expected: after.token, actor })).toEqual({ ok: true })
    expect(await readRedirects(db)).toEqual({ "/khoa-hoc/bao-chi-2": "/khoa-hoc/nghiep-vu-bao-chi" })
    await db.delete(s.redirects)
  })
})

describe("ảnh từ Thư viện ảnh", () => {
  it("chọn ảnh: site dùng biến thể WebP + alt, ghi vào nơi dùng; bỏ ảnh khi không còn ảnh có sẵn → bắt chọn ảnh", async () => {
    const mediaId = randomUUID()
    await db.insert(s.media).values({
      id: mediaId,
      key: mediaId,
      filename: "lop-hoc.jpg",
      sourceFormat: "jpeg",
      sourceBytes: 1000,
      width: 1600,
      height: 1000,
      variants: [
        { key: `${mediaId}/960w.webp`, width: 960, height: 600, format: "webp", bytes: 10 },
        { key: `${mediaId}/960w.avif`, width: 960, height: 600, format: "avif", bytes: 8 },
        { key: `${mediaId}/1600w.webp`, width: 1600, height: 1000, format: "webp", bytes: 20 },
      ],
    })
    const id = await courseId("nghiep-vu-bao-chi")
    expect(await publishCourse(id, (data) => ({ ...data, image: { mediaId, alt: "Lớp báo chí" } }))).toMatchObject({ ok: true })
    const site = await catalogCourse("nghiep-vu-bao-chi")
    expect(site).toMatchObject({ image: `/media/${mediaId}/960w.webp`, imageAlt: "Lớp báo chí", imageMedia: { width: 1600, height: 1000 } })
    expect((await mediaUsageList(db, mediaId)).map((u) => u.label)).toEqual([expect.stringMatching(/^Khoá học “.+” · Ảnh khoá học$/)])
    expect((await loadEditState(db, courseEntity, id)).published).toMatchObject({ image: { mediaId, alt: "Lớp báo chí" }, imagePath: "" })

    // Bỏ ảnh mà không còn ảnh có sẵn → phải chọn ảnh.
    expect(await publishCourse(id, (data) => ({ ...data, image: null }))).toMatchObject({ ok: false, errors: { image: "Chọn ảnh từ Thư viện ảnh." } })
    // Ảnh đang dùng: DB chặn xoá (FK RESTRICT ở cả courses.image_media_id lẫn media_usages).
    await expect(db.delete(s.media).where(eq(s.media.id, mediaId))).rejects.toThrow()
  })
})

describe("Xem trước: nháp Khoá học + Đợt chồng lên bản đang chạy", () => {
  it("tên, Ngừng tuyển và đợt mới chỉ hiện khi xem trước", async () => {
    const id = await courseId("nghiep-vu-bao-chi")
    const state = await loadEditState(db, courseEntity, id)
    const cohort = { ...emptyCohort(randomUUID()), code: "K777", startDate: "2098-01-01", schedule: "Tối", sessionCount: 3 }
    await saveDraft(store, courseEntity, {
      id,
      data: { ...state.published!, title: "Báo chí (NHÁP)", cohorts: [cohort] },
      expected: state.token,
      actor,
    })
    const live = await catalogCourse("nghiep-vu-bao-chi")
    expect(live?.title).not.toContain("NHÁP")
    const preview = (await readCatalog(db, await readPreviewDrafts(db))).courses.find((c) => c.slug === "nghiep-vu-bao-chi")
    expect(preview).toMatchObject({ title: "Báo chí (NHÁP)", cohorts: [{ code: "K777", startDate: "2098-01-01" }] })
    await db.delete(s.drafts).where(eq(s.drafts.entityType, "course"))
  })
})
