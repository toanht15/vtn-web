import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BlogPostPage } from "@/components/site/blog-post-page"
import { pageMetadata } from "@/lib/seo"
import { getBlogPost, getBlogPostPageContent } from "@/lib/content"

// Render theo request từ DB (#129, ADR-0012). Slug không có trong DB → notFound() → HTTP 404 thật.
// Không dùng generateStaticParams / dynamicParams = false: build không có DB, và danh sách slug chốt lúc
// build sẽ làm bài mới Xuất bản sau đó bị 404 tới lần deploy kế tiếp.

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPost(slug)
  if (!post) return {}
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.image,
    type: "article",
    publishedTime: post.publishedAt,
  })
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const content = await getBlogPostPageContent(slug)
  if (!content) notFound()
  return <BlogPostPage {...content} />
}
