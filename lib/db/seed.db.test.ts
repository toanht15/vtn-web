// Chạy bằng `pnpm test:db` trên Postgres thật (xem vitest.db.config.ts, docs/db.md).
import { randomBytes } from "node:crypto"

import { and, count, eq, sql, TransactionRollbackError } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createDb, databaseUrlFromEnv, type Db } from "./client"
import { contentFromFiles, type ContentSnapshot } from "./content"
import { runMigrations } from "./migrate"
import { readContent } from "./read-content"
import * as s from "./schema"
import { seedContent } from "./seed"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>

beforeAll(async () => {
  // Database tạm, trống hoàn toàn: migration được thử trên DB mới tinh như lúc dựng staging/production.
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

/** Lỗi Postgres mà drizzle bọc trong DrizzleQueryError (`cause`). */
async function pgError(promise: Promise<unknown>): Promise<{ code?: string; constraint_name?: string }> {
  try {
    await promise
  } catch (error) {
    const e = error as { cause?: unknown }
    return (e.cause ?? error) as { code?: string; constraint_name?: string }
  }
  throw new Error("Câu lệnh lẽ ra phải bị DB từ chối nhưng đã chạy được")
}

async function tableCounts() {
  const tables = {
    categories: s.categories,
    universities: s.universities,
    courses: s.courses,
    cohorts: s.cohorts,
    blogCategories: s.blogCategories,
    blogPosts: s.blogPosts,
    hashtags: s.hashtags,
    blogPostHashtags: s.blogPostHashtags,
    classJournalEntries: s.classJournalEntries,
    classJournalPhotos: s.classJournalPhotos,
    studentReviews: s.studentReviews,
    classProfileStats: s.classProfileStats,
    headbannerPages: s.headbannerPages,
    headbannerSlides: s.headbannerSlides,
    careerBanners: s.careerBanners,
    siteSettings: s.siteSettings,
    socialLinks: s.socialLinks,
    faqs: s.faqs,
    partnerBadges: s.partnerBadges,
    legalDocuments: s.legalDocuments,
  }
  const result: Record<string, number> = {}
  for (const [name, table] of Object.entries(tables)) {
    const [row] = await db.select({ n: count() }).from(table)
    result[name] = row.n
  }
  return result
}

async function idOf(table: typeof s.courses | typeof s.categories, slug: string): Promise<string> {
  const [row] = await db.select({ id: table.id }).from(table).where(eq(table.slug, slug))
  if (!row) throw new Error(`Không thấy ${slug}`)
  return row.id
}

const files = contentFromFiles()

describe("migration", () => {
  it("chạy được trên database trống, và chạy lại không lỗi", async () => {
    await runMigrations(db)
    await runMigrations(db)
    expect(await tableCounts()).toEqual(expect.objectContaining({ courses: 0, blogPosts: 0 }))
  })
})

describe("seed", () => {
  it("chạy hai lần liên tiếp không lỗi, không nhân đôi dữ liệu, giữ nguyên id", async () => {
    await seedContent(db, files)
    const countsAfterFirst = await tableCounts()
    const cohortIdsBefore = await db.select({ id: s.cohorts.id }).from(s.cohorts).orderBy(s.cohorts.id)

    await seedContent(db, files)
    expect(await tableCounts()).toEqual(countsAfterFirst)
    expect(await db.select({ id: s.cohorts.id }).from(s.cohorts).orderBy(s.cohorts.id)).toEqual(cohortIdsBefore)

    const expectedCohorts = files.courses.reduce((n, c) => n + c.cohorts.length, 0)
    expect(countsAfterFirst).toEqual(
      expect.objectContaining({
        categories: files.categories.length,
        courses: files.courses.length,
        cohorts: expectedCohorts,
        blogPosts: files.blogPosts.length,
        classJournalEntries: files.classJournal.length,
        studentReviews: files.studentReviews.length,
        faqs: files.faqs.length,
        siteSettings: 1,
        headbannerPages: 5,
        careerBanners: 1,
      }),
    )
  })

  const entities = Object.keys(files) as (keyof ContentSnapshot)[]
  it.each(entities)("đọc lại từ DB khớp 100%% dữ liệu file: %s", async (entity) => {
    const fromDb = await readContent(db)
    expect(fromDb[entity]).toEqual(files[entity])
  })

  it("mọi khoá seed từ file ở trạng thái Đang tuyển", async () => {
    const rows = await db.select({ status: s.courses.status }).from(s.courses)
    expect(new Set(rows.map((r) => r.status))).toEqual(new Set(["dang_tuyen"]))
  })

  it("seed lại khi file chuyển khoá đại diện sang khoá khác cùng danh mục", async () => {
    const category = files.courses.find((c) => c.featured)!.categoryId
    const sameCategory = files.courses.filter((c) => c.categoryId === category)
    expect(sameCategory.length).toBeGreaterThan(1)
    const newFeatured = sameCategory.find((c) => !c.featured)!.slug
    const moved: ContentSnapshot = {
      ...files,
      courses: files.courses.map((c) =>
        c.categoryId === category ? { ...c, featured: c.slug === newFeatured || undefined } : c,
      ),
    }

    await seedContent(db, moved)
    expect((await readContent(db)).courses).toEqual(moved.courses)

    await seedContent(db, files)
    expect((await readContent(db)).courses).toEqual(files.courses)
  })

  it("giữ trạng thái Ngừng tuyển đã đặt trong DB khi seed lại", async () => {
    const slug = files.courses.find((c) => !c.featured)!.slug
    await db.update(s.courses).set({ status: "ngung_tuyen" }).where(eq(s.courses.slug, slug))
    await seedContent(db, files)
    const [row] = await db.select({ status: s.courses.status }).from(s.courses).where(eq(s.courses.slug, slug))
    expect(row.status).toBe("ngung_tuyen")
    await db.update(s.courses).set({ status: "dang_tuyen" }).where(eq(s.courses.slug, slug))
  })
})

describe("ràng buộc nghiệp vụ trong DB", () => {
  it("từ chối khoá đại diện thứ hai trong cùng danh mục", async () => {
    const featured = files.courses.find((c) => c.featured)!
    const other = files.courses.find((c) => c.categoryId === featured.categoryId && !c.featured)!

    const error = await pgError(db.update(s.courses).set({ featured: true }).where(eq(s.courses.slug, other.slug)))
    expect(error.code).toBe("23505") // unique_violation
    expect(error.constraint_name).toBe("courses_one_featured_per_category")
  })

  it("cho phép mỗi danh mục khác nhau có khoá đại diện riêng", async () => {
    const [row] = await db
      .select({ n: count() })
      .from(s.courses)
      .where(sql`${s.courses.featured}`)
    expect(row.n).toBe(files.courses.filter((c) => c.featured).length)
    expect(row.n).toBeGreaterThan(1)
  })

  // Gỡ cảm nhận học viên của khoá trước (trong cùng transaction, lỗi thì rollback hết) để chắc chắn
  // chính nhật ký lớp học là thứ chặn việc xoá.
  it("từ chối xoá khoá còn nhật ký lớp học trỏ tới", async () => {
    const slug = files.classJournal[0].courseSlug
    const courseId = await idOf(s.courses, slug)
    const error = await pgError(
      db.transaction(async (tx) => {
        await tx.delete(s.studentReviews).where(eq(s.studentReviews.courseId, courseId))
        await tx.delete(s.courses).where(eq(s.courses.id, courseId))
      }),
    )
    expect(error.code).toBe("23503") // foreign_key_violation
    expect(error.constraint_name).toMatch(/^class_journal_entries_/)
    expect(await idOf(s.courses, slug)).toBe(courseId)
  })

  it("từ chối xoá khoá còn cảm nhận học viên trỏ tới", async () => {
    const slug = files.studentReviews[0].courseSlug
    const courseId = await idOf(s.courses, slug)
    const error = await pgError(
      db.transaction(async (tx) => {
        await tx.delete(s.classJournalEntries).where(eq(s.classJournalEntries.courseId, courseId))
        await tx.delete(s.courses).where(eq(s.courses.id, courseId))
      }),
    )
    expect(error.code).toBe("23503")
    expect(error.constraint_name).toMatch(/^student_reviews_/)
  })

  it("từ chối xoá đợt còn nhật ký lớp học trỏ tới", async () => {
    const entry = files.classJournal[0]
    const courseId = await idOf(s.courses, entry.courseSlug)
    const error = await pgError(
      db.transaction(async (tx) => {
        await tx.delete(s.studentReviews).where(eq(s.studentReviews.courseId, courseId))
        await tx.delete(s.cohorts).where(and(eq(s.cohorts.courseId, courseId), eq(s.cohorts.code, entry.cohortCode)))
      }),
    )
    expect(error.code).toBe("23503")
    expect(error.constraint_name).toBe("class_journal_entries_cohort_fk")
  })

  it("từ chối nhật ký trỏ tới đợt của khoá khác", async () => {
    const entry = files.classJournal[0]
    const otherCourse = files.courses.find((c) => c.slug !== entry.courseSlug && c.cohorts.length > 0)!
    const otherCohort = await db
      .select({ id: s.cohorts.id })
      .from(s.cohorts)
      .where(eq(s.cohorts.courseId, await idOf(s.courses, otherCourse.slug)))
      .limit(1)

    const error = await pgError(
      db.update(s.classJournalEntries).set({ cohortId: otherCohort[0].id }).where(eq(s.classJournalEntries.slug, entry.slug)),
    )
    expect(error.code).toBe("23503")
    expect(error.constraint_name).toBe("class_journal_entries_cohort_fk")
  })

  it("từ chối xoá danh mục còn khoá", async () => {
    const error = await pgError(db.delete(s.categories).where(eq(s.categories.slug, files.courses[0].categoryId)))
    expect(error.code).toBe("23503")
  })

  it("xoá được khoá không còn gì trỏ tới (đợt của nó xoá theo)", async () => {
    const referenced = new Set([...files.classJournal, ...files.studentReviews].map((x) => x.courseSlug))
    const free = files.courses.find((c) => !referenced.has(c.slug) && c.cohorts.length > 0)!
    const courseId = await idOf(s.courses, free.slug)

    await db
      .transaction(async (tx) => {
        await tx.delete(s.courses).where(eq(s.courses.id, courseId))
        const [left] = await tx.select({ n: count() }).from(s.cohorts).where(eq(s.cohorts.courseId, courseId))
        expect(left.n).toBe(0)
        tx.rollback()
      })
      .catch((error: unknown) => {
        if (!(error instanceof TransactionRollbackError)) throw error
      })
  })

  it("từ chối hotOffer cho bài ngoài chuyên mục Ưu đãi", async () => {
    const post = files.blogPosts.find((p) => p.categoryId !== "uu-dai")!
    const error = await pgError(db.update(s.blogPosts).set({ hotOffer: true }).where(eq(s.blogPosts.slug, post.slug)))
    expect(error.code).toBe("23514") // check_violation
    expect(error.constraint_name).toBe("blog_posts_hot_offer_only_uu_dai")
  })

  it("từ chối chuyển bài hotOffer sang chuyên mục khác", async () => {
    const hot = files.blogPosts.find((p) => p.hotOffer)!
    const [tinTuc] = await db.select({ id: s.blogCategories.id }).from(s.blogCategories).where(eq(s.blogCategories.slug, "tin-tuc"))
    const error = await pgError(db.update(s.blogPosts).set({ categoryId: tinTuc.id }).where(eq(s.blogPosts.slug, hot.slug)))
    expect(error.code).toBe("23514")
  })

  it("từ chối Banner nghề nghiệp thiếu field của chế độ, và cỡ chữ ngoài 70–140%", async () => {
    const imageWithoutAlt = await pgError(db.update(s.careerBanners).set({ mode: "image" }))
    expect(imageWithoutAlt.constraint_name).toBe("career_banners_mode_fields")
    const tooBig = await pgError(db.update(s.careerBanners).set({ labelScale: 200 }))
    expect(tooBig.constraint_name).toBe("career_banners_label_scale_range")
  })

  it("ảnh banner: đúng một nguồn (ảnh tĩnh hoặc Thư viện ảnh) cho ảnh máy tính, tối đa một cho ảnh điện thoại", async () => {
    const noImage = await pgError(db.update(s.headbannerSlides).set({ image: null }))
    expect(noImage.constraint_name).toBe("headbanner_slides_image_source")
    const [anyMedia] = await db.select({ id: s.media.id }).from(s.media).limit(1)
    if (anyMedia) {
      const both = await pgError(db.update(s.headbannerSlides).set({ imageMediaId: anyMedia.id }))
      expect(both.constraint_name).toBe("headbanner_slides_image_source")
    }
    const careerNoMobile = await pgError(db.update(s.careerBanners).set({ mobileImage: null }))
    expect(careerNoMobile.constraint_name).toBe("career_banners_mobile_image_source")
    const missingMedia = await pgError(db.update(s.headbannerSlides).set({ image: null, imageMediaId: crypto.randomUUID() }))
    expect(missingMedia.code).toBe("23503")
  })

  it("từ chối khoá đại diện ở trạng thái Ngừng tuyển", async () => {
    const featured = files.courses.find((c) => c.featured)!
    const error = await pgError(db.update(s.courses).set({ status: "ngung_tuyen" }).where(eq(s.courses.slug, featured.slug)))
    expect(error.constraint_name).toBe("courses_featured_not_ngung_tuyen")
  })

  it("từ chối slug không phải kebab-case", async () => {
    const error = await pgError(db.update(s.courses).set({ slug: "Khoá Mới" }).where(eq(s.courses.slug, files.courses[0].slug)))
    expect(error.constraint_name).toBe("courses_slug_format")
  })

  it("chỉ có một dòng cài đặt site", async () => {
    const error = await pgError(
      db.insert(s.siteSettings).values({
        id: 2,
        companyName: "x",
        address: "x",
        hotline: "x",
        website: "x",
        email: "x",
        zaloUrl: "x",
        headOffice: "x",
        officeAddress: "x",
        partnerPhone: "x",
        partnerEmail: "x",
        legalName: "x",
        taxCode: "x",
        brandName: "x",
      }),
    )
    expect(error.constraint_name).toBe("site_settings_singleton")
  })
})
