// Danh mục khoá học site đọc từ DB (#128). Chạy bằng `pnpm test:db` trên Postgres thật (docs/db.md).
import { randomBytes } from "node:crypto"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { featuredCourse, listedCategories } from "@/lib/course-catalog"
import { getCourseKnowledge } from "@/lib/course-knowledge"
import { buildSearchIndex, searchSite } from "@/lib/site-search"

import { createDb, databaseUrlFromEnv, type Db } from "./client"
import { contentFromFiles } from "./content"
import { runMigrations } from "./migrate"
import { readCatalog } from "./read-content"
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

async function setStatus(slug: string, status: "dang_tuyen" | "ngung_tuyen", featured?: boolean) {
  await db
    .update(s.courses)
    .set({ status, ...(featured === undefined ? {} : { featured }) })
    .where(eq(s.courses.slug, slug))
}

/** Đúng những gì site dựng từ danh mục: thanh danh mục, Ô tìm kiếm, tri thức Trợ lý. */
async function siteViews() {
  const catalog = await readCatalog(db)
  const index = buildSearchIndex({ courses: catalog.courses, posts: [], blogCategories: [] })
  return {
    catalog,
    index,
    knowledge: getCourseKnowledge(catalog, "2026-12-23"),
    featured: (categoryId: string) => featuredCourse(categoryId, catalog.courses)?.slug ?? null,
  }
}

describe("readCatalog — DB vừa seed", () => {
  it("trả đúng Khoá học, Đợt, Danh mục, Trường như lib/data (giao diện không đổi)", async () => {
    const catalog = await readCatalog(db)
    expect(catalog.categories).toEqual(files.categories)
    expect(catalog.universities).toEqual(files.universities)
    expect(catalog.courses).toEqual(files.courses)
    expect(catalog.stoppedCourses).toEqual([])
    expect(catalog.courseTitles).toEqual(Object.fromEntries(files.courses.map((c) => [c.slug, c.title])))
  })

  it("Khoá đại diện của từng danh mục giữ nguyên", async () => {
    const { featured } = await siteViews()
    for (const category of listedCategories(files.categories)) {
      expect(featured(category.id)).toBe(featuredCourse(category.id, files.courses)?.slug ?? null)
    }
  })
})

describe("Ngừng tuyển (D18, CONTEXT.md)", () => {
  const slug = "tieng-anh-chung-chi-b1-b2"
  const title = files.courses.find((c) => c.slug === slug)!.title

  it("khoá ngừng tuyển rời danh mục, Ô tìm kiếm và Trợ lý; tên khoá vẫn còn cho nhật ký", async () => {
    await setStatus(slug, "ngung_tuyen")
    try {
      const { catalog, index, knowledge } = await siteViews()
      expect(catalog.courses.map((c) => c.slug)).not.toContain(slug)
      expect(catalog.courses).toHaveLength(files.courses.length - 1)
      expect(index.courses.map((c) => c.slug)).not.toContain(slug)
      expect(searchSite("Tiếng Anh B2", index).courses.map((c) => c.slug)).not.toContain(slug)
      expect(knowledge).not.toContain(title)
      expect(catalog.courseTitles[slug]).toBe(title)
      // Trang riêng /khoa-hoc/[slug] vẫn mở được, với đủ nội dung khoá (ADR-0011).
      expect(catalog.stoppedCourses).toEqual([files.courses.find((c) => c.slug === slug)])
    } finally {
      await setStatus(slug, "dang_tuyen")
    }
    const { catalog, index, knowledge } = await siteViews()
    expect(catalog.courses.map((c) => c.slug)).toContain(slug)
    expect(catalog.stoppedCourses).toEqual([])
    expect(index.courses.map((c) => c.slug)).toContain(slug)
    expect(knowledge).toContain(title)
  })

  it("khoá đại diện phải bỏ đại diện mới ngừng tuyển được; danh mục chuyển sang khoá đang tuyển kế tiếp", async () => {
    const featuredSlug = "tam-ly-hoc-duong"
    const category = files.courses.find((c) => c.slug === featuredSlug)!.categoryId
    const next = files.courses.find((c) => c.categoryId === category && c.slug !== featuredSlug)!.slug

    // CHECK courses_featured_not_ngung_tuyen: không để danh mục trỏ vào khoá đã ngừng tuyển.
    await expect(setStatus(featuredSlug, "ngung_tuyen")).rejects.toThrow()

    await setStatus(featuredSlug, "ngung_tuyen", false)
    try {
      const { catalog, featured } = await siteViews()
      expect(featured(category)).toBe(next)
      // Nhật ký lớp học trỏ tới khoá này vẫn ghi được tên khoá.
      expect(files.classJournal.some((e) => e.courseSlug === featuredSlug)).toBe(true)
      expect(catalog.courseTitles[featuredSlug]).toBeDefined()
    } finally {
      await setStatus(featuredSlug, "dang_tuyen", true)
    }
    expect((await siteViews()).featured(category)).toBe(featuredSlug)
  })
})
