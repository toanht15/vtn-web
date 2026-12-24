import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"

import { JournalDetail } from "@/components/site/journal-detail"
import { Markdown } from "@/components/site/markdown"
import { courseTitle, journalEventSchema, journalPath } from "@/lib/class-journal"
import { firstParagraphText } from "@/lib/markdown-text"
import { pageMetadata } from "@/lib/seo"
import { getJournalDetailContent, getJournalEntry, getRedirect } from "@/lib/content"
import { siteUrl } from "@/lib/site-config"

// Trang riêng của một Nhật ký lớp học (CLASS-02 · #107). Render theo request từ DB (#129, ADR-0012);
// slug không có trong DB (hoặc nhật ký đã Gỡ xuống) → slug cũ của một nhật ký đã đổi đường dẫn thì 308 sang
// đường dẫn hiện tại (#165, #197 — bảng `redirects`), không thì notFound() → HTTP 404. Không có
// generateStaticParams: build không có DB.

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const entry = await getJournalEntry(slug)
  if (!entry) return {}
  return pageMetadata({
    title: entry.title,
    description: firstParagraphText(entry.body) || entry.title,
    path: journalPath(entry.slug),
    image: entry.photos[0],
    type: "article",
    publishedTime: entry.date,
  })
}

export default async function JournalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const content = await getJournalDetailContent(slug)
  if (!content) {
    const target = await getRedirect(journalPath(slug))
    if (target) permanentRedirect(target)
    notFound()
  }
  const { entry, courseTitles } = content
  // Server dựng sẵn nội dung Markdown: trình duyệt khỏi tải bộ dựng Markdown.
  const { body, ...shown } = entry
  const schema = journalEventSchema(entry, { courseTitle: courseTitle(entry.courseSlug, courseTitles) ?? "", siteUrl })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <JournalDetail {...content} entry={shown} body={<Markdown source={body} className="post-body mt-8" />} />
    </>
  )
}
