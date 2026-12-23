// Thư viện ảnh trên Postgres thật + lưu trữ local trên thư mục tạm (#162): upload → biến thể trên đĩa + dòng
// `media`; ảnh đang được dùng (media_usages, khoá ngoại RESTRICT) không xoá được và báo đúng nơi dùng.
// Chạy bằng `pnpm test:db` (docs/db.md).
import { randomBytes } from "node:crypto"
import { mkdtemp, readdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import sharp from "sharp"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createLocalStorage, type MediaStorage } from "@/lib/admin-kit/media/storage"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { contentFromFiles } from "@/lib/db/content"
import { runMigrations } from "@/lib/db/migrate"
import * as s from "@/lib/db/schema"
import { seedContent } from "@/lib/db/seed"

import {
  clearMediaUsages,
  countMedia,
  deleteMedia,
  getMedia,
  listMedia,
  MEDIA_TYPE,
  setMediaUsages,
  updateMediaAlt,
  uploadMedia,
} from "./media"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>
let dir: string
let storage: MediaStorage
let actor: { id: string; name: string }

const png = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: { r: 198, g: 226, b: 23 } } }).png().toBuffer()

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
  dir = await mkdtemp(path.join(tmpdir(), "vtn-media-db-"))
  storage = createLocalStorage(dir)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
  if (dir) await rm(dir, { recursive: true, force: true })
})

async function upload(name: string, width = 1920, height = 720) {
  const result = await uploadMedia({ db, storage, file: { name, data: await png(width, height) }, actor })
  if (!result.ok) throw new Error(result.message)
  return result.item
}

describe("upload", () => {
  it("ghi các biến thể lên đĩa và một dòng media, có nhật ký", async () => {
    const item = await upload("headbanner-trang-chu.png")
    expect(item).toMatchObject({ filename: "headbanner-trang-chu.png", width: 1920, height: 720, sourceFormat: "png", usageCount: 0 })
    expect(item.uploadedByName).toBe("Biên tập Minh")
    expect((await readdir(path.join(dir, item.id))).sort()).toEqual(
      ["1440w.avif", "1440w.webp", "1920w.avif", "1920w.webp", "480w.avif", "480w.webp", "960w.avif", "960w.webp"],
    )
    expect(item.variants.find((v) => v.key === `${item.id}/960w.webp`)).toMatchObject({ width: 960, height: 360, format: "webp" })
    const log = await db.select().from(s.auditLog).where(eq(s.auditLog.entityId, item.id))
    expect(log).toMatchObject([{ action: "upload", entityType: MEDIA_TYPE, actorName: "Biên tập Minh" }])
  })

  it("file không phải ảnh: không ghi gì", async () => {
    const before = (await listMedia(db)).total
    const result = await uploadMedia({ db, storage, file: { name: "virus.jpg", data: new TextEncoder().encode("MZ…") }, actor })
    expect(result).toEqual({ ok: false, message: "File này không phải ảnh JPG, PNG, WebP hoặc AVIF." })
    expect((await listMedia(db)).total).toBe(before)
  })

  it("ghi DB lỗi → xoá file vừa ghi", async () => {
    const ghost = { id: crypto.randomUUID(), name: "Không có trong users" }
    await expect(uploadMedia({ db, storage, file: { name: "x.png", data: await png(50, 50) }, actor: ghost })).rejects.toThrow()
    const dirs = await readdir(dir)
    const known = (await db.select({ id: s.media.id }).from(s.media)).map((r) => r.id)
    expect(dirs.filter((d) => !known.includes(d))).toEqual([])
  })
})

describe("tìm và alt mặc định", () => {
  it("tìm theo tên file hoặc alt, không phân biệt hoa thường; % là chữ thường", async () => {
    const item = await upload("anh-vuong.png", 1080, 1080)
    expect(await updateMediaAlt(db, item.id, "  Lớp NVSP khai giảng  ", actor)).toBe(true)
    expect((await getMedia(db, item.id))?.alt).toBe("Lớp NVSP khai giảng")
    expect((await listMedia(db, { query: "nvsp" })).items.map((i) => i.id)).toEqual([item.id])
    expect((await listMedia(db, { query: "ANH-VUONG" })).items.map((i) => i.id)).toEqual([item.id])
    expect((await listMedia(db, { query: "%" })).items).toEqual([])
  })
})

describe("lọc theo tab", () => {
  it("Thiếu mô tả và Chưa dùng: lọc và đếm khớp nhau, cộng dồn với ô tìm", async () => {
    const [plain, described, used] = [await upload("loc-a.png", 90, 90), await upload("loc-b.png", 90, 90), await upload("loc-c.png", 90, 90)]
    await updateMediaAlt(db, described.id, "Có mô tả", actor)
    const entityId = crypto.randomUUID()
    await db.transaction((tx) => setMediaUsages(tx, "headbanner", entityId, { image: used.id, mobileImage: used.id }))

    const ids = async (filter: "tat-ca" | "thieu-mo-ta" | "chua-dung") => {
      const { items, total } = await listMedia(db, { query: "loc-", filter })
      expect(total).toBe(items.length)
      return items.map((item) => item.id).sort()
    }
    expect(await ids("tat-ca")).toEqual([plain.id, described.id, used.id].sort())
    expect(await ids("thieu-mo-ta")).toEqual([plain.id, used.id].sort())
    expect(await ids("chua-dung")).toEqual([plain.id, described.id].sort())
    expect(await countMedia(db, "loc-")).toEqual({ "tat-ca": 3, "thieu-mo-ta": 2, "chua-dung": 2 })
    expect((await countMedia(db))["tat-ca"]).toBe((await listMedia(db)).total)
    await db.transaction((tx) => clearMediaUsages(tx, "headbanner", entityId))
  })
})

describe("xoá ảnh", () => {
  it("ảnh đang dùng bị chặn, báo đúng nơi dùng kèm link; bỏ dùng thì xoá được, file cũng mất", async () => {
    const item = await upload("dang-dung.png", 800, 300)
    const [category] = await db.select().from(s.categories).where(eq(s.categories.slug, "nghiep-vu-su-pham"))
    await db.transaction((tx) => setMediaUsages(tx, "category", category.id, { image: item.id, mobileImage: null }))
    expect((await getMedia(db, item.id))?.usageCount).toBe(1)

    const blocked = await deleteMedia({ db, storage, id: item.id, actor })
    expect(blocked).toEqual({
      ok: false,
      reason: "in-use",
      usages: [{ label: `Danh mục “${category.label}” · image`, href: `/admin/danh-muc/${category.id}` }],
    })
    expect(await getMedia(db, item.id)).not.toBeNull()
    expect(await readdir(path.join(dir, item.id))).toHaveLength(4) // 480 + 800, mỗi cỡ AVIF + WebP

    await db.transaction((tx) => clearMediaUsages(tx, "category", category.id))
    expect(await deleteMedia({ db, storage, id: item.id, actor })).toEqual({ ok: true })
    expect(await getMedia(db, item.id)).toBeNull()
    await expect(readdir(path.join(dir, item.id))).rejects.toThrow()
    expect(await deleteMedia({ db, storage, id: item.id, actor })).toEqual({ ok: false, reason: "not-found" })
  })

  it("DB tự chặn xoá dòng media còn được dùng (khoá ngoại RESTRICT)", async () => {
    const item = await upload("fk.png", 100, 100)
    await db.transaction((tx) => setMediaUsages(tx, "headbanner", crypto.randomUUID(), { image: item.id }))
    await expect(db.delete(s.media).where(eq(s.media.id, item.id))).rejects.toThrow()
  })

  it("không ghi được nơi dùng trỏ tới ảnh không có (Xuất bản với ảnh vừa bị xoá thì rollback)", async () => {
    await expect(
      db.transaction((tx) => setMediaUsages(tx, "category", crypto.randomUUID(), { image: crypto.randomUUID() })),
    ).rejects.toThrow()
  })
})
