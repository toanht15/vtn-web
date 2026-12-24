import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"

import { BlogPostPage } from "@/components/site/blog-post-page"
import { Markdown } from "@/components/site/markdown"
import { blogPostPath } from "@/lib/blog"
import { pageMetadata } from "@/lib/seo"
import { getBlogPost, getBlogPostPageContent, getRedirect } from "@/lib/content"

// Render theo request từ DB (#129, ADR-0012). Slug không có trong DB → slug cũ của một bài đã đổi đường dẫn thì
// 308 sang đường dẫn hiện tại (#165, bảng `redirects`), không thì notFound() → HTTP 404 thật.
// Không dùng generateStaticParams / dynamicParams = false: build không có DB, và danh sách slug chốt lúc
// build sẽ làm bài mới Xuất bản sau đó bị 404 tới lần deploy kế tiếp.

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPost(slug)
  if (!post) return {}
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: blogPostPath(post.slug),
    image: post.image,
    type: "article",
    publishedTime: post.publishedAt,
  })
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const content = await getBlogPostPageContent(slug)
  if (!content) {
    const target = await getRedirect(blogPostPath(slug))
    if (target) permanentRedirect(target)
    notFound()
  }
  // Server dựng sẵn nội dung Markdown: trình duyệt khỏi tải bộ dựng Markdown.
  const { body, ...post } = content.post
  return <BlogPostPage {...content} post={post} body={<Markdown source={body} className="post-body mt-8" />} />
}
