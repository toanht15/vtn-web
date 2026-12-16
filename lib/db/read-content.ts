// Đọc toàn bộ nội dung từ DB ra đúng hình dạng `ContentSnapshot` (kiểu trong lib/types.ts), theo `position`.
// Field tuỳ chọn mang giá trị mặc định (featured=false, listed=true, hotOffer=false, NULL…) được bỏ đi
// để khớp cách viết trong lib/data. `readContent` dùng cho test seed; site đọc Khoá học qua `readCatalog`
// (#128), phần nội dung còn lại chuyển ở #129.
import { asc, eq } from "drizzle-orm"

import type { CareerBanner } from "@/lib/career-banner"
import type { Category, Course, CourseTitles, HeadbannerSlide, University } from "@/lib/types"

import type { Db } from "./client"
import type { ContentSnapshot, HeadbannerPage } from "./content"
import * as s from "./schema"

function groupBy<T, K>(items: T[], key: (item: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>()
  for (const item of items) {
    const k = key(item)
    const list = map.get(k)
    if (list) list.push(item)
    else map.set(k, [item])
  }
  return map
}

function must<K, V>(map: Map<K, V>, key: K): V {
  const value = map.get(key)
  if (value === undefined) throw new Error(`readContent: thiếu bản ghi ${String(key)}`)
  return value
}

type CategoryRow = typeof s.categories.$inferSelect
type UniversityRow = typeof s.universities.$inferSelect
type CourseRow = typeof s.courses.$inferSelect
type CohortRow = typeof s.cohorts.$inferSelect

function toCategory(r: CategoryRow): Category {
  return {
    id: r.slug,
    label: r.label,
    ...(r.shortLabel !== null ? { shortLabel: r.shortLabel } : {}),
    ...(r.listed ? {} : { listed: false }),
  }
}

function toUniversity(r: UniversityRow): University {
  return { id: r.slug, shortName: r.shortName, fullName: r.fullName }
}

function toCourse(
  r: CourseRow,
  refs: { categorySlug: Map<string, string>; universitySlug: Map<string, string>; cohortsByCourse: Map<string, CohortRow[]> },
): Course {
  return {
    slug: r.slug,
    title: r.title,
    categoryId: must(refs.categorySlug, r.categoryId),
    ...(r.featured ? { featured: true } : {}),
    universityId: must(refs.universitySlug, r.universityId),
    summary: r.summary,
    image: r.image,
    audience: r.audience,
    certificate: r.certificate,
    instructors: r.instructors,
    info: r.info,
    syllabus: r.syllabus,
    cohorts: (refs.cohortsByCourse.get(r.id) ?? []).map((k) => ({
      code: k.code,
      startDate: k.startDate,
      ...(k.registrationDeadline ? { registrationDeadline: k.registrationDeadline } : {}),
      sessionCount: k.sessionCount,
      schedule: k.schedule,
    })),
  }
}

/** Danh mục khoá học mà site công khai hiển thị (#128). */
export type CourseCatalog = {
  categories: Category[]
  universities: University[]
  /** Chỉ khoá **đang tuyển**: khoá Ngừng tuyển rời danh mục, Ô tìm kiếm, sitemap và Trợ lý (D18). */
  courses: Course[]
  /**
   * Tên của MỌI khoá, kể cả khoá Ngừng tuyển: Nhật ký lớp học / Cảm nhận học viên trỏ tới khoá đó
   * vẫn phải ghi được tên khoá (CONTEXT.md → Ngừng tuyển).
   */
  courseTitles: CourseTitles
}

/** Khoá học, Đợt, Danh mục, Trường cho site — theo `position`, cùng hình dạng như `lib/data`. */
export async function readCatalog(db: Db): Promise<CourseCatalog> {
  const [categoryRows, universityRows, courseRows, cohortRows, titleRows] = await Promise.all([
    db.select().from(s.categories).orderBy(asc(s.categories.position)),
    db.select().from(s.universities).orderBy(asc(s.universities.position)),
    db.select().from(s.courses).where(eq(s.courses.status, "dang_tuyen")).orderBy(asc(s.courses.position)),
    db.select().from(s.cohorts).orderBy(asc(s.cohorts.position)),
    db.select({ slug: s.courses.slug, title: s.courses.title }).from(s.courses).orderBy(asc(s.courses.position)),
  ])

  const refs = {
    categorySlug: new Map(categoryRows.map((r) => [r.id, r.slug])),
    universitySlug: new Map(universityRows.map((r) => [r.id, r.slug])),
    cohortsByCourse: groupBy(cohortRows, (r) => r.courseId),
  }

  return {
    categories: categoryRows.map(toCategory),
    universities: universityRows.map(toUniversity),
    courses: courseRows.map((r) => toCourse(r, refs)),
    courseTitles: Object.fromEntries(titleRows.map((r) => [r.slug, r.title])),
  }
}

export async function readContent(db: Db): Promise<ContentSnapshot> {
  const [
    categoryRows,
    universityRows,
    courseRows,
    cohortRows,
    blogCategoryRows,
    postRows,
    hashtagRows,
    postHashtagRows,
    entryRows,
    photoRows,
    reviewRows,
    statRows,
    slideRows,
    careerRows,
    settingsRows,
    socialRows,
    faqRows,
    badgeRows,
    legalRows,
  ] = await Promise.all([
    db.select().from(s.categories).orderBy(asc(s.categories.position)),
    db.select().from(s.universities).orderBy(asc(s.universities.position)),
    db.select().from(s.courses).orderBy(asc(s.courses.position)),
    db.select().from(s.cohorts).orderBy(asc(s.cohorts.position)),
    db.select().from(s.blogCategories).orderBy(asc(s.blogCategories.position)),
    db.select().from(s.blogPosts).orderBy(asc(s.blogPosts.position)),
    db.select().from(s.hashtags),
    db.select().from(s.blogPostHashtags).orderBy(asc(s.blogPostHashtags.position)),
    db.select().from(s.classJournalEntries).orderBy(asc(s.classJournalEntries.position)),
    db.select().from(s.classJournalPhotos).orderBy(asc(s.classJournalPhotos.position)),
    db.select().from(s.studentReviews).orderBy(asc(s.studentReviews.position)),
    db.select().from(s.classProfileStats).orderBy(asc(s.classProfileStats.position)),
    db.select().from(s.headbannerSlides).orderBy(asc(s.headbannerSlides.position)),
    db.select().from(s.careerBanners),
    db.select().from(s.siteSettings),
    db.select().from(s.socialLinks).orderBy(asc(s.socialLinks.position)),
    db.select().from(s.faqs).orderBy(asc(s.faqs.position)),
    db.select().from(s.partnerBadges).orderBy(asc(s.partnerBadges.position)),
    db.select().from(s.legalDocuments).orderBy(asc(s.legalDocuments.position)),
  ])

  const categorySlug = new Map(categoryRows.map((r) => [r.id, r.slug]))
  const universitySlug = new Map(universityRows.map((r) => [r.id, r.slug]))
  const courseSlug = new Map(courseRows.map((r) => [r.id, r.slug]))
  const cohortCode = new Map(cohortRows.map((r) => [r.id, r.code]))
  const cohortsByCourse = groupBy(cohortRows, (r) => r.courseId)
  const blogCategorySlug = new Map(blogCategoryRows.map((r) => [r.id, r.slug]))
  const hashtagSlug = new Map(hashtagRows.map((r) => [r.id, r.slug]))
  const hashtagsByPost = groupBy(postHashtagRows, (r) => r.postId)
  const photosByEntry = groupBy(photoRows, (r) => r.entryId)

  const courses = courseRows.map((r) => toCourse(r, { categorySlug, universitySlug, cohortsByCourse }))

  const headbannerSlides: Record<HeadbannerPage, HeadbannerSlide[]> = {
    home: [],
    "khoa-hoc": [],
    blog: [],
    "lien-he": [],
    "lop-hoc-thuc-te": [],
  }
  for (const r of slideRows) {
    headbannerSlides[r.page].push({
      id: r.slug,
      image: r.image,
      ...(r.mobileImage ? { mobileImage: r.mobileImage } : {}),
      alt: r.alt,
    })
  }

  const career = careerRows.find((r) => r.placement === "home")
  if (!career) throw new Error("readContent: chưa có Banner nghề nghiệp (placement = home)")
  const careerBanner: CareerBanner =
    career.mode === "text"
      ? {
          mode: "text",
          href: career.href,
          image: career.image,
          mobileImage: career.mobileImage,
          label: career.label ?? "",
          title: career.title ?? "",
          ...(career.labelScale !== null ? { labelScale: career.labelScale } : {}),
          ...(career.titleScale !== null ? { titleScale: career.titleScale } : {}),
        }
      : { mode: "image", href: career.href, image: career.image, mobileImage: career.mobileImage, alt: career.alt ?? "" }

  const settings = settingsRows[0]
  if (!settings) throw new Error("readContent: chưa có site_settings")

  return {
    categories: categoryRows.map(toCategory),
    universities: universityRows.map(toUniversity),
    courses,
    blogCategories: blogCategoryRows.map((r) => ({ id: r.slug, label: r.label })),
    blogPosts: postRows.map((r) => {
      const tags = (hashtagsByPost.get(r.id) ?? []).map((l) => must(hashtagSlug, l.hashtagId))
      return {
        slug: r.slug,
        title: r.title,
        categoryId: must(blogCategorySlug, r.categoryId),
        ...(tags.length > 0 ? { hashtags: tags } : {}),
        excerpt: r.excerpt,
        publishedAt: r.publishedAt,
        image: r.image,
        ...(r.hotOffer ? { hotOffer: true } : {}),
        body: r.body,
      }
    }),
    classJournal: entryRows.map((r) => ({
      slug: r.slug,
      type: r.type,
      courseSlug: must(courseSlug, r.courseId),
      cohortCode: must(cohortCode, r.cohortId),
      date: r.date,
      place: r.place,
      mode: r.mode,
      students: r.students,
      certificate: r.certificate,
      title: r.title,
      body: r.body,
      photos: (photosByEntry.get(r.id) ?? []).map((p) => p.src),
    })),
    studentReviews: reviewRows.map((r) => ({
      name: r.name,
      job: r.job,
      courseSlug: must(courseSlug, r.courseId),
      cohortCode: must(cohortCode, r.cohortId),
      date: r.date,
      consent: r.consent,
      text: r.text,
    })),
    classProfileStats: statRows.map((r) => ({ label: r.label, short: r.short, value: r.value })),
    headbannerSlides,
    careerBanner,
    companyInfo: { name: settings.companyName, address: settings.address, hotline: settings.hotline, website: settings.website },
    socialLinks: socialRows.map((r) => ({
      id: r.slug,
      label: r.label,
      icon: r.icon,
      href: r.href,
      ...(r.isPlaceholder ? { isPlaceholder: true } : {}),
    })),
    faqs: faqRows.map((r) => ({ question: r.question, answer: r.answer })),
    partnerBadges: badgeRows.map((r) => ({ label: r.label, size: r.size, background: r.background, fontSize: r.fontSize })),
    legalDocuments: legalRows.map((r) => ({ slug: r.slug, title: r.title, updatedAt: r.updatedAt, summary: r.summary, body: r.body })),
  }
}
