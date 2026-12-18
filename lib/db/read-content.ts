// Đọc nội dung từ DB ra đúng hình dạng trong lib/types.ts, theo `position`. Field tuỳ chọn mang giá trị
// mặc định (featured=false, listed=true, hotOffer=false, NULL…) được bỏ đi để khớp cách viết trong lib/data.
//
// Mỗi phần nội dung một hàm đọc — đúng các phần lib/content.ts cache theo tag (lib/content-tags.ts):
// `readCatalog` (#128), `readBlog`, `readClassJournal`, `readBanners`, `readSiteSettings`,
// `readLegalDocuments` (#129). `readContent` ghép chúng lại thành `ContentSnapshot` cho test seed, nên
// `pnpm test:db` kiểm chính các hàm site dùng.
import { asc, inArray } from "drizzle-orm"

import type { CareerBanner } from "@/lib/career-banner"
import { type MediaImage, mediaUrl, mediaVariant, type SiteImage } from "@/lib/media"
import type {
  BlogCategory,
  BlogPost,
  Category,
  ClassJournalEntry,
  ClassProfileStat,
  CompanyInfo,
  Course,
  CourseTitles,
  FaqItem,
  HeadbannerSlide,
  LegalDocument,
  PartnerBadge,
  SocialLink,
  StudentReview,
  University,
} from "@/lib/types"

import { overlayBannerDrafts } from "./banner-entities"
import { blogPostOverlay, draftHashtags } from "./blog-entity"
import { categoryOverlay, universityOverlay } from "./catalog-entities"
import type { Db } from "./client"
import { overlayRows, type PreviewDraft } from "./draft-overlay"
import type { ContentSnapshot, HeadbannerPage } from "./content"
import { courseOverlay, overlayCohorts } from "./course-entity"
import { journalOverlay, overlayJournalPhotos, overlayReviews } from "./journal-entities"
import * as s from "./schema"
import { overlayLegalDrafts, overlaySettingsDrafts, toCompanyValues } from "./settings-entities"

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

/** Cỡ WebP dùng làm `Course.image` khi khoá dùng ảnh từ Thư viện ảnh (thẻ khoá, JSON-LD). */
export const COURSE_IMAGE_WIDTH = 960

function toCourse(
  r: CourseRow,
  refs: {
    categorySlug: Map<string, string>
    universitySlug: Map<string, string>
    cohortsByCourse: Map<string, CohortRow[]>
    media: Map<string, MediaImage>
  },
): Course {
  const media = r.imageMediaId ? refs.media.get(r.imageMediaId) : undefined
  const variant = media ? mediaVariant(media, COURSE_IMAGE_WIDTH) : null
  return {
    slug: r.slug,
    title: r.title,
    categoryId: must(refs.categorySlug, r.categoryId),
    ...(r.featured ? { featured: true } : {}),
    universityId: must(refs.universitySlug, r.universityId),
    summary: r.summary,
    image: media && variant ? mediaUrl(variant.key) : r.image,
    ...(media && variant ? { imageMedia: media, ...(r.imageAlt ? { imageAlt: r.imageAlt } : {}) } : {}),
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
   * Khoá **Ngừng tuyển**: chỉ trang riêng `/khoa-hoc/[slug]` dùng — trang vẫn mở được, ghi "đã ngừng
   * tuyển" kèm nút tư vấn (CONTEXT.md → Ngừng tuyển, ADR-0011). Không đưa vào danh mục, tìm kiếm, sitemap, chat.
   */
  stoppedCourses: Course[]
  /**
   * Tên của MỌI khoá, kể cả khoá Ngừng tuyển: Nhật ký lớp học / Cảm nhận học viên trỏ tới khoá đó
   * vẫn phải ghi được tên khoá (CONTEXT.md → Ngừng tuyển).
   */
  courseTitles: CourseTitles
}

/**
 * Khoá học, Đợt, Danh mục, Trường cho site — theo `position`, cùng hình dạng như `lib/data`. `drafts` (chỉ
 * khi Xem trước, #163): nháp chồng lên bản đang chạy trước khi đổi hình dạng — lib/db/draft-overlay.ts.
 */
export async function readCatalog(db: Db, drafts: readonly PreviewDraft[] = []): Promise<CourseCatalog> {
  const [categoryRows, universityRows, allCourseRows, cohortRows] = await Promise.all([
    db.select().from(s.categories).orderBy(asc(s.categories.position)).then((rows) => overlayRows(rows, drafts, categoryOverlay)),
    db.select().from(s.universities).orderBy(asc(s.universities.position)).then((rows) => overlayRows(rows, drafts, universityOverlay)),
    db.select().from(s.courses).orderBy(asc(s.courses.position)).then((rows) => overlayRows(rows, drafts, courseOverlay)),
    db.select().from(s.cohorts).orderBy(asc(s.cohorts.position)).then((rows) => overlayCohorts(rows, drafts)),
  ])

  const categorySlug = new Map(categoryRows.map((r) => [r.id, r.slug]))
  const universitySlug = new Map(universityRows.map((r) => [r.id, r.slug]))
  // Xem trước: nháp có thể trỏ tới Danh mục / Trường chưa có (hoặc nháp Danh mục bị bỏ qua) — bỏ khoá đó.
  const courseRows = drafts.length
    ? allCourseRows.filter((r) => categorySlug.has(r.categoryId) && universitySlug.has(r.universityId))
    : allCourseRows
  const mediaIds = [...new Set(courseRows.flatMap((r) => (r.imageMediaId ? [r.imageMediaId] : [])))]
  const mediaRows = mediaIds.length
    ? await db
        .select({ id: s.media.id, width: s.media.width, height: s.media.height, variants: s.media.variants })
        .from(s.media)
        .where(inArray(s.media.id, mediaIds))
    : []

  const refs = {
    categorySlug,
    universitySlug,
    cohortsByCourse: groupBy(cohortRows, (r) => r.courseId),
    media: new Map(mediaRows.map((r) => [r.id, { width: r.width, height: r.height, variants: r.variants }])),
  }

  return {
    categories: categoryRows.map(toCategory),
    universities: universityRows.map(toUniversity),
    courses: courseRows.filter((r) => r.status === "dang_tuyen").map((r) => toCourse(r, refs)),
    stoppedCourses: courseRows.filter((r) => r.status === "ngung_tuyen").map((r) => toCourse(r, refs)),
    courseTitles: Object.fromEntries(courseRows.map((r) => [r.slug, r.title])),
  }
}

/**
 * Blog: Danh mục bài viết + Bài viết **đang hiện** (kèm hashtag), theo `position`. Bài Gỡ xuống (#166) không có
 * ở đây — nên rời /blog, trang bài (404), trang chủ, sitemap, Ô tìm kiếm cùng lúc. `drafts`: Xem trước (#163).
 */
export type BlogContent = { blogCategories: BlogCategory[]; blogPosts: BlogPost[] }

/** Cỡ WebP dùng làm `BlogPost.image` khi bài dùng ảnh từ Thư viện ảnh (thẻ bài, đầu trang bài). */
export const BLOG_IMAGE_WIDTH = 960

export async function readBlog(db: Db, drafts: readonly PreviewDraft[] = []): Promise<BlogContent> {
  const [blogCategoryRows, allPostRows, hashtagRows, postHashtagRows] = await Promise.all([
    db.select().from(s.blogCategories).orderBy(asc(s.blogCategories.position)),
    db.select().from(s.blogPosts).orderBy(asc(s.blogPosts.position)),
    db.select().from(s.hashtags),
    db.select().from(s.blogPostHashtags).orderBy(asc(s.blogPostHashtags.position)),
  ])
  const blogCategorySlug = new Map(blogCategoryRows.map((r) => [r.id, r.slug]))
  const postRows = overlayRows(allPostRows, drafts, blogPostOverlay(new Map(blogCategoryRows.map((r) => [r.slug, r.id])))).filter(
    (r) => r.status === "dang_hien",
  )
  const hashtagSlug = new Map(hashtagRows.map((r) => [r.id, r.slug]))
  const hashtagsByPost = groupBy(postHashtagRows, (r) => r.postId)
  const previewTags = draftHashtags(drafts)
  const mediaIds = [...new Set(postRows.flatMap((r) => (r.imageMediaId ? [r.imageMediaId] : [])))]
  const mediaRows = mediaIds.length
    ? await db
        .select({ id: s.media.id, width: s.media.width, height: s.media.height, variants: s.media.variants })
        .from(s.media)
        .where(inArray(s.media.id, mediaIds))
    : []
  const media = new Map(mediaRows.map((r) => [r.id, { width: r.width, height: r.height, variants: r.variants }]))

  return {
    blogCategories: blogCategoryRows.map((r) => ({ id: r.slug, label: r.label })),
    blogPosts: postRows.map((r) => {
      const tags = previewTags.get(r.id) ?? (hashtagsByPost.get(r.id) ?? []).map((l) => must(hashtagSlug, l.hashtagId))
      const image = r.imageMediaId ? media.get(r.imageMediaId) : undefined
      const variant = image ? mediaVariant(image, BLOG_IMAGE_WIDTH) : null
      return {
        slug: r.slug,
        title: r.title,
        categoryId: must(blogCategorySlug, r.categoryId),
        ...(tags.length > 0 ? { hashtags: tags } : {}),
        excerpt: r.excerpt,
        publishedAt: r.publishedAt,
        image: variant ? mediaUrl(variant.key) : r.image,
        ...(variant && r.imageAlt ? { imageAlt: r.imageAlt } : {}),
        ...(r.hotOffer ? { hotOffer: true } : {}),
        body: r.body,
      }
    }),
  }
}

/**
 * Lớp học thực tế: Nhật ký lớp học (kèm ảnh), Cảm nhận học viên, số liệu hồ sơ lớp. Khoá/Đợt được trả về
 * bằng slug/mã — kể cả khoá Ngừng tuyển (tên khoá lấy ở `CourseCatalog.courseTitles`).
 */
export type ClassJournalContent = {
  classJournal: ClassJournalEntry[]
  studentReviews: StudentReview[]
  classProfileStats: ClassProfileStat[]
}

/** Cỡ WebP dùng cho ảnh Nhật ký lớp học lấy từ Thư viện ảnh (lưới ảnh, trang nhật ký, lightbox). */
export const JOURNAL_PHOTO_WIDTH = 1440

/**
 * `drafts` (chỉ khi Xem trước, #163/#167): nháp Nhật ký lớp học / Cảm nhận học viên chồng lên bản đang chạy.
 * Khi đó dòng trỏ tới khoá / đợt không có thật (hoặc đợt không thuộc khoá) bị bỏ — Xuất bản cũng sẽ bị FK chặn.
 */
export async function readClassJournal(db: Db, drafts: readonly PreviewDraft[] = []): Promise<ClassJournalContent> {
  const [courseRows, cohortRows, allEntryRows, photoRows, allReviewRows, statRows] = await Promise.all([
    db.select({ id: s.courses.id, slug: s.courses.slug }).from(s.courses),
    db.select({ id: s.cohorts.id, code: s.cohorts.code, courseId: s.cohorts.courseId }).from(s.cohorts),
    db
      .select()
      .from(s.classJournalEntries)
      .orderBy(asc(s.classJournalEntries.position))
      .then((rows) => overlayRows(rows, drafts, journalOverlay)),
    db
      .select()
      .from(s.classJournalPhotos)
      .orderBy(asc(s.classJournalPhotos.position))
      .then((rows) => overlayJournalPhotos(rows, drafts)),
    db
      .select()
      .from(s.studentReviews)
      .orderBy(asc(s.studentReviews.position))
      .then((rows) => overlayReviews(rows, drafts)),
    db.select().from(s.classProfileStats).orderBy(asc(s.classProfileStats.position)),
  ])
  const courseSlug = new Map(courseRows.map((r) => [r.id, r.slug]))
  const cohortCode = new Map(cohortRows.map((r) => [r.id, r.code]))
  const cohortCourse = new Map(cohortRows.map((r) => [r.id, r.courseId]))
  const valid = (r: { courseId: string; cohortId: string }) => courseSlug.has(r.courseId) && cohortCourse.get(r.cohortId) === r.courseId
  // Nhật ký Gỡ xuống (#197) rời mọi chỗ của site: Lớp học thực tế, trang nhật ký (404), trang chủ, sitemap.
  const shownEntries = allEntryRows.filter((r) => r.status === "dang_hien")
  const entryRows = drafts.length ? shownEntries.filter(valid) : shownEntries
  const reviewRows = drafts.length ? allReviewRows.filter(valid) : allReviewRows

  const mediaIds = [...new Set(photoRows.flatMap((r) => (r.mediaId ? [r.mediaId] : [])))]
  const mediaRows = mediaIds.length
    ? await db.select({ id: s.media.id, width: s.media.width, height: s.media.height, variants: s.media.variants }).from(s.media).where(inArray(s.media.id, mediaIds))
    : []
  const photoUrl = new Map(
    mediaRows.flatMap((r) => {
      const variant = mediaVariant(r, JOURNAL_PHOTO_WIDTH)
      return variant ? [[r.id, mediaUrl(variant.key)] as const] : []
    }),
  )
  // Ảnh Thư viện không còn (chỉ có thể xảy ra với nháp lúc Xem trước) → bỏ ảnh đó.
  const photoSrc = (p: (typeof photoRows)[number]) => (p.mediaId ? photoUrl.get(p.mediaId) : (p.src ?? undefined))
  const photosByEntry = groupBy(photoRows, (r) => r.entryId)
  const entryPhotos = (rows: typeof photoRows): Pick<ClassJournalEntry, "photos" | "photoAlts"> => {
    const shown = rows.flatMap((p) => {
      const src = photoSrc(p)
      return src ? [{ src, alt: p.alt.trim() }] : []
    })
    const photoAlts = shown.map((p) => p.alt)
    return { photos: shown.map((p) => p.src), ...(photoAlts.some(Boolean) ? { photoAlts } : {}) }
  }

  return {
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
      ...entryPhotos(photosByEntry.get(r.id) ?? []),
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
  }
}

/** Headbanner của từng trang + Banner nghề nghiệp (HOME-07). */
export type BannerContent = {
  headbannerSlides: Record<HeadbannerPage, HeadbannerSlide[]>
  /** <h1> ẩn của từng trang; rỗng = trang có <h1> thật. */
  headbannerTitles: Record<HeadbannerPage, string>
  careerBanner: CareerBanner
}

/**
 * Ảnh của banner (#168): đường dẫn ảnh tĩnh trong public/, hoặc ảnh từ Thư viện ảnh (biến thể đọc từ
 * `media`). Ảnh Thư viện không còn (chỉ có thể xảy ra với nháp lúc Xem trước) → null.
 */
function siteImage(path: string | null, mediaId: string | null, mediaById: Map<string, MediaImage>): SiteImage | null {
  if (mediaId) return mediaById.get(mediaId) ?? null
  return path
}

export async function readBanners(db: Db, drafts: readonly PreviewDraft[] = []): Promise<BannerContent> {
  const [pageRows, slideRows, careerRows] = await Promise.all([
    db.select().from(s.headbannerPages),
    db.select().from(s.headbannerSlides).orderBy(asc(s.headbannerSlides.position)),
    db.select().from(s.careerBanners),
  ])
  const rows = overlayBannerDrafts({ pages: pageRows, slides: slideRows, career: careerRows }, drafts)
  const career = rows.career.find((r) => r.placement === "home")
  if (!career) throw new Error("readBanners: chưa có Banner nghề nghiệp (placement = home)")

  const mediaIds = [
    ...rows.slides.flatMap((r) => [r.imageMediaId, r.mobileImageMediaId]),
    career.imageMediaId,
    career.mobileImageMediaId,
  ].filter((id): id is string => Boolean(id))
  const mediaRows = mediaIds.length
    ? await db
        .select({ id: s.media.id, width: s.media.width, height: s.media.height, variants: s.media.variants })
        .from(s.media)
        .where(inArray(s.media.id, [...new Set(mediaIds)]))
    : []
  const mediaById = new Map<string, MediaImage>(
    mediaRows.map((r) => [r.id, { width: r.width, height: r.height, variants: r.variants.map(({ key, width, height, format }) => ({ key, width, height, format })) }]),
  )

  const headbannerSlides: Record<HeadbannerPage, HeadbannerSlide[]> = {
    home: [],
    "khoa-hoc": [],
    blog: [],
    "lien-he": [],
    "lop-hoc-thuc-te": [],
  }
  for (const r of rows.slides.slice().sort((a, b) => a.position - b.position)) {
    const image = siteImage(r.image, r.imageMediaId, mediaById)
    if (!image) continue
    const mobileImage = siteImage(r.mobileImage, r.mobileImageMediaId, mediaById)
    headbannerSlides[r.page].push({
      id: r.slug,
      image,
      ...(mobileImage ? { mobileImage } : {}),
      alt: r.alt,
      ...(r.href ? { href: r.href } : {}),
    })
  }

  const headbannerTitles: Record<HeadbannerPage, string> = { home: "", "khoa-hoc": "", blog: "", "lien-he": "", "lop-hoc-thuc-te": "" }
  for (const r of rows.pages) headbannerTitles[r.page] = r.title

  const image = siteImage(career.image, career.imageMediaId, mediaById) ?? ""
  const mobileImage = siteImage(career.mobileImage, career.mobileImageMediaId, mediaById) ?? image
  const careerBanner: CareerBanner =
    career.mode === "text"
      ? {
          mode: "text",
          href: career.href,
          image,
          mobileImage,
          label: career.label ?? "",
          title: career.title ?? "",
          ...(career.labelScale !== null ? { labelScale: career.labelScale } : {}),
          ...(career.titleScale !== null ? { titleScale: career.titleScale } : {}),
        }
      : { mode: "image", href: career.href, image, mobileImage, alt: career.alt ?? "" }

  return { headbannerSlides, headbannerTitles, careerBanner }
}

/** Cài đặt site: thông tin công ty, mạng xã hội, FAQ, huy hiệu đối tác. */
export type SiteSettingsContent = {
  companyInfo: CompanyInfo
  socialLinks: SocialLink[]
  faqs: FaqItem[]
  partnerBadges: PartnerBadge[]
}

export async function readSiteSettings(db: Db, drafts: readonly PreviewDraft[] = []): Promise<SiteSettingsContent> {
  const [settingsRows, socialRows, faqRows, badgeRows] = await Promise.all([
    db.select().from(s.siteSettings),
    db.select().from(s.socialLinks).orderBy(asc(s.socialLinks.position)),
    db.select().from(s.faqs).orderBy(asc(s.faqs.position)),
    db.select().from(s.partnerBadges).orderBy(asc(s.partnerBadges.position)),
  ])
  const rows = overlaySettingsDrafts({ settings: settingsRows, social: socialRows, faqs: faqRows, badges: badgeRows }, drafts)
  const settings = rows.settings[0]
  if (!settings) throw new Error("readSiteSettings: chưa có site_settings")

  return {
    companyInfo: toCompanyInfo(settings),
    socialLinks: rows.social.map((r) => ({
      id: r.slug,
      label: r.label,
      icon: r.icon,
      href: r.href,
      ...(r.isPlaceholder ? { isPlaceholder: true } : {}),
    })),
    faqs: rows.faqs.map((r) => ({ question: r.question, answer: r.answer })),
    partnerBadges: rows.badges.map((r) => ({ label: r.label, size: r.size, background: r.background, fontSize: r.fontSize })),
  }
}

/** Dòng `site_settings` → `CompanyInfo` của site (cùng tên trường với form của Trang quản trị). */
const toCompanyInfo = (row: typeof s.siteSettings.$inferSelect): CompanyInfo => toCompanyValues(row)

/** Chính sách bảo mật, Điều khoản sử dụng. */
export async function readLegalDocuments(db: Db, drafts: readonly PreviewDraft[] = []): Promise<LegalDocument[]> {
  const published = await db.select().from(s.legalDocuments).orderBy(asc(s.legalDocuments.position))
  const rows = overlayLegalDrafts(published, drafts, new Date())
  return rows.map((r) => ({ slug: r.slug, title: r.title, updatedAt: r.updatedAt, summary: r.summary, body: r.body }))
}

/** Toàn bộ nội dung — Khoá học gồm cả khoá Ngừng tuyển (khác `readCatalog`). Dùng cho test seed. */
export async function readContent(db: Db): Promise<ContentSnapshot> {
  const [categoryRows, universityRows, courseRows, cohortRows, blog, journal, banners, settings, legalDocuments] =
    await Promise.all([
      db.select().from(s.categories).orderBy(asc(s.categories.position)),
      db.select().from(s.universities).orderBy(asc(s.universities.position)),
      db.select().from(s.courses).orderBy(asc(s.courses.position)),
      db.select().from(s.cohorts).orderBy(asc(s.cohorts.position)),
      readBlog(db),
      readClassJournal(db),
      readBanners(db),
      readSiteSettings(db),
      readLegalDocuments(db),
    ])

  const refs = {
    categorySlug: new Map(categoryRows.map((r) => [r.id, r.slug])),
    universitySlug: new Map(universityRows.map((r) => [r.id, r.slug])),
    cohortsByCourse: groupBy(cohortRows, (r) => r.courseId),
    // Test seed: khoá seed không dùng ảnh Thư viện ảnh.
    media: new Map<string, MediaImage>(),
  }

  return {
    categories: categoryRows.map(toCategory),
    universities: universityRows.map(toUniversity),
    courses: courseRows.map((r) => toCourse(r, refs)),
    blogCategories: blog.blogCategories,
    blogPosts: blog.blogPosts,
    classJournal: journal.classJournal,
    studentReviews: journal.studentReviews,
    classProfileStats: journal.classProfileStats,
    headbannerSlides: banners.headbannerSlides,
    headbannerTitles: banners.headbannerTitles,
    careerBanner: banners.careerBanner,
    companyInfo: settings.companyInfo,
    socialLinks: settings.socialLinks,
    faqs: settings.faqs,
    partnerBadges: settings.partnerBadges,
    legalDocuments,
  }
}
