import "server-only"

import { recentClasses, publishedReviews, relatedJournal } from "@/lib/class-journal"
import { featuredCourse, listedCategories } from "@/lib/course-catalog"
import { relatedPosts } from "@/lib/blog"
import { homePosts } from "@/lib/news-tabs"
import {
  blogCategories,
  blogHeadbannerSlides,
  blogPosts,
  careerBanner,
  categories,
  classHeadbannerSlides,
  classJournal,
  classProfileStats,
  companyInfo,
  contactHeadbannerSlides,
  courseHeadbannerSlides,
  courses,
  faqs,
  homeHeadbannerSlides,
  navItems,
  privacyPolicy,
  socialLinks,
  studentReviews,
  termsOfUse,
  universities,
} from "@/lib/site-data"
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
// Các hàm là async dù hiện đọc dữ liệu tĩnh: chữ ký đã sẵn cho lúc đọc DB.
// `import "server-only"`: lỡ import từ file client thì build báo lỗi ngay.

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

function courseTitles(): CourseTitles {
  return Object.fromEntries(courses.map((course) => [course.slug, course.title]))
}

// ---- Trang chủ ----

export async function getHomeContent() {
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
    recentClasses: recentClasses(classJournal, courseTitles()),
  }
}

// ---- Khoá học ----

/** /khoa-hoc: Course Detail View cần đủ mọi trường của mọi khoá. */
export async function getCoursesPageContent() {
  return { headbannerSlides: courseHeadbannerSlides, categories, courses }
}

/** Dữ liệu cho Trợ lý tư vấn AI (/api/chat). */
export async function getCourseCatalog() {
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
    courseTitles: courseTitles(),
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
  const titles = courseTitles()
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
