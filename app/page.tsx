import { HomePage } from "@/components/site/home-page"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  path: "/",
  description:
    "Tư vấn tuyển sinh khoá bồi dưỡng Nghiệp vụ sư phạm, Văn thư lưu trữ, Chuyên viên, Kế toán, CDNN Giáo viên… Chứng chỉ do trường đại học, học viện đối tác cấp.",
})

export default function Page() {
  return <HomePage />
}
