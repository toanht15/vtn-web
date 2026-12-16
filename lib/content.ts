import "server-only"

import { unstable_cache } from "next/cache"

import { recentClasses, publishedReviews, relatedJournal } from "@/lib/class-journal"
import { featuredCourse, listedCategories } from "@/lib/course-catalog"
import { relatedPosts } from "@/lib/blog"
import { homePosts } from "@/lib/news-tabs"
import {
  blogCategories,
  blogHeadbannerSlides,
  blogPosts,
  careerBanner,
  classHeadbannerSlides,
  classJournal,
  classProfileStats,
  companyInfo,
  contactHeadbannerSlides,
  courseHeadbannerSlides,
  faqs,
  homeHeadbannerSlides,
  navItems,
  privacyPolicy,
  socialLinks,
  studentReviews,
  termsOfUse,
} from "@/lib/site-data"
import { CONTENT_REVALIDATE_SECONDS, CONTENT_TAGS } from "@/lib/content-tags"
import { readCatalog, type CourseCatalog } from "@/lib/db/read-content"
import { getContentDb } from "@/lib/db/server"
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
// lib/data (luật ESLint chặn) — nhờ vậy nội dung đầy đủ không bị đóng vào JS trình duyệt, và khi
// #128/#129 chuyển sang Postgres chỉ thân các hàm dưới đây đổi, UI giữ nguyên.
//
// Nguồn: Khoá học, Đợt, Danh mục, Trường đọc từ Postgres (#128) qua `getCatalog()`, có cache theo tag
// (lib/content-tags.ts). Bài viết, nhật ký lớp học, banner, cài đặt site vẫn đọc lib/data — #129.
// `import "server-only"`: lỡ import từ file client thì build báo lỗi ngay.

/**
 * Danh mục khoá học từ DB, cache trong Data Cache của Next với tag `CONTENT_TAGS.courses`: mọi trang và
 * Route Handler trong cùng tiến trình dùng chung một bản, chỉ đọc lại DB khi tag bị revalidate hoặc quá
 * CONTENT_REVALIDATE_SECONDS. Đổi hình dạng `CourseCatalog` thì tăng phần "v…" của key để không đọc
 * nhầm bản cache cũ.
 */
export const getCatalog: () => Promise<CourseCatalog> = unstable_cache(
  async () => readCatalog(getContentDb()),
  ["content", "catalog", "v1"],
  { tags: [CONTENT_TAGS.courses], revalidate: CONTENT_REVALIDATE_SECONDS },
)

// ---- Dùng chung ----

/** Header, footer, thông tin công ty — app/layout.tsx đưa vào SiteSettingsProvider. */
export async function getSiteSettings(): Promise<SiteSettings> {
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
const hotOfferCards = () => blogPosts.filter((post) => post.hotOffer).slice(0, 3).map(summary)

// ---- Trang chủ ----

export async function getHomeContent() {
  const { categories, courses, courseTitles } = await getCatalog()
  const explorerCategories = listedCategories(categories)
  return {
    headbannerSlides: homeHeadbannerSlides,
    careerBanner,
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
  const { categories, courses } = await getCatalog()
  return { headbannerSlides: courseHeadbannerSlides, categories, courses }
}

/** Dữ liệu cho Trợ lý tư vấn AI (/api/chat) — chỉ khoá đang tuyển (ADR-0004: điểm đọc tri thức duy nhất). */
export async function getCourseCatalog() {
  const { courses, categories, universities } = await getCatalog()
  return { courses, categories, universities }
}

// ---- Blog ----

export async function getBlogSlugs(): Promise<string[]> {
  return blogPosts.map((post) => post.slug)
}

export async function getBlogPageContent() {
  return {
    headbannerSlides: blogHeadbannerSlides,
    blogCategories,
    posts: blogPosts.map(summary),
    hotOffers: hotOfferCards(),
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  return blogPosts.find((post) => post.slug === slug) ?? null
}

/** Trang bài viết: bài đầy đủ; bài liên quan và Ưu đãi hot chỉ cần thẻ. */
export async function getBlogPostPageContent(slug: string) {
  const post = await getBlogPost(slug)
  if (!post) return null
  return {
    headbannerSlides: blogHeadbannerSlides,
    blogCategories,
    post,
    related: relatedPosts(post, blogPosts).slice(0, 6).map(summary),
    hotOffers: hotOfferCards(),
  }
}

// ---- Lớp học thực tế ----

export async function getJournalSlugs(): Promise<string[]> {
  return classJournal.map((entry) => entry.slug)
}

export async function getClassJournalPageContent() {
  return {
    headbannerSlides: classHeadbannerSlides,
    entries: classJournal,
    courseTitles: (await getCatalog()).courseTitles,
    reviews: publishedReviews(studentReviews),
    profileStats: classProfileStats,
  }
}

export async function getJournalEntry(slug: string): Promise<ClassJournalEntry | null> {
  return classJournal.find((entry) => entry.slug === slug) ?? null
}

export async function getJournalDetailContent(slug: string) {
  const entry = await getJournalEntry(slug)
  if (!entry) return null
  const related = relatedJournal(entry, classJournal)
  const titles = (await getCatalog()).courseTitles
  // Chỉ tên các khoá trang này nhắc tới.
  const shownTitles: CourseTitles = Object.fromEntries(
    [entry, ...related].filter((item) => titles[item.courseSlug]).map((item) => [item.courseSlug, titles[item.courseSlug]]),
  )
  return { entry, related, courseTitles: shownTitles }
}

// ---- Liên hệ, pháp lý, sitemap ----

export async function getContactPageContent() {
  return { headbannerSlides: contactHeadbannerSlides, faqs }
}

export async function getLegalDocument(kind: "privacy" | "terms"): Promise<LegalDocument> {
  return kind === "privacy" ? privacyPolicy : termsOfUse
}

/** Mọi URL nội dung có route riêng, cho app/sitemap.ts. */
export async function getSitemapContent() {
  return {
    posts: blogPosts.map((post) => ({ slug: post.slug, lastModified: post.publishedAt })),
    journal: classJournal.map((entry) => ({ slug: entry.slug, lastModified: entry.date })),
    legal: [privacyPolicy, termsOfUse].map((doc) => ({ slug: doc.slug, lastModified: doc.updatedAt })),
  }
}
