import type { Metadata } from "next"

import { HomeClient } from "@/app/home-client"

export const metadata: Metadata = {
  title: "Khóa học chứng chỉ và bồi dưỡng nghiệp vụ",
  description:
    "Việt Tinh Nguyên tư vấn khóa học chứng chỉ, nghiệp vụ sư phạm, văn thư lưu trữ và các chương trình bồi dưỡng online.",
  openGraph: {
    title: "Việt Tinh Nguyên - Khóa học chứng chỉ và bồi dưỡng nghiệp vụ",
    description:
      "Tìm khóa học phù hợp, nhận tư vấn lộ trình chứng chỉ và cập nhật ưu đãi tuyển sinh mới nhất.",
    url: "/",
    images: ["/images/generated/course-hero.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Việt Tinh Nguyên",
    description: "Khóa học chứng chỉ và bồi dưỡng nghiệp vụ online.",
    images: ["/images/generated/course-hero.webp"],
  },
}

export default function HomePage() {
  return <HomeClient />
}
