import { AboutPage } from "@/components/site/about-page"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Giới thiệu",
  path: "/gioi-thieu",
  description: "Việt Tinh Nguyên là bạn đồng hành phát triển công việc của bạn.",
})

export default function Page() {
  return <AboutPage />
}
