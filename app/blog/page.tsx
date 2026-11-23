import { BlogPage } from "@/components/site/blog-page"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Blog",
  path: "/blog",
  description: "Tin tức, sự kiện, ưu đãi học phí và tài liệu tham khảo cho học viên các khoá bồi dưỡng nghiệp vụ.",
})

export default function Page() {
  return <BlogPage />
}
