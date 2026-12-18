// Seed: ghi nội dung từ `lib/data` vào DB (plan §6 "Chuyển dữ liệu cũ"). Chạy lặp lại được:
// - Mục có khoá tự nhiên (slug, mã đợt…) → upsert: chạy lại chỉ cập nhật, không nhân đôi, giữ nguyên uuid
//   (nên nhật ký lớp học, cảm nhận học viên vẫn trỏ đúng đợt).
// - Danh sách không có khoá tự nhiên (FAQ, đối tác, số liệu lớp, cảm nhận học viên, ảnh nhật ký, hashtag
//   của bài) → thay toàn bộ phần đó.
// - Không xoá mục chỉ có trong DB (vd khoá do Biên tập viên tạo).
// Tất cả nằm trong MỘT transaction: lỗi giữa chừng thì DB giữ nguyên như trước.
//
// Seed GHI ĐÈ nội dung bằng dữ liệu file → chỉ dùng cho DB dev/test/staging mới dựng, không cho production
// đã có nội dung thật (scripts/seed.ts chặn khi APP_ENV=production).
import { and, eq, getTableColumns, inArray, notInArray, sql, type SQL } from "drizzle-orm"
import type { PgTable } from "drizzle-orm/pg-core"

import type { SiteImage } from "@/lib/media"

import { CAREER_BANNER_ENTITY, HEADBANNER_ENTITY } from "./banner-entities"
import { JOURNAL_ENTITY } from "./journal-entities"
import type { Db } from "./client"
import type { ContentSnapshot, HeadbannerPage } from "./content"
import * as s from "./schema"
import { companyColumns } from "./settings-entities"

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0]

/** `SET col = excluded.col` cho ON CONFLICT DO UPDATE với insert nhiều dòng. */
function excluded<T extends PgTable>(table: T, keys: (keyof T["$inferInsert"] & string)[]): Record<string, SQL> {
  const columns = getTableColumns(table) as Record<string, { name: string }>
  return Object.fromEntries(keys.map((key) => [key, sql.raw(`excluded."${columns[key].name}"`)]))
}

function lookup<K, V>(map: Map<K, V>, key: K, what: string): V {
  const value = map.get(key)
  if (value === undefined) throw new Error(`Seed: không tìm thấy ${what} "${String(key)}"`)
  return value
}

const cohortKey = (courseSlug: string, code: string) => `${courseSlug}/${code}`

export type SeedSummary = Record<string, number>

export async function seedContent(db: Db, content: ContentSnapshot): Promise<SeedSummary> {
  return db.transaction(async (tx) => {
    const categoryIds = await seedCategories(tx, content)
    const universityIds = await seedUniversities(tx, content)
    const { courseIds, cohortIds } = await seedCourses(tx, content, categoryIds, universityIds)
    await seedBlog(tx, content)
    await seedClassJournal(tx, content, courseIds, cohortIds)
    await seedBanners(tx, content)
    await seedSiteSettings(tx, content)

    return {
      categories: content.categories.length,
      universities: content.universities.length,
      courses: content.courses.length,
      cohorts: cohortIds.size,
      blogPosts: content.blogPosts.length,
      classJournal: content.classJournal.length,
      studentReviews: content.studentReviews.length,
    }
  })
}

async function seedCategories(tx: Tx, content: ContentSnapshot) {
  const rows = await tx
    .insert(s.categories)
    .values(
      content.categories.map((c, i) => ({
        slug: c.id,
        label: c.label,
        shortLabel: c.shortLabel ?? null,
        listed: c.listed ?? true,
        position: i,
      })),
    )
    .onConflictDoUpdate({ target: s.categories.slug, set: excluded(s.categories, ["label", "shortLabel", "listed", "position"]) })
    .returning({ id: s.categories.id, slug: s.categories.slug })
  return new Map(rows.map((r) => [r.slug, r.id]))
}

async function seedUniversities(tx: Tx, content: ContentSnapshot) {
  const rows = await tx
    .insert(s.universities)
    .values(content.universities.map((u, i) => ({ slug: u.id, shortName: u.shortName, fullName: u.fullName, position: i })))
    .onConflictDoUpdate({ target: s.universities.slug, set: excluded(s.universities, ["shortName", "fullName", "position"]) })
    .returning({ id: s.universities.id, slug: s.universities.slug })
  return new Map(rows.map((r) => [r.slug, r.id]))
}

async function seedCourses(
  tx: Tx,
  content: ContentSnapshot,
  categoryIds: Map<string, string>,
  universityIds: Map<string, string>,
) {
  // Gỡ cờ đại diện trước: nếu file chuyển khoá đại diện sang khoá khác cùng danh mục, upsert theo thứ tự
  // sẽ đụng index "tối đa 1 khoá đại diện / danh mục" giữa chừng.
  // Chỉ gỡ ở khoá có trong file: khoá chỉ có trong DB giữ nguyên cờ của nó.
  await tx
    .update(s.courses)
    .set({ featured: false })
    .where(and(sql`${s.courses.featured}`, inArray(s.courses.slug, content.courses.map((c) => c.slug))))

  const courseRows = await tx
    .insert(s.courses)
    .values(
      content.courses.map((c, i) => ({
        slug: c.slug,
        title: c.title,
        categoryId: lookup(categoryIds, c.categoryId, "danh mục"),
        universityId: lookup(universityIds, c.universityId, "trường"),
        featured: c.featured ?? false,
        summary: c.summary,
        image: c.image,
        imageMediaId: null,
        imageAlt: "",
        audience: c.audience,
        certificate: c.certificate,
        instructors: c.instructors,
        info: c.info,
        syllabus: c.syllabus,
        position: i,
      })),
    )
    .onConflictDoUpdate({
      target: s.courses.slug,
      // `status` cố ý không ghi đè: file không có trạng thái; khoá đã Ngừng tuyển trong DB giữ nguyên.
      set: excluded(s.courses, [
        "title",
        "categoryId",
        "universityId",
        "featured",
        "summary",
        "image",
        "imageMediaId",
        "imageAlt",
        "audience",
        "certificate",
        "instructors",
        "info",
        "syllabus",
        "position",
      ]),
    })
    .returning({ id: s.courses.id, slug: s.courses.slug })
  const courseIds = new Map(courseRows.map((r) => [r.slug, r.id]))
  // Seed trả ảnh khoá về ảnh `public/` trong file: bỏ luôn dòng "đang dùng ảnh" của Thư viện ảnh (#164).
  if (courseRows.length) {
    await tx
      .delete(s.mediaUsages)
      .where(and(eq(s.mediaUsages.entityType, "course"), inArray(s.mediaUsages.entityId, courseRows.map((r) => r.id))))
  }

  const cohortValues = content.courses.flatMap((c) =>
    c.cohorts.map((k, i) => ({
      courseId: lookup(courseIds, c.slug, "khoá"),
      code: k.code,
      startDate: k.startDate,
      registrationDeadline: k.registrationDeadline ?? null,
      sessionCount: k.sessionCount,
      schedule: k.schedule,
      position: i,
    })),
  )
  const cohortRows = cohortValues.length === 0 ? [] : await tx
    .insert(s.cohorts)
    .values(cohortValues)
    .onConflictDoUpdate({
      target: [s.cohorts.courseId, s.cohorts.code],
      set: excluded(s.cohorts, ["startDate", "registrationDeadline", "sessionCount", "schedule", "position"]),
    })
    .returning({ id: s.cohorts.id, courseId: s.cohorts.courseId, code: s.cohorts.code })
  const courseSlugById = new Map(courseRows.map((r) => [r.id, r.slug]))
  const cohortIds = new Map(cohortRows.map((r) => [cohortKey(lookup(courseSlugById, r.courseId, "khoá"), r.code), r.id]))

  return { courseIds, cohortIds }
}

async function seedBlog(tx: Tx, content: ContentSnapshot) {
  const categoryRows = await tx
    .insert(s.blogCategories)
    .values(content.blogCategories.map((c, i) => ({ slug: c.id, label: c.label, position: i })))
    .onConflictDoUpdate({ target: s.blogCategories.slug, set: excluded(s.blogCategories, ["label", "position"]) })
    .returning({ id: s.blogCategories.id, slug: s.blogCategories.slug })
  const categoryIds = new Map(categoryRows.map((r) => [r.slug, r.id]))

  const postRows = await tx
    .insert(s.blogPosts)
    .values(
      content.blogPosts.map((p, i) => ({
        slug: p.slug,
        title: p.title,
        categoryId: lookup(categoryIds, p.categoryId, "chuyên mục blog"),
        excerpt: p.excerpt,
        publishedAt: p.publishedAt,
        image: p.image,
        imageMediaId: null,
        imageAlt: "",
        status: "dang_hien" as const,
        hotOffer: p.hotOffer ?? false,
        body: p.body,
        position: i,
      })),
    )
    .onConflictDoUpdate({
      target: s.blogPosts.slug,
      set: excluded(s.blogPosts, ["title", "categoryId", "excerpt", "publishedAt", "image", "imageMediaId", "imageAlt", "status", "hotOffer", "body", "position"]),
    })
    .returning({ id: s.blogPosts.id, slug: s.blogPosts.slug })
  const postIds = new Map(postRows.map((r) => [r.slug, r.id]))

  const tagSlugs = [...new Set(content.blogPosts.flatMap((p) => p.hashtags ?? []))]
  const tagIds = new Map<string, string>()
  if (tagSlugs.length > 0) {
    // DO UPDATE (không đổi gì) thay vì DO NOTHING để RETURNING trả cả hashtag đã có.
    const tagRows = await tx
      .insert(s.hashtags)
      .values(tagSlugs.map((slug) => ({ slug })))
      .onConflictDoUpdate({ target: s.hashtags.slug, set: excluded(s.hashtags, ["slug"]) })
      .returning({ id: s.hashtags.id, slug: s.hashtags.slug })
    for (const r of tagRows) tagIds.set(r.slug, r.id)
  }

  await tx.delete(s.blogPostHashtags).where(inArray(s.blogPostHashtags.postId, [...postIds.values()]))
  const links = content.blogPosts.flatMap((p) =>
    (p.hashtags ?? []).map((tag, i) => ({
      postId: lookup(postIds, p.slug, "bài viết"),
      hashtagId: lookup(tagIds, tag, "hashtag"),
      position: i,
    })),
  )
  if (links.length > 0) await tx.insert(s.blogPostHashtags).values(links)
}

async function seedClassJournal(
  tx: Tx,
  content: ContentSnapshot,
  courseIds: Map<string, string>,
  cohortIds: Map<string, string>,
) {
  if (content.classJournal.length > 0) {
    const entryRows = await tx
      .insert(s.classJournalEntries)
      .values(
        content.classJournal.map((e, i) => ({
          slug: e.slug,
          type: e.type,
          courseId: lookup(courseIds, e.courseSlug, "khoá"),
          cohortId: lookup(cohortIds, cohortKey(e.courseSlug, e.cohortCode), "đợt"),
          date: e.date,
          place: e.place,
          mode: e.mode,
          students: e.students,
          certificate: e.certificate,
          title: e.title,
          body: e.body,
          position: i,
        })),
      )
      .onConflictDoUpdate({
        target: s.classJournalEntries.slug,
        set: excluded(s.classJournalEntries, [
          "type",
          "courseId",
          "cohortId",
          "date",
          "place",
          "mode",
          "students",
          "certificate",
          "title",
          "body",
          "position",
        ]),
      })
      .returning({ id: s.classJournalEntries.id, slug: s.classJournalEntries.slug })
    const entryIds = new Map(entryRows.map((r) => [r.slug, r.id]))

    // Seed chỉ có ảnh tĩnh: bộ ảnh ghi lại từ file, bỏ dòng "đang dùng ảnh" của các nhật ký này (#167).
    await tx.delete(s.classJournalPhotos).where(inArray(s.classJournalPhotos.entryId, [...entryIds.values()]))
    await tx
      .delete(s.mediaUsages)
      .where(and(eq(s.mediaUsages.entityType, JOURNAL_ENTITY), inArray(s.mediaUsages.entityId, [...entryIds.values()])))
    const photos = content.classJournal.flatMap((e) =>
      e.photos.map((src, i) => ({ entryId: lookup(entryIds, e.slug, "nhật ký"), src, position: i })),
    )
    if (photos.length > 0) await tx.insert(s.classJournalPhotos).values(photos)
  }

  await tx.delete(s.studentReviews)
  if (content.studentReviews.length > 0) {
    await tx.insert(s.studentReviews).values(
      content.studentReviews.map((r, i) => ({
        name: r.name,
        job: r.job,
        courseId: lookup(courseIds, r.courseSlug, "khoá"),
        cohortId: lookup(cohortIds, cohortKey(r.courseSlug, r.cohortCode), "đợt"),
        date: r.date,
        text: r.text,
        consent: r.consent,
        position: i,
      })),
    )
  }

  await tx.delete(s.classProfileStats)
  if (content.classProfileStats.length > 0) {
    await tx
      .insert(s.classProfileStats)
      .values(content.classProfileStats.map((st, i) => ({ label: st.label, short: st.short, value: st.value, position: i })))
  }
}

/** Seed chỉ có ảnh tĩnh trong public/ (lib/data); ảnh Thư viện ảnh chỉ thêm được qua Trang quản trị. */
function staticImage(image: SiteImage): string {
  if (typeof image !== "string") throw new Error("seed: ảnh banner trong lib/data phải là đường dẫn trong public/")
  return image
}

async function seedBanners(tx: Tx, content: ContentSnapshot) {
  await tx
    .insert(s.headbannerPages)
    .values((Object.entries(content.headbannerTitles) as [HeadbannerPage, string][]).map(([page, title]) => ({ page, title })))
    .onConflictDoUpdate({ target: s.headbannerPages.page, set: excluded(s.headbannerPages, ["title"]) })

  const slides = (Object.entries(content.headbannerSlides) as [HeadbannerPage, ContentSnapshot["headbannerSlides"][HeadbannerPage]][]).flatMap(
    ([page, list]) =>
      list.map((slide, i) => ({
        page,
        slug: slide.id,
        image: staticImage(slide.image),
        imageMediaId: null,
        mobileImage: slide.mobileImage ? staticImage(slide.mobileImage) : null,
        mobileImageMediaId: null,
        alt: slide.alt,
        href: slide.href ?? null,
        position: i,
      })),
  )
  // Slide là danh sách theo trang (Trang quản trị thêm/bỏ được, #168): seed thay cả danh sách, và bỏ các
  // dòng "đang dùng ảnh" của banner (seed chỉ có ảnh tĩnh).
  await tx.delete(s.headbannerSlides)
  await tx.delete(s.mediaUsages).where(inArray(s.mediaUsages.entityType, [HEADBANNER_ENTITY, CAREER_BANNER_ENTITY]))
  if (slides.length > 0) await tx.insert(s.headbannerSlides).values(slides)

  const b = content.careerBanner
  const banner =
    b.mode === "text"
      ? { label: b.label, title: b.title, labelScale: b.labelScale ?? null, titleScale: b.titleScale ?? null, alt: null }
      : { label: null, title: null, labelScale: null, titleScale: null, alt: b.alt }
  await tx
    .insert(s.careerBanners)
    .values({
      placement: "home",
      mode: b.mode,
      href: b.href,
      image: staticImage(b.image),
      imageMediaId: null,
      mobileImage: staticImage(b.mobileImage),
      mobileImageMediaId: null,
      ...banner,
    })
    .onConflictDoUpdate({
      target: s.careerBanners.placement,
      set: excluded(s.careerBanners, [
        "mode",
        "href",
        "image",
        "imageMediaId",
        "mobileImage",
        "mobileImageMediaId",
        "label",
        "title",
        "labelScale",
        "titleScale",
        "alt",
      ]),
    })
}

async function seedSiteSettings(tx: Tx, content: ContentSnapshot) {
  const c = content.companyInfo
  await tx
    .insert(s.siteSettings)
    .values({ id: 1, ...companyColumns(c) })
    .onConflictDoUpdate({
      target: s.siteSettings.id,
      set: excluded(s.siteSettings, [
        "companyName",
        "address",
        "hotline",
        "website",
        "email",
        "zaloUrl",
        "headOffice",
        "officeAddress",
        "partnerPhone",
        "partnerEmail",
        "legalName",
        "taxCode",
        "brandName",
      ]),
    })

  // Link thêm qua Trang quản trị mà không có trong file thì bỏ (seed đưa DB về đúng dữ liệu file).
  await tx.delete(s.socialLinks).where(
    content.socialLinks.length ? notInArray(s.socialLinks.slug, content.socialLinks.map((l) => l.id)) : undefined,
  )
  if (content.socialLinks.length > 0) {
    await tx
      .insert(s.socialLinks)
      .values(
        content.socialLinks.map((l, i) => ({
          slug: l.id,
          label: l.label,
          icon: l.icon,
          href: l.href,
          isPlaceholder: l.isPlaceholder ?? false,
          position: i,
        })),
      )
      .onConflictDoUpdate({
        target: s.socialLinks.slug,
        set: excluded(s.socialLinks, ["label", "icon", "href", "isPlaceholder", "position"]),
      })
  }

  await tx.delete(s.faqs)
  if (content.faqs.length > 0) {
    await tx.insert(s.faqs).values(content.faqs.map((f, i) => ({ question: f.question, answer: f.answer, position: i })))
  }

  await tx.delete(s.partnerBadges)
  if (content.partnerBadges.length > 0) {
    await tx.insert(s.partnerBadges).values(
      content.partnerBadges.map((p, i) => ({
        label: p.label,
        size: p.size,
        background: p.background,
        fontSize: p.fontSize,
        position: i,
      })),
    )
  }

  if (content.legalDocuments.length > 0) {
    await tx
      .insert(s.legalDocuments)
      .values(
        content.legalDocuments.map((d, i) => ({
          slug: d.slug,
          title: d.title,
          updatedAt: d.updatedAt,
          summary: d.summary,
          body: d.body,
          position: i,
        })),
      )
      .onConflictDoUpdate({
        target: s.legalDocuments.slug,
        set: excluded(s.legalDocuments, ["title", "updatedAt", "summary", "body", "position"]),
      })
  }
}
