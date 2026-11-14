import type { BlogPost } from "@/lib/types"

// Quy tắc Blog (CONTEXT.md → BlogPost). Hàm thuần.

const byNewest = (a: BlogPost, b: BlogPost) => b.publishedAt.localeCompare(a.publishedAt)
const normalizeTag = (tag: string) => tag.replace(/^#/, "").trim().toLowerCase()

/** Bài viết liên quan: cùng chuyên mục và trùng hashtag trước, phần còn lại theo bài mới nhất. */
export function relatedPosts(post: BlogPost, posts: BlogPost[]): BlogPost[] {
  const tags = new Set((post.hashtags ?? []).map(normalizeTag))
  const others = posts.filter((item) => item.slug !== post.slug)
  const isClose = (item: BlogPost) =>
    item.categoryId === post.categoryId && (item.hashtags ?? []).some((tag) => tags.has(normalizeTag(tag)))
  return [...others.filter(isClose).sort(byNewest), ...others.filter((item) => !isClose(item)).sort(byNewest)]
}

/** Bài có hashtag này (bấm hashtag cuối bài), mới nhất trước. */
export function postsWithHashtag(tag: string, posts: BlogPost[]): BlogPost[] {
  const wanted = normalizeTag(tag)
  return posts.filter((item) => (item.hashtags ?? []).some((value) => normalizeTag(value) === wanted)).sort(byNewest)
}
