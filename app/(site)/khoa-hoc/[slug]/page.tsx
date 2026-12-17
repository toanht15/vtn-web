import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"

import { CoursePage } from "@/components/site/course-page"
import { getCourse, getCoursePageContent, getRedirect, getSiteSettings } from "@/lib/content"
import { coursePath, courseSchema } from "@/lib/course-catalog"
import { pageMetadata } from "@/lib/seo"
import { siteUrl } from "@/lib/site-config"

// Trang riêng của một Course (ADR-0011): metadata riêng, JSON-LD `Course`, có trong sitemap (khoá đang tuyển).
// Khoá Ngừng tuyển vẫn mở được (ghi rõ đã ngừng tuyển + nút tư vấn), nhưng không vào sitemap.
// Render theo request từ DB (ADR-0012); slug không có trong DB → slug cũ của một khoá đã đổi đường dẫn thì
// 308 sang đường dẫn hiện tại (#165, bảng `redirects`), không thì notFound() → HTTP 404.
// Không dùng generateStaticParams / dynamicParams = false: build không có DB, và danh sách slug chốt lúc
// build sẽ làm khoá mới Xuất bản sau đó bị 404 tới lần deploy kế tiếp.

/** Ngày hôm nay theo giờ Việt Nam (YYYY-MM-DD) — để JSON-LD chọn đúng Đợt đang tuyển. */
function todayInVietnam(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date())
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const found = await getCourse(slug)
  if (!found) return {}
  const { course } = found
  return pageMetadata({
    title: course.title,
    description: course.summary || course.title,
    path: coursePath(course.slug),
    image: course.image,
  })
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [content, { companyInfo }] = await Promise.all([getCoursePageContent(slug), getSiteSettings()])
  if (!content) {
    const target = await getRedirect(coursePath(slug))
    if (target) permanentRedirect(target)
    notFound()
  }
  const schema = courseSchema(content.course, {
    siteUrl,
    providerName: companyInfo.name,
    today: todayInVietnam(),
    stopped: content.stopped,
  })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <CoursePage {...content} />
    </>
  )
}
