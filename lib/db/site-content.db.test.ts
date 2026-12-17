// Bài viết, Lớp học thực tế, banner, cài đặt site, pháp lý mà site đọc từ DB (#129).
// Chạy bằng `pnpm test:db` trên Postgres thật (docs/db.md).
import { randomBytes } from "node:crypto"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createDb, databaseUrlFromEnv, type Db } from "./client"
import { contentFromFiles } from "./content"
import { runMigrations } from "./migrate"
import { readBanners, readBlog, readClassJournal, readLegalDocuments, readSiteSettings } from "./read-content"
import * as s from "./schema"
import { seedContent } from "./seed"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>

const files = contentFromFiles()

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
  await seedContent(db, files)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

describe("hàm đọc của site — DB vừa seed khớp lib/data (giao diện không đổi)", () => {
  it("readBlog", async () => {
    expect(await readBlog(db)).toEqual({ blogCategories: files.blogCategories, blogPosts: files.blogPosts })
  })

  it("readClassJournal", async () => {
    expect(await readClassJournal(db)).toEqual({
      classJournal: files.classJournal,
      studentReviews: files.studentReviews,
      classProfileStats: files.classProfileStats,
    })
  })

  it("readBanners", async () => {
    expect(await readBanners(db)).toEqual({
      headbannerSlides: files.headbannerSlides,
      headbannerTitles: files.headbannerTitles,
      careerBanner: files.careerBanner,
    })
  })

  it("readSiteSettings", async () => {
    expect(await readSiteSettings(db)).toEqual({
      companyInfo: files.companyInfo,
      socialLinks: files.socialLinks,
      faqs: files.faqs,
      partnerBadges: files.partnerBadges,
    })
  })

  it("readLegalDocuments", async () => {
    expect(await readLegalDocuments(db)).toEqual(files.legalDocuments)
  })
})

describe("site đọc DB, không đọc file", () => {
  it("sửa bài viết trong DB thì readBlog trả bản mới", async () => {
    const slug = files.blogPosts[0].slug
    await db.update(s.blogPosts).set({ title: "Tiêu đề sửa trong DB" }).where(eq(s.blogPosts.slug, slug))
    try {
      const { blogPosts } = await readBlog(db)
      expect(blogPosts.find((p) => p.slug === slug)?.title).toBe("Tiêu đề sửa trong DB")
    } finally {
      await db.update(s.blogPosts).set({ title: files.blogPosts[0].title }).where(eq(s.blogPosts.slug, slug))
    }
  })

  it("nhật ký của khoá Ngừng tuyển vẫn đọc được (trỏ bằng slug khoá)", async () => {
    const entry = files.classJournal[0]
    await db.update(s.courses).set({ status: "ngung_tuyen", featured: false }).where(eq(s.courses.slug, entry.courseSlug))
    try {
      const { classJournal } = await readClassJournal(db)
      expect(classJournal.find((e) => e.slug === entry.slug)).toEqual(entry)
    } finally {
      await db.update(s.courses).set({ status: "dang_tuyen" }).where(eq(s.courses.slug, entry.courseSlug))
      await seedContent(db, files) // trả lại `featured` như file
    }
  })
})
