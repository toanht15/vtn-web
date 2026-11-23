import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { JournalDetail } from "@/components/site/journal-detail"
import { journalEventSchema } from "@/lib/class-journal"
import { pageMetadata } from "@/lib/seo"
import { classJournal, courses, siteUrl } from "@/lib/site-data"

// Trang riêng của một Nhật ký lớp học (CLASS-02 · #107). Pre-render tĩnh mọi slug; slug lạ → 404.

export const dynamicParams = false

export function generateStaticParams() {
  return classJournal.map((entry) => ({ slug: entry.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const entry = classJournal.find((item) => item.slug === slug)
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
  const entry = classJournal.find((item) => item.slug === slug)
  if (!entry) notFound()
  const course = courses.find((item) => item.slug === entry.courseSlug)
  const schema = journalEventSchema(entry, { courseTitle: course?.title ?? "", siteUrl })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <JournalDetail slug={entry.slug} />
    </>
  )
}
