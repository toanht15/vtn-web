import type { MetadataRoute } from "next"

import { blogPosts, classJournal, privacyPolicy, siteUrl, termsOfUse } from "@/lib/site-data"

// Mọi trang có route riêng. Khoá học không có route detail (chỉ /khoa-hoc?course=<slug>, ADR-0006) nên không liệt kê riêng.
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, lastModified?: string) => ({
    url: `${siteUrl}${path}`,
    priority,
    ...(lastModified ? { lastModified } : {}),
  })

  return [
    page("/", 1),
    page("/khoa-hoc", 0.9),
    page("/blog", 0.7),
    page("/lop-hoc-thuc-te", 0.7),
    page("/lien-he", 0.6),
    page("/gioi-thieu", 0.5),
    ...blogPosts.map((post) => page(`/blog/${post.slug}`, 0.6, post.publishedAt)),
    ...classJournal.map((entry) => page(`/lop-hoc-thuc-te/${entry.slug}`, 0.5, entry.date)),
    page(`/${privacyPolicy.slug}`, 0.2, privacyPolicy.updatedAt),
    page(`/${termsOfUse.slug}`, 0.2, termsOfUse.updatedAt),
  ]
}
