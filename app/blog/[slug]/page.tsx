import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BlogPostPage } from "@/components/site/blog-post-page"
import { pageMetadata } from "@/lib/seo"
import { getBlogPost, getBlogPostPageContent, getBlogSlugs } from "@/lib/content"

// Pre-render tĩnh mọi bài; slug lạ → 404 thật (trước đây trang client nên tiêu đề/mô tả bài nào cũng giống nhau).
export const dynamicParams = false

export async function generateStaticParams() {
  return (await getBlogSlugs()).map((slug) => ({ slug }))
}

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
