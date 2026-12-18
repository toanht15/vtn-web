import "server-only"

import { unstable_cache } from "next/cache"
import { draftMode } from "next/headers"
import { cache } from "react"

import { recentClasses, publishedReviews, relatedJournal } from "@/lib/class-journal"
import { featuredCourse, listedCategories, relatedCourses } from "@/lib/course-catalog"
import { relatedPosts } from "@/lib/blog"
import { homePosts } from "@/lib/news-tabs"
import { CONTENT_REVALIDATE_SECONDS, CONTENT_TAGS, type ContentTag } from "@/lib/content-tags"
import {
  readBanners,
  readBlog,
  readCatalog,
  readClassJournal,
  readLegalDocuments,
  readSiteSettings,
  type BannerContent,
  type BlogContent,
  type ClassJournalContent,
  type CourseCatalog,
  type SiteSettingsContent,
} from "@/lib/db/read-content"
import type { Db } from "@/lib/db/client"
import type { PreviewDraft } from "@/lib/db/draft-overlay"
import { readPreviewDrafts } from "@/lib/db/read-drafts"
import { readRedirects, redirectTarget } from "@/lib/db/redirects"
import { PRIVACY_POLICY_SLUG } from "@/lib/db/settings-entities"
import { getContentDb } from "@/lib/db/server"
import type { ChatData } from "@/lib/chat-prompt"
import { navItems } from "@/lib/site-config"
import type {
  BlogPost,
  BlogPostSummary,
  ClassJournalEntry,
  Course,
  CourseTitles,
  ExplorerCourse,
  LegalDocument,
  SiteSettings,
} from "@/lib/types"

// Lớp truy cập nội dung phía server — seam dữ liệu ② (#125, production-plan D17).
//
// Server component (app/**/page.tsx, app/layout.tsx) lấy dữ liệu ở đây rồi truyền xuống component
// client bằng props, đã cắt gọn đúng phần UI cần. Component client KHÔNG import lib/site-data /
// lib/data (luật ESLint chặn) — nhờ vậy nội dung đầy đủ không bị đóng vào JS trình duyệt.
//
// Nguồn: mọi nội dung đọc từ Postgres (#128 Khoá học, #129 phần còn lại), mỗi phần một hàm đọc trong
// lib/db/read-content.ts, cache theo tag riêng (lib/content-tags.ts). lib/data chỉ còn là nguồn seed.
// Riêng menu chính và siteUrl là cấu hình code (lib/site-config.ts).
// `import "server-only"`: lỡ import từ file client thì build báo lỗi ngay.

/**
 * Xem trước (#163): Trang quản trị bật Next `draftMode` (chỉ khi đã đăng nhập — app/(admin)/admin/xem-truoc).
 * Ngoài phạm vi một request (không có draftMode) → coi như không xem trước.
 */
export async function isPreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

/** Nháp đọc một lần mỗi request xem trước, dùng chung cho mọi phần nội dung. */
const previewDrafts = cache(() => readPreviewDrafts(getContentDb()))

/**
 * Bọc một hàm đọc DB trong Data Cache của Next với tag của phần nội dung đó: mọi trang và Route Handler
 * trong cùng tiến trình dùng chung một bản, chỉ đọc lại DB khi tag bị revalidate hoặc quá
 * CONTENT_REVALIDATE_SECONDS. Đổi hình dạng dữ liệu trả về thì tăng `version` để không đọc nhầm bản
 * cache cũ.
 *
 * Khi Xem trước: **không chạm Data Cache** — đọc thẳng DB và chồng nháp lên (`read(db, drafts)`). Bản có
 * nháp không bao giờ được ghi vào cache, nên khách không bao giờ thấy nháp (lib/content.test.ts).
 */
export function cachedRead<T>(
  name: string,
  version: string,
  tag: ContentTag,
  read: (db: Db, drafts: readonly PreviewDraft[]) => Promise<T>,
): (() => Promise<T>) & { published: () => Promise<T> } {
  const cached = unstable_cache(async () => read(getContentDb(), []), ["content", name, version], {
    tags: [tag],
    revalidate: CONTENT_REVALIDATE_SECONDS,
  })
  const get = async () => ((await isPreview()) ? read(getContentDb(), await previewDrafts()) : cached())
  /** Luôn là bản đang chạy, kể cả khi đang Xem trước (dữ liệu ghi xuống DB, vd `policy_version` của Lead). */
  return Object.assign(get, { published: cached })
}

/** Khoá học, Đợt, Danh mục, Trường (chỉ khoá đang tuyển; `courseTitles` gồm mọi khoá). */
export const getCatalog: () => Promise<CourseCatalog> = cachedRead("catalog", "v2", CONTENT_TAGS.courses, readCatalog)
/** Danh mục bài viết + Bài viết. */
export const getBlog: () => Promise<BlogContent> = cachedRead("blog", "v2", CONTENT_TAGS.blog, readBlog)
/** Nhật ký lớp học, Cảm nhận học viên, số liệu hồ sơ lớp. */
export const getClassJournal: () => Promise<ClassJournalContent> = cachedRead("journal", "v1", CONTENT_TAGS.journal, readClassJournal)
/** Headbanner mọi trang + Banner nghề nghiệp. */
const getBanners: () => Promise<BannerContent> = cachedRead("banners", "v2", CONTENT_TAGS.banners, readBanners)
/** Thông tin công ty, mạng xã hội, FAQ, huy hiệu đối tác. */
const getSettingsContent: () => Promise<SiteSettingsContent> = cachedRead("settings", "v2", CONTENT_TAGS.settings, readSiteSettings)
/** Văn bản pháp lý. */
const getLegalDocuments = cachedRead("legal", "v1", CONTENT_TAGS.legal, readLegalDocuments)
/** Chuyển hướng từ đường dẫn cũ (#165). */
const getRedirects: () => Promise<Record<string, string>> = cachedRead("redirects", "v1", CONTENT_TAGS.redirects, (db) => readRedirects(db))

/**
 * Đường dẫn hiện tại của một trang đã đổi slug (#165); null = không có chuyển hướng. Trang gọi hàm này chỉ khi
 * đường dẫn không còn trang nào, rồi `permanentRedirect` (308). Bảng đã rút gọn nên một bước là tới đích.
 */
export async function getRedirect(path: string): Promise<string | null> {
  return redirectTarget(await getRedirects(), path)
}

// ---- Dùng chung ----

/** Header, footer, thông tin công ty — app/layout.tsx đưa vào SiteSettingsProvider. */
export async function getSiteSettings(): Promise<SiteSettings> {
  const { socialLinks, companyInfo } = await getSettingsContent()
  return { navItems, socialLinks, companyInfo }
}

function summary(post: BlogPost): BlogPostSummary {
  const { body, ...rest } = post
  void body
  return rest
}

function explorerCourse(course: Course): ExplorerCourse {
  const { info, syllabus, ...rest } = course
  void info
  void syllabus
  return rest
}

/** Ưu đãi hot của /blog và trang bài: cột chỉ hiện 3 thẻ (HotOffersColumn). */
const hotOfferCards = (posts: BlogPost[]) => posts.filter((post) => post.hotOffer).slice(0, 3).map(summary)

// ---- Trang chủ ----

export async function getHomeContent() {
  const [{ categories, courses, courseTitles }, { blogCategories, blogPosts }, { classJournal }, banners] = await Promise.all([
    getCatalog(),
    getBlog(),
    getClassJournal(),
    getBanners(),
  ])
  const explorerCategories = listedCategories(categories)
  return {
    headbannerSlides: banners.headbannerSlides.home,
    headbannerTitle: banners.headbannerTitles.home,
    careerBanner: banners.careerBanner,
    blogCategories,
    /** 6 bài đầu mỗi tab HOME-05 + Ưu đãi hot HOME-06, kèm body cho Blog Preview Popup. */
    posts: homePosts(blogPosts),
    explorer: {
      categories: explorerCategories,
      /** Chỉ Khoá đại diện của từng danh mục — HOME-04 không hiện khoá nào khác. */
      courses: explorerCategories.flatMap((category) => {
        const course = featuredCourse(category.id, courses)
        return course ? [explorerCourse(course)] : []
      }),
    },
    recentClasses: recentClasses(classJournal, courseTitles),
  }
}

// ---- Khoá học ----

/** /khoa-hoc: Course Detail View cần đủ mọi trường của mọi khoá đang tuyển. */
export async function getCoursesPageContent() {
  const [{ categories, courses }, banners] = await Promise.all([getCatalog(), getBanners()])
  return {
    headbannerSlides: banners.headbannerSlides["khoa-hoc"],
    headbannerTitle: banners.headbannerTitles["khoa-hoc"],
    categories,
    courses,
  }
}

/**
 * Một khoá theo slug cho trang `/khoa-hoc/[slug]` (ADR-0011): khoá đang tuyển, hoặc khoá Ngừng tuyển
 * (trang vẫn mở được, `stopped: true`). Slug lạ → `null` (trang 404).
 */
export async function getCourse(slug: string): Promise<{ course: Course; stopped: boolean } | null> {
  const { courses, stoppedCourses } = await getCatalog()
  const active = courses.find((course) => course.slug === slug)
  if (active) return { course: active, stopped: false }
  const stopped = stoppedCourses.find((course) => course.slug === slug)
  return stopped ? { course: stopped, stopped: true } : null
}

/** Trang riêng của một khoá: khoá đầy đủ + slider "Khoá học liên quan" (chỉ khoá đang tuyển, chỉ cần thẻ). */
export async function getCoursePageContent(slug: string) {
  const [found, { courses }] = await Promise.all([getCourse(slug), getCatalog()])
  if (!found) return null
  const { course, stopped } = found
  // Khoá Ngừng tuyển không nằm trong `courses`: thêm tạm vào để slider vẫn xếp khoá cùng danh mục lên đầu.
  const related = relatedCourses(course.slug, stopped ? [course, ...courses] : courses)
  return {
    course,
    stopped,
    related: related.map(({ slug, title, image }) => ({ slug, title, image })),
  }
}

/**
 * Dữ liệu cho Trợ lý tư vấn AI (/api/chat) — chỉ khoá đang tuyển (ADR-0004: điểm đọc tri thức duy nhất), kèm hotline
 * Phòng Đào tạo của Thông tin công ty cho prompt và câu fallback (#198).
 */
export async function getCourseCatalog(): Promise<ChatData> {
  const [{ courses, categories, universities }, { companyInfo }] = await Promise.all([getCatalog(), getSettingsContent()])
  return { courses, categories, universities, hotline: companyInfo.hotline }
}

// ---- Blog ----

export async function getBlogPageContent() {
  const [{ blogCategories, blogPosts }, banners] = await Promise.all([getBlog(), getBanners()])
  return {
    headbannerSlides: banners.headbannerSlides.blog,
    blogCategories,
    posts: blogPosts.map(summary),
    hotOffers: hotOfferCards(blogPosts),
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  return (await getBlog()).blogPosts.find((post) => post.slug === slug) ?? null
}

/** Trang bài viết: bài đầy đủ; bài liên quan và Ưu đãi hot chỉ cần thẻ. Slug lạ → `null` (trang 404). */
export async function getBlogPostPageContent(slug: string) {
  const [{ blogCategories, blogPosts }, banners] = await Promise.all([getBlog(), getBanners()])
  const post = blogPosts.find((item) => item.slug === slug)
  if (!post) return null
  return {
    headbannerSlides: banners.headbannerSlides.blog,
    blogCategories,
    post,
    related: relatedPosts(post, blogPosts).slice(0, 6).map(summary),
    hotOffers: hotOfferCards(blogPosts),
  }
}

// ---- Lớp học thực tế ----

export async function getClassJournalPageContent() {
  const [journal, { courseTitles }, banners] = await Promise.all([getClassJournal(), getCatalog(), getBanners()])
  return {
    headbannerSlides: banners.headbannerSlides["lop-hoc-thuc-te"],
    headbannerTitle: banners.headbannerTitles["lop-hoc-thuc-te"],
    entries: journal.classJournal,
    courseTitles,
    reviews: publishedReviews(journal.studentReviews),
    profileStats: journal.classProfileStats,
  }
}

export async function getJournalEntry(slug: string): Promise<ClassJournalEntry | null> {
  return (await getClassJournal()).classJournal.find((entry) => entry.slug === slug) ?? null
}

/** Trang một Nhật ký lớp học. Slug lạ → `null` (trang 404). */
export async function getJournalDetailContent(slug: string) {
  const [{ classJournal }, { courseTitles: titles }] = await Promise.all([getClassJournal(), getCatalog()])
  const entry = classJournal.find((item) => item.slug === slug)
  if (!entry) return null
  const related = relatedJournal(entry, classJournal)
  // Chỉ tên các khoá trang này nhắc tới.
  const shownTitles: CourseTitles = Object.fromEntries(
    [entry, ...related].filter((item) => titles[item.courseSlug]).map((item) => [item.courseSlug, titles[item.courseSlug]]),
  )
  return { entry, related, courseTitles: shownTitles }
}

// ---- Liên hệ, pháp lý, sitemap ----

export async function getContactPageContent() {
  const [banners, { faqs }] = await Promise.all([getBanners(), getSettingsContent()])
  return { headbannerSlides: banners.headbannerSlides["lien-he"], headbannerTitle: banners.headbannerTitles["lien-he"], faqs }
}

/** Văn bản pháp lý theo slug route (`chinh-sach-bao-mat`, `dieu-khoan-su-dung`); thiếu trong DB → `null`. */
export async function getLegalDocument(slug: string): Promise<LegalDocument | null> {
  return (await getLegalDocuments()).find((doc) => doc.slug === slug) ?? null
}

/**
 * Phiên bản Chính sách bảo mật ghi kèm mỗi Lead (D22): ngày cập nhật của bản **đang chạy** — không bao giờ của
 * nháp, kể cả khi người gửi đang Xem trước. Xuất bản đổi nội dung thì ngày này thành hôm nay (#169,
 * `legalUpdatedAt`). Chưa seed → `null`.
 */
export async function getPrivacyPolicyVersion(): Promise<string | null> {
  const docs = await getLegalDocuments.published()
  return docs.find((doc) => doc.slug === PRIVACY_POLICY_SLUG)?.updatedAt ?? null
}

/** Mọi URL nội dung có route riêng, cho app/sitemap.ts. Khoá Ngừng tuyển không vào sitemap (D18). */
export async function getSitemapContent() {
  const [{ courses }, { blogPosts }, { classJournal }, legalDocuments] = await Promise.all([
    getCatalog(),
    getBlog(),
    getClassJournal(),
    getLegalDocuments(),
  ])
  return {
    courses: courses.map((course) => ({ slug: course.slug })),
    posts: blogPosts.map((post) => ({ slug: post.slug, lastModified: post.publishedAt })),
    journal: classJournal.map((entry) => ({ slug: entry.slug, lastModified: entry.date })),
    legal: legalDocuments.map((doc) => ({ slug: doc.slug, lastModified: doc.updatedAt })),
  }
}
