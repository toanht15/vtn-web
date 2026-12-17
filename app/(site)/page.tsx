import { HomePage } from "@/components/site/home-page"
import { getHomeContent } from "@/lib/content"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  path: "/",
  description:
    "Tư vấn tuyển sinh khoá bồi dưỡng Nghiệp vụ sư phạm, Văn thư lưu trữ, Chuyên viên, Kế toán, CDNN Giáo viên… Chứng chỉ do trường đại học, học viện đối tác cấp.",
})

export default async function Page() {
  return <HomePage {...await getHomeContent()} />
}
