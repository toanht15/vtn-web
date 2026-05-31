import type { Metadata } from "next"

import { BlogClient } from "@/app/blog/blog-client"

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Tin tức giáo dục, lịch khai giảng, ưu đãi khóa học và kinh nghiệm học chứng chỉ tại Việt Tinh Nguyên.",
  openGraph: {
    title: "Blog | Việt Tinh Nguyên",
    description: "Cập nhật tin tức giáo dục, ưu đãi tuyển sinh và các bài viết hỗ trợ học viên.",
    url: "/blog",
    images: ["/images/generated/blog-news-policy.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Việt Tinh Nguyên",
    description: "Tin tức giáo dục và ưu đãi khóa học.",
    images: ["/images/generated/blog-news-policy.webp"],
  },
}

export default function BlogPage() {
  return <BlogClient />
}
