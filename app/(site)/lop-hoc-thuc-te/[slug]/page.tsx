import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { JournalDetail } from "@/components/site/journal-detail"
import { courseTitle, journalEventSchema } from "@/lib/class-journal"
import { pageMetadata } from "@/lib/seo"
import { getJournalDetailContent, getJournalEntry } from "@/lib/content"
import { siteUrl } from "@/lib/site-config"

// Trang riêng của một Nhật ký lớp học (CLASS-02 · #107). Render theo request từ DB (#129, ADR-0012);
// slug không có trong DB → notFound() → HTTP 404. Không có generateStaticParams: build không có DB.

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const entry = await getJournalEntry(slug)
  if (!entry) return {}
  return pageMetadata({
    title: entry.title,
    description: entry.body.split("\n\n")[0],
    path: `/lop-hoc-thuc-te/${entry.slug}`,
    image: entry.photos[0],
    type: "article",
    publishedTime: entry.date,
  })
}

export default async function JournalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const content = await getJournalDetailContent(slug)
  if (!content) notFound()
  const { entry, courseTitles } = content
  const schema = journalEventSchema(entry, { courseTitle: courseTitle(entry.courseSlug, courseTitles) ?? "", siteUrl })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <JournalDetail {...content} />
    </>
  )
}
