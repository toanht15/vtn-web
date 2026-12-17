// Ảnh chụp toàn bộ nội dung site, cùng một hình dạng dù đọc từ file `lib/data` hay từ DB.
// Seed ghi `contentFromFiles()` vào DB; test đọc lại bằng `readContent(db)` và so khớp từng thực thể.
import type { CareerBanner } from "@/lib/career-banner"
import { blogCategories, blogPosts } from "@/lib/data/blog"
import { classJournal, classProfileStats, studentReviews } from "@/lib/data/class-journal"
import { categories, courses, universities } from "@/lib/data/courses"
import { privacyPolicy, termsOfUse } from "@/lib/data/legal"
import {
  blogHeadbannerSlides,
  careerBanner,
  classHeadbannerSlides,
  companyInfo,
  contactHeadbannerSlides,
  courseHeadbannerSlides,
  faqs,
  homeHeadbannerSlides,
  headbannerTitles,
  partnerBadges,
  socialLinks,
} from "@/lib/data/site"
import type {
  BlogCategory,
  BlogPost,
  Category,
  ClassJournalEntry,
  ClassProfileStat,
  CompanyInfo,
  Course,
  FaqItem,
  HeadbannerSlide,
  LegalDocument,
  PartnerBadge,
  SocialLink,
  StudentReview,
  University,
} from "@/lib/types"

import { headbannerPage } from "./schema"

export type HeadbannerPage = (typeof headbannerPage.enumValues)[number]

export type ContentSnapshot = {
  categories: Category[]
  universities: University[]
  courses: Course[]
  blogCategories: BlogCategory[]
  blogPosts: BlogPost[]
  classJournal: ClassJournalEntry[]
  studentReviews: StudentReview[]
  classProfileStats: ClassProfileStat[]
  headbannerSlides: Record<HeadbannerPage, HeadbannerSlide[]>
  /** <h1> ẩn của từng trang; rỗng = trang có <h1> thật. */
  headbannerTitles: Record<HeadbannerPage, string>
  careerBanner: CareerBanner
  companyInfo: CompanyInfo
  socialLinks: SocialLink[]
  faqs: FaqItem[]
  partnerBadges: PartnerBadge[]
  legalDocuments: LegalDocument[]
}

/** Nội dung hiện có trong `lib/data` — nguồn của seed. */
export function contentFromFiles(): ContentSnapshot {
  return {
    categories,
    universities,
    courses,
    blogCategories,
    blogPosts,
    classJournal,
    studentReviews,
    classProfileStats,
    headbannerSlides: {
      home: homeHeadbannerSlides,
      "khoa-hoc": courseHeadbannerSlides,
      blog: blogHeadbannerSlides,
      "lien-he": contactHeadbannerSlides,
      "lop-hoc-thuc-te": classHeadbannerSlides,
    },
    headbannerTitles,
    careerBanner,
    companyInfo,
    socialLinks,
    faqs,
    partnerBadges,
    legalDocuments: [privacyPolicy, termsOfUse],
  }
}
