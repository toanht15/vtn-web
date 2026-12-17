// Màn Banner (#168) trên Postgres thật: Headbanner từng trang + Banner nghề nghiệp qua Nháp / Xuất bản, ảnh từ
// Thư viện ảnh (media_usages, khoá ngoại), Xem trước (nháp chồng lên trong readBanners). Chạy bằng `pnpm test:db`.
import { randomBytes } from "node:crypto"

import { and, eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { publish, saveDraft } from "@/lib/admin-kit/publishing/workflow"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { contentFromFiles } from "@/lib/db/content"
import { runMigrations } from "@/lib/db/migrate"
import { readBanners } from "@/lib/db/read-content"
import { readPreviewDrafts } from "@/lib/db/read-drafts"
import * as s from "@/lib/db/schema"
import { seedContent } from "@/lib/db/seed"

import { loadEditState } from "./edit-state"
import { careerBannerEntity, getCareerBannerRow } from "./entities/career-banner"
import { careerBannerPublishSchema } from "./entities/career-banner-schema"
import { headbannerEntity, listPublishedHeadbanners } from "./entities/headbanner"
import { headbannerPublishSchema } from "./entities/headbanner-schema"
import { mediaUsageList } from "./media"
import { createPublishingStore } from "./publishing-store"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`
const files = contentFromFiles()

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>
let store: ReturnType<typeof createPublishingStore>
let actor: { id: string; name: string }

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
  await seedContent(db, files)
  const [user] = await db.insert(s.users).values({ name: "Biên tập Lan", email: "lan@example.com", role: "editor" }).returning()
  actor = { id: user.id, name: user.name }
  store = createPublishingStore(db)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

async function headbannerId(page: string) {
  const row = (await listPublishedHeadbanners(db)).find((r) => r.info.page === page)
  if (!row) throw new Error(`Không thấy Headbanner ${page}`)
  return row.id
}

/** Một ảnh trong Thư viện ảnh (không qua sharp: chỉ cần dòng `media`). */
async function insertMedia(width: number, height: number) {
  const id = crypto.randomUUID()
  await db.insert(s.media).values({
    id,
    key: id,
    filename: `anh-${width}x${height}.png`,
    sourceFormat: "png",
    sourceBytes: 1000,
    width,
    height,
    variants: [
      { key: `${id}/480w.webp`, width: 480, height: Math.round((480 * height) / width), format: "webp", bytes: 10 },
      { key: `${id}/480w.avif`, width: 480, height: Math.round((480 * height) / width), format: "avif", bytes: 10 },
    ],
  })
  return id
}

describe("dữ liệu seed và validate Xuất bản", () => {
  it("mọi trang có dòng trong headbanner_pages (migration + seed), đúng <h1> ẩn", async () => {
    const rows = await listPublishedHeadbanners(db)
    expect(rows.map((r) => r.info.page)).toEqual(["home", "khoa-hoc", "blog", "lien-he", "lop-hoc-thuc-te"])
    expect((await readBanners(db)).headbannerTitles).toEqual(files.headbannerTitles)
  })

  it("trang có alt đủ thì qua validate Xuất bản không đổi gì; Banner nghề nghiệp cũng vậy", async () => {
    for (const page of ["home", "khoa-hoc", "blog"]) {
      const data = await headbannerEntity.readPublished(db, await headbannerId(page))
      expect(headbannerPublishSchema.parse(data)).toEqual(data)
    }
    const career = await getCareerBannerRow(db)
    expect(careerBannerPublishSchema.parse(career!.data)).toEqual(career!.data)
  })

  it("seed Liên hệ có ảnh trang trí alt rỗng → lần Xuất bản đầu bắt điền alt", async () => {
    const data = await headbannerEntity.readPublished(db, await headbannerId("lien-he"))
    const parsed = headbannerPublishSchema.safeParse(data)
    expect(parsed.success).toBe(false)
    expect(parsed.error?.issues.map((i) => i.path.join("."))).toEqual(["slides.0.alt"])
  })
})

describe("Headbanner: ảnh Thư viện → Xuất bản → site; nơi dùng ảnh; Xem trước", () => {
  it("thêm slide bằng ảnh Thư viện, đứng đầu; site vẽ được; ảnh không xoá được; bỏ slide thì hết dùng", async () => {
    const id = await headbannerId("home")
    const desktop = await insertMedia(1920, 720)
    const mobile = await insertMedia(1200, 1200)
    const state = await loadEditState(db, headbannerEntity, id)
    const current = state.published!
    const data = {
      ...current,
      slides: [
        { key: "slide-moi", image: { mediaId: desktop }, mobileImage: { mediaId: mobile }, alt: "Khai giảng tháng 1", href: "/khoa-hoc" },
        ...current.slides,
      ],
    }
    const result = await publish(store, headbannerEntity, { id, data, expected: state.token, actor })
    expect(result).toMatchObject({ ok: true, changedFields: ["slides"] })

    const slides = (await readBanners(db)).headbannerSlides.home
    expect(slides.map((slide) => slide.id)).toEqual(["slide-moi", ...files.headbannerSlides.home.map((slide) => slide.id)])
    expect(slides[0]).toMatchObject({
      alt: "Khai giảng tháng 1",
      href: "/khoa-hoc",
      image: { width: 1920, height: 720, variants: expect.arrayContaining([expect.objectContaining({ key: `${desktop}/480w.avif` })]) },
      mobileImage: { width: 1200, height: 1200 },
    })
    // Slide seed vẫn là ảnh tĩnh trong public/.
    expect(slides[1].image).toBe(files.headbannerSlides.home[0].image)

    expect(await mediaUsageList(db, mobile)).toEqual([{ label: "Headbanner · Trang chủ · Slide 1 · Ảnh điện thoại", href: `/admin/banner/${id}` }])
    await expect(db.delete(s.media).where(eq(s.media.id, desktop))).rejects.toThrow()

    const again = await loadEditState(db, headbannerEntity, id)
    const back = await publish(store, headbannerEntity, { id, data: { ...again.published!, slides: current.slides }, expected: again.token, actor })
    expect(back.ok).toBe(true)
    expect(await db.select().from(s.mediaUsages).where(and(eq(s.mediaUsages.entityType, "headbanner"), eq(s.mediaUsages.entityId, id)))).toEqual([])
    expect((await readBanners(db)).headbannerSlides.home).toEqual(files.headbannerSlides.home)
  })

  it("Xuất bản nháp trỏ tới ảnh vừa bị xoá → rollback, báo lỗi theo trường", async () => {
    const id = await headbannerId("khoa-hoc")
    const state = await loadEditState(db, headbannerEntity, id)
    const gone = crypto.randomUUID()
    const data = { ...state.published!, slides: [{ ...state.published!.slides[0], image: { mediaId: gone } }] }
    const result = await publish(store, headbannerEntity, { id, data, expected: state.token, actor })
    expect(result).toMatchObject({ ok: false, reason: "invalid", errors: { slides: expect.stringContaining("bị xoá") } })
    expect((await readBanners(db)).headbannerSlides["khoa-hoc"]).toEqual(files.headbannerSlides["khoa-hoc"])
  })

  it("Xem trước: nháp chồng lên bản đang chạy; khách vẫn thấy bản cũ", async () => {
    const id = await headbannerId("blog")
    const state = await loadEditState(db, headbannerEntity, id)
    const draft = { ...state.published!, slides: [{ ...state.published!.slides[0], alt: "Alt nháp" }, { key: "chua-co-anh", image: null, mobileImage: null, alt: "", href: "" }] }
    expect(await saveDraft(store, headbannerEntity, { id, data: draft, expected: state.token, actor })).toMatchObject({ ok: true })

    const preview = await readBanners(db, await readPreviewDrafts(db))
    // Slide chưa có ảnh máy tính chưa đủ để hiện → bỏ qua.
    expect(preview.headbannerSlides.blog).toEqual([{ ...files.headbannerSlides.blog[0], alt: "Alt nháp" }])
    expect((await readBanners(db)).headbannerSlides.blog).toEqual(files.headbannerSlides.blog)
  })
})

describe("Banner nghề nghiệp", () => {
  it("đổi sang Chỉ hình: trường của chế độ kia bị bỏ (CHECK của DB), site đọc đúng; đổi lại được", async () => {
    const row = (await getCareerBannerRow(db))!
    const state = await loadEditState(db, careerBannerEntity, row.id)
    const image = { ...state.published!, mode: "image" as const, alt: "Đừng để thiếu chứng chỉ" }
    const result = await publish(store, careerBannerEntity, { id: row.id, data: image, expected: state.token, actor })
    expect(result).toMatchObject({ ok: true, data: { mode: "image", label: "", title: "", alt: "Đừng để thiếu chứng chỉ" } })
    expect((await readBanners(db)).careerBanner).toEqual({
      mode: "image",
      href: files.careerBanner.href,
      image: files.careerBanner.image,
      mobileImage: files.careerBanner.mobileImage,
      alt: "Đừng để thiếu chứng chỉ",
    })

    const again = await loadEditState(db, careerBannerEntity, row.id)
    const text = { ...row.data, titleScale: 120 }
    expect(await publish(store, careerBannerEntity, { id: row.id, data: text, expected: again.token, actor })).toMatchObject({ ok: true })
    expect((await readBanners(db)).careerBanner).toEqual({ ...files.careerBanner, titleScale: 120 })
  })
})
