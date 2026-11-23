import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BlogPostPage } from "@/components/site/blog-post-page"
import { pageMetadata } from "@/lib/seo"
import { blogPosts } from "@/lib/site-data"

// Pre-render tĩnh mọi bài; slug lạ → 404 thật (trước đây trang client nên tiêu đề/mô tả bài nào cũng giống nhau).
export const dynamicParams = false

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = blogPosts.find((item) => item.slug === slug)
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
  if (!blogPosts.some((post) => post.slug === slug)) notFound()
  return <BlogPostPage slug={slug} />
}
