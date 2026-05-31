import type { Metadata } from "next"

import { BlogPostClient } from "@/app/blog/[slug]/blog-post-client"
import { newsPosts } from "@/lib/site-data"

type BlogPostPageProps = {
  params: Promise<{ slug: string }>
}

function findPost(slug: string) {
  return newsPosts.find((post) => post.slug === slug) ?? newsPosts[0]
}

export function generateStaticParams() {
  return newsPosts
    .filter((post) => post.slug)
    .map((post) => ({
      slug: post.slug,
    }))
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = findPost(slug)

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: `${post.title} | Việt Tinh Nguyên`,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
      type: "article",
      images: [post.image ?? "/images/generated/blog-news-policy.webp"],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.image ?? "/images/generated/blog-news-policy.webp"],
    },
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params

  return <BlogPostClient slug={slug} />
}
