import { HomePage } from "@/components/site/home-page"
import { Markdown } from "@/components/site/markdown"
import { getHomeContent } from "@/lib/content"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  path: "/",
  description:
    "Tư vấn tuyển sinh khoá bồi dưỡng Nghiệp vụ sư phạm, Văn thư lưu trữ, Chuyên viên, Kế toán, CDNN Giáo viên… Chứng chỉ do trường đại học, học viện đối tác cấp.",
})

export default async function Page() {
  const { explorer, ...content } = await getHomeContent()
  const instructors = Object.fromEntries(
    explorer.courses.map((course) => [course.slug, <Markdown key={course.slug} source={course.instructors} className="space-y-1" />]),
  )
  return <HomePage {...content} explorer={{ ...explorer, instructors }} />
}
