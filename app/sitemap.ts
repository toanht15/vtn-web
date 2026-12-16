import type { MetadataRoute } from "next"

import { getSitemapContent } from "@/lib/content"
import { siteUrl } from "@/lib/site-data"

// Mọi trang có route riêng. Khoá học chưa có route detail (chỉ /khoa-hoc?course=<slug>, ADR-0006) nên không liệt kê riêng.
// Khi có /khoa-hoc/[slug] (ADR-0011): lấy danh sách từ getCatalog() — chỉ khoá đang tuyển, khoá Ngừng tuyển không vào sitemap (D18).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts, journal, legal } = await getSitemapContent()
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
    ...posts.map((post) => page(`/blog/${post.slug}`, 0.6, post.lastModified)),
    ...journal.map((entry) => page(`/lop-hoc-thuc-te/${entry.slug}`, 0.5, entry.lastModified)),
    ...legal.map((doc) => page(`/${doc.slug}`, 0.2, doc.lastModified)),
  ]
}
