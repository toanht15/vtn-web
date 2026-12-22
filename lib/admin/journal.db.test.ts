// Nhật ký lớp học (+ bộ ảnh) và Cảm nhận học viên qua Nháp / Xuất bản trên Postgres thật (#167): đợt phải thuộc
// khoá đã chọn (FK ghép), bộ ảnh đúng thứ tự + nơi dùng ảnh, cảm nhận chưa đồng ý không Xuất bản được (schema +
// CHECK), Xem trước. Chạy bằng `pnpm test:db` (docs/db.md).
import { randomBytes, randomUUID } from "node:crypto"

import { eq, ne } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { publish, remove, saveDraft } from "@/lib/admin-kit/publishing/workflow"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { contentFromFiles } from "@/lib/db/content"
import { runMigrations } from "@/lib/db/migrate"
import { readClassJournal } from "@/lib/db/read-content"
import { readPreviewDrafts } from "@/lib/db/read-drafts"
import { readRedirects } from "@/lib/db/redirects"
import * as s from "@/lib/db/schema"
import { seedContent } from "@/lib/db/seed"

import { loadEditState } from "./edit-state"
import { courseCohortOptions, journalEntity, listPublishedJournal } from "./entities/journal"
import { EMPTY_JOURNAL, type JournalData, journalPublishSchema } from "./entities/journal-schema"
import { listPublishedReviews, reviewEntity } from "./entities/review"
import { CONSENT_MISSING, EMPTY_REVIEW, type ReviewData, reviewPublishSchema } from "./entities/review-schema"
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

async function addMedia(filename: string) {
  const id = randomUUID()
  await db.insert(s.media).values({
    id,
    key: id,
    filename,
    sourceFormat: "jpeg",
    sourceBytes: 1000,
    width: 1600,
    height: 1000,
    variants: [
      { key: `${id}/960w.webp`, width: 960, height: 600, format: "webp", bytes: 10 },
      { key: `${id}/1440w.webp`, width: 1440, height: 900, format: "webp", bytes: 20 },
      { key: `${id}/1440w.avif`, width: 1440, height: 900, format: "avif", bytes: 15 },
    ],
  })
  return id
}

/** Hai khoá khác nhau, mỗi khoá một đợt. */
async function twoCourses() {
  const options = await courseCohortOptions(db)
  const [a, b] = options.filter((course) => course.cohorts.length)
  return { a, b, cohortA: a.cohorts[0], cohortB: b.cohorts[0] }
}

async function newJournal(change: Partial<JournalData> = {}): Promise<{ id: string; data: JournalData }> {
  const { a, cohortA } = await twoCourses()
  const photo = await addMedia(`lop-${randomBytes(3).toString("hex")}.jpg`)
  const data: JournalData = {
    ...EMPTY_JOURNAL,
    slug: `khai-giang-test-${randomBytes(3).toString("hex")}`,
    title: "Khai giảng lớp thử",
    type: "Khai giảng",
    courseId: a.id,
    cohortId: cohortA.id,
    date: "2026-12-01",
    place: "Hà Nội",
    mode: "Trực tuyến qua Google Meet",
    students: 30,
    certificate: "Trường ĐH Thử",
    body: "Đoạn một.\n\nĐoạn hai.",
    photos: [{ mediaId: photo, alt: "Học viên lớp thử" }],
    ...change,
  }
  return { id: randomUUID(), data }
}

const siteEntry = async (slug: string) => (await readClassJournal(db)).classJournal.find((entry) => entry.slug === slug)

describe("dữ liệu seed qua được validate Xuất bản", () => {
  it("mọi nhật ký và cảm nhận seed: publishSchema không đổi gì", async () => {
    const journal = await listPublishedJournal(db)
    expect(journal.length).toBeGreaterThan(0)
    for (const row of journal) expect(journalPublishSchema.parse(row.data)).toEqual(row.data)
    const reviews = await listPublishedReviews(db)
    expect(reviews.length).toBeGreaterThan(0)
    for (const row of reviews) expect(reviewPublishSchema.parse(row.data)).toEqual(row.data)
  })
})

describe("Nhật ký lớp học: Xuất bản", () => {
  it("nhật ký mới + bộ ảnh: site hiện đúng thứ tự ảnh; đổi thứ tự rồi Xuất bản lại → thứ tự mới; nơi dùng ảnh", async () => {
    const { id, data } = await newJournal()
    const second = await addMedia("lop-thu-hai.jpg")
    const third = await addMedia("lop-thu-ba.jpg")
    const photos = [...data.photos, { mediaId: second, alt: "Ảnh thứ hai" }, { mediaId: third, alt: "Ảnh thứ ba" }]
    expect(await publish(store, journalEntity, { id, data: { ...data, photos }, expected: fresh, actor })).toMatchObject({ ok: true })

    const keyOf = (src: string) => /\/media\/([^/]+)\/1440w\.webp$/.exec(src)?.[1]
    expect((await siteEntry(data.slug))?.photos.map(keyOf)).toEqual(photos.map((p) => ("mediaId" in p ? p.mediaId : null)))

    const reordered = [photos[2], photos[0], photos[1]]
    const state = await loadEditState(db, journalEntity, id)
    expect(await publish(store, journalEntity, { id, data: { ...data, photos: reordered }, expected: state.token, actor })).toMatchObject({
      ok: true,
      changedFields: ["photos"],
    })
    expect((await siteEntry(data.slug))?.photos.map(keyOf)).toEqual(reordered.map((p) => ("mediaId" in p ? p.mediaId : null)))
    expect((await loadEditState(db, journalEntity, id)).published?.photos).toEqual(reordered)

    // Thư viện ảnh: "Nhật ký lớp học “…” · Ảnh 1 của bộ ảnh"; ảnh đang dùng không xoá được (FK RESTRICT).
    expect(await mediaUsageList(db, second)).toEqual([
      { label: `Nhật ký lớp học “${data.title}” · Ảnh 3 của bộ ảnh`, href: `/admin/lop-hoc-thuc-te/${id}` },
    ])
    await expect(db.delete(s.media).where(eq(s.media.id, second))).rejects.toThrow()

    // Nhật ký đã lên site không xoá được (D18) — chỉ Gỡ xuống.
    const latest = await loadEditState(db, journalEntity, id)
    await expect(remove(store, journalEntity, { id, expected: latest.token, actor })).rejects.toThrow()
    expect(await siteEntry(data.slug)).toBeDefined()
  })

  it("alt riêng từng ảnh lên site; ảnh seed để trống alt → site dùng alt mặc định", async () => {
    const { id, data } = await newJournal()
    const second = await addMedia("alt-thu-hai.jpg")
    const photos = [...data.photos, { path: "/class/seed.webp", alt: "" }, { mediaId: second, alt: "  Cả lớp chụp ảnh  " }]
    expect(await publish(store, journalEntity, { id, data: { ...data, photos }, expected: fresh, actor })).toMatchObject({ ok: true })
    expect((await siteEntry(data.slug))?.photoAlts).toEqual(["Học viên lớp thử", "", "Cả lớp chụp ảnh"])
    expect((await loadEditState(db, journalEntity, id)).published?.photos[2]).toEqual({ mediaId: second, alt: "Cả lớp chụp ảnh" })

    // Thiếu alt ở ảnh Thư viện → lỗi ở đúng ảnh, không ghi gì; DB cũng chặn (CHECK).
    const state = await loadEditState(db, journalEntity, id)
    const missing = photos.map((p, i) => (i === 2 ? { ...p, alt: " " } : p))
    expect(await publish(store, journalEntity, { id, data: { ...data, photos: missing }, expected: state.token, actor })).toMatchObject({
      ok: false,
      errors: { "photos.2.alt": expect.stringContaining("alt") },
    })
    await expect(db.update(s.classJournalPhotos).set({ alt: "" }).where(eq(s.classJournalPhotos.mediaId, second))).rejects.toMatchObject({
      cause: { constraint_name: "class_journal_photos_media_alt" },
    })
  })

  it("Gỡ xuống: nhật ký rời site, dữ liệu còn nguyên; Hiện lại thì về đúng link cũ", async () => {
    const { id, data } = await newJournal()
    expect(await publish(store, journalEntity, { id, data, expected: fresh, actor })).toMatchObject({ ok: true })
    expect(await siteEntry(data.slug)).toBeDefined()

    const state = await loadEditState(db, journalEntity, id)
    expect(await publish(store, journalEntity, { id, data: { ...data, status: "go_xuong" }, expected: state.token, actor })).toMatchObject({
      ok: true,
      changedFields: ["status"],
    })
    expect(await siteEntry(data.slug)).toBeUndefined()
    expect((await listPublishedJournal(db)).find((row) => row.id === id)?.data).toMatchObject({ title: data.title, status: "go_xuong" })
    expect(await mediaUsageList(db, (data.photos[0] as { mediaId: string }).mediaId)).toHaveLength(1)

    const hidden = await loadEditState(db, journalEntity, id)
    expect(await publish(store, journalEntity, { id, data: { ...data, status: "dang_hien" }, expected: hidden.token, actor })).toMatchObject({ ok: true })
    expect(await siteEntry(data.slug)).toMatchObject({ title: data.title })
  })

  it("đổi đường dẫn đã Xuất bản → link cũ chuyển sang link mới (rút gọn khi đổi lần hai)", async () => {
    await db.delete(s.redirects)
    const { id, data } = await newJournal({ slug: "nhat-ky-197" })
    expect(await publish(store, journalEntity, { id, data, expected: fresh, actor })).toMatchObject({ ok: true })
    expect(await readRedirects(db)).toEqual({})

    const publishSlug = async (slug: string) => {
      const state = await loadEditState(db, journalEntity, id)
      return publish(store, journalEntity, { id, data: { ...state.published!, slug }, expected: state.token, actor })
    }
    expect(await publishSlug("nhat-ky-197-moi")).toMatchObject({ ok: true, changedFields: ["slug"] })
    expect(await readRedirects(db)).toEqual({ "/lop-hoc-thuc-te/nhat-ky-197": "/lop-hoc-thuc-te/nhat-ky-197-moi" })
    expect(await siteEntry("nhat-ky-197-moi")).toBeDefined()
    expect(await publishSlug("nhat-ky-197-cuoi")).toMatchObject({ ok: true })
    expect(await readRedirects(db)).toEqual({
      "/lop-hoc-thuc-te/nhat-ky-197": "/lop-hoc-thuc-te/nhat-ky-197-cuoi",
      "/lop-hoc-thuc-te/nhat-ky-197-moi": "/lop-hoc-thuc-te/nhat-ky-197-cuoi",
    })
    await db.delete(s.redirects)
  })

  it("đợt không thuộc khoá đã chọn → lỗi ở ô Đợt (khoá ngoại ghép), không ghi gì", async () => {
    const { b, cohortA } = await twoCourses()
    const { id, data } = await newJournal()
    const result = await publish(store, journalEntity, { id, data: { ...data, courseId: b.id, cohortId: cohortA.id }, expected: fresh, actor })
    expect(result).toMatchObject({ ok: false, reason: "invalid", errors: { cohortId: expect.stringContaining("không thuộc khoá") } })
    expect(await siteEntry(data.slug)).toBeUndefined()
  })

  it("ảnh seed (ảnh tĩnh) giữ nguyên khi chỉ đổi tiêu đề; không có ảnh → không Xuất bản được", async () => {
    const [row] = await listPublishedJournal(db)
    const state = await loadEditState(db, journalEntity, row.id)
    expect(state.published!.photos.every((p) => "path" in p)).toBe(true)
    const ok = await publish(store, journalEntity, { id: row.id, data: { ...state.published!, title: "Tiêu đề mới" }, expected: state.token, actor })
    expect(ok).toMatchObject({ ok: true, changedFields: ["title"] })
    expect((await siteEntry(row.data.slug))?.photos).toEqual(row.data.photos.map((p) => ("path" in p ? p.path : "")))

    const next = await loadEditState(db, journalEntity, row.id)
    expect(await publish(store, journalEntity, { id: row.id, data: { ...next.published!, photos: [] }, expected: next.token, actor })).toMatchObject({
      ok: false,
      errors: { photos: "Chọn ít nhất một ảnh từ Thư viện ảnh." },
    })
  })
})

describe("Cảm nhận học viên: phải có đồng ý mới Xuất bản", () => {
  it("chưa tick đồng ý: Lưu nháp được, Xuất bản bị từ chối; tick rồi thì lên site", async () => {
    const { a, cohortA } = await twoCourses()
    const id = randomUUID()
    const data: ReviewData = { ...EMPTY_REVIEW, name: "Anh T.V.K", job: "Kế toán", courseId: a.id, cohortId: cohortA.id, date: "2026-12-02", text: "Học rất thực tế." }
    expect(await saveDraft(store, reviewEntity, { id, data, expected: fresh, actor })).toMatchObject({ ok: true })
    const draftState = await loadEditState(db, reviewEntity, id)
    expect(await publish(store, reviewEntity, { id, data, expected: draftState.token, actor })).toMatchObject({
      ok: false,
      errors: { consent: CONSENT_MISSING },
    })
    expect((await readClassJournal(db)).studentReviews.some((r) => r.name === data.name)).toBe(false)

    expect(await publish(store, reviewEntity, { id, data: { ...data, consent: true }, expected: draftState.token, actor })).toMatchObject({ ok: true })
    expect((await readClassJournal(db)).studentReviews.find((r) => r.name === data.name)).toMatchObject({ consent: true, text: data.text })
  })

  it("DB cũng chặn: không ghi được cảm nhận consent = false (CHECK)", async () => {
    const { a, cohortA } = await twoCourses()
    await expect(
      db.insert(s.studentReviews).values({ name: "X", job: "Y", courseId: a.id, cohortId: cohortA.id, date: "2026-01-01", text: "Z", consent: false, position: 99 }),
    ).rejects.toMatchObject({ cause: { constraint_name: "student_reviews_consent_given" } })
  })

  it("đợt không thuộc khoá → lỗi ở ô Đợt", async () => {
    const { b, cohortA } = await twoCourses()
    const data: ReviewData = { name: "Chị A", job: "GV", courseId: b.id, cohortId: cohortA.id, date: "2026-12-02", text: "Tốt.", consent: true }
    expect(await publish(store, reviewEntity, { id: randomUUID(), data, expected: fresh, actor })).toMatchObject({
      ok: false,
      errors: { cohortId: expect.stringContaining("không thuộc khoá") },
    })
  })
})

describe("Xem trước: nháp Nhật ký / Cảm nhận chồng lên bản đang chạy", () => {
  it("nhật ký mới + đổi thứ tự ảnh chỉ hiện khi xem trước; cảm nhận chưa đồng ý không hiện", async () => {
    const { id, data } = await newJournal()
    const extra = await addMedia("xem-truoc.jpg")
    const photos = [{ mediaId: extra, alt: "Ảnh xem trước" }, ...data.photos]
    await saveDraft(store, journalEntity, { id, data: { ...data, photos }, expected: { draftVersion: null, revisionId: null }, actor })

    const { a, cohortA } = await twoCourses()
    const unconsented: ReviewData = { name: "Chị Nháp", job: "GV", courseId: a.id, cohortId: cohortA.id, date: "2026-12-03", text: "Nháp.", consent: false }
    await saveDraft(store, reviewEntity, { id: randomUUID(), data: unconsented, expected: fresh, actor })
    const consented = { ...unconsented, name: "Anh Đã Đồng Ý", consent: true }
    await saveDraft(store, reviewEntity, { id: randomUUID(), data: consented, expected: fresh, actor })
    // Nháp trỏ đợt của khoá khác → bỏ qua khi xem trước (không làm vỡ trang).
    const [other] = await db.select({ id: s.courses.id }).from(s.courses).where(ne(s.courses.id, a.id)).limit(1)
    await saveDraft(store, journalEntity, {
      id: randomUUID(),
      data: { ...data, slug: `${data.slug}-sai-dot`, courseId: other.id, photos: [] },
      expected: fresh,
      actor,
    })

    expect(await siteEntry(data.slug)).toBeUndefined()
    const preview = await readClassJournal(db, await readPreviewDrafts(db))
    const entry = preview.classJournal.find((e) => e.slug === data.slug)
    expect(entry?.photos.map((src) => /\/media\/([^/]+)\//.exec(src)?.[1])).toEqual(photos.map((p) => ("mediaId" in p ? p.mediaId : null)))
    expect(entry?.photoAlts).toEqual(["Ảnh xem trước", "Học viên lớp thử"])
    expect(preview.classJournal.some((e) => e.slug === `${data.slug}-sai-dot`)).toBe(false)
    expect(preview.studentReviews.map((r) => r.name)).toContain(consented.name)
    expect(preview.studentReviews.map((r) => r.name)).not.toContain(unconsented.name)
  })
})
