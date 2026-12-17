import { permanentRedirect } from "next/navigation"

import { CoursesPage } from "@/components/site/courses-page"
import { getCourse, getCoursesPageContent, getRedirect } from "@/lib/content"
import { coursePath } from "@/lib/course-catalog"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Khoá học",
  path: "/khoa-hoc",
  description:
    "Danh mục khoá bồi dưỡng, cấp chứng chỉ nghiệp vụ: lịch khai giảng, giảng viên, học phí, chương trình học và đăng ký tư vấn.",
})

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Link cũ /khoa-hoc?course=<slug> (ADR-0002) → 308 sang trang riêng của khoá (ADR-0011), để link đã chia sẻ
  // và thứ hạng tìm kiếm chuyển sang URL mới. Slug cũ của khoá đã đổi đường dẫn → thẳng tới đường dẫn hiện
  // tại (#165). Slug lạ → bỏ qua, hiện /khoa-hoc như thường.
  const { course } = await searchParams
  const slug = Array.isArray(course) ? course[0] : course
  if (slug) {
    if (await getCourse(slug)) permanentRedirect(coursePath(slug))
    const target = await getRedirect(coursePath(slug))
    if (target) permanentRedirect(target)
  }

  return <CoursesPage {...await getCoursesPageContent()} />
}
