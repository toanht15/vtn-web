import type { Metadata } from "next"

import { CoursesClient } from "@/app/khoa-hoc/courses-client"
import { courseCatalog } from "@/lib/site-data"

export const metadata: Metadata = {
  title: "Khóa học",
  description:
    "Danh mục khóa học chứng chỉ, nghiệp vụ sư phạm, văn thư lưu trữ, kỹ năng sống và các chương trình bồi dưỡng tại Việt Tinh Nguyên.",
  openGraph: {
    title: "Khóa học | Việt Tinh Nguyên",
    description: "Chọn khóa học theo danh mục, trường liên kết và mã khóa đang tuyển sinh.",
    url: "/khoa-hoc",
    images: ["/images/generated/course-classroom.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Khóa học | Việt Tinh Nguyên",
    description: "Danh mục khóa học chứng chỉ và bồi dưỡng nghiệp vụ.",
    images: ["/images/generated/course-classroom.webp"],
  },
}

export default function CoursesPage() {
  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: courseCatalog.map((course, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Course",
        name: course.title,
        description: course.audience,
        provider: {
          "@type": "Organization",
          name: "Việt Tinh Nguyên",
          sameAs: "https://www.viettinhnguyen.vn/",
        },
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <CoursesClient />
    </>
  )
}
