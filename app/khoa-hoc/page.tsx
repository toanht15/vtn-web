import { CoursesPage } from "@/components/site/courses-page"
import { getCoursesPageContent } from "@/lib/content"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Khoá học",
  path: "/khoa-hoc",
  description:
    "Danh mục khoá bồi dưỡng, cấp chứng chỉ nghiệp vụ: lịch khai giảng, giảng viên, học phí, chương trình học và đăng ký tư vấn.",
})

export default async function Page() {
  return <CoursesPage {...await getCoursesPageContent()} />
}
