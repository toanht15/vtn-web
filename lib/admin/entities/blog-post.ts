import { asc, eq, inArray, sql } from "drizzle-orm"

import type { EntityDefinition } from "@/lib/admin-kit/publishing/types"
import { blogPostPath } from "@/lib/blog"
import { blogPostColumns } from "@/lib/db/blog-entity"
import { syncRedirect } from "@/lib/db/redirects"
import { blogCategories, blogPostHashtags, blogPosts, hashtags } from "@/lib/db/schema"

import { MEDIA_USAGE_FK, setMediaUsages } from "../media-usages"
import type { DbOrTx, DbTx } from "../publishing-store"
import { BLOG_POST_TYPE, type BlogPostData, blogPostDraftSchema, blogPostPublishSchema, HOT_OFFER_ONLY_UU_DAI } from "./blog-post-schema"
import { constraintErrors } from "./db-errors"

// Bài viết: đọc/ghi bảng `blog_posts` + `blog_post_hashtags` cho cơ chế Nháp / Xuất bản (#166). Ràng buộc DB
// giữ nguyên (#127): slug unique, hot_offer chỉ cho chuyên mục `uu-dai` (trigger, migration 0001). Gỡ xuống
// thay cho xoá (D18): bài đã lên site không xoá được — `deletePublished` không có, Vùng nguy hiểm chỉ xoá nháp.

type PostRow = typeof blogPosts.$inferSelect

class UnknownBlogCategoryError extends Error {}

const toBlogPostData = (row: PostRow, category: string, tags: string[]): BlogPostData => ({
  slug: row.slug,
  title: row.title,
  category,
  excerpt: row.excerpt,
  publishedAt: row.publishedAt,
  status: row.status,
  hotOffer: row.hotOffer,
  body: row.body,
  hashtags: tags,
  image: row.imageMediaId ? { mediaId: row.imageMediaId, alt: row.imageAlt } : null,
  imagePath: row.imageMediaId ? "" : row.image,
})

/** Hashtag của các bài, theo thứ tự gắn: postId → slug hashtag. */
async function hashtagsOf(db: DbOrTx, postIds?: string[]): Promise<Map<string, string[]>> {
  const rows = await db
    .select({ postId: blogPostHashtags.postId, slug: hashtags.slug })
    .from(blogPostHashtags)
    .innerJoin(hashtags, eq(hashtags.id, blogPostHashtags.hashtagId))
    .where(postIds ? inArray(blogPostHashtags.postId, postIds) : undefined)
    .orderBy(asc(blogPostHashtags.position))
  const result = new Map<string, string[]>()
  for (const row of rows) result.set(row.postId, [...(result.get(row.postId) ?? []), row.slug])
  return result
}

/** Gắn hashtag theo đúng danh sách trên form: tạo hashtag chưa có, thay toàn bộ liên kết cũ. */
async function writeHashtags(db: DbOrTx, postId: string, tags: string[]) {
  await db.delete(blogPostHashtags).where(eq(blogPostHashtags.postId, postId))
  if (!tags.length) return
  await db
    .insert(hashtags)
    .values(tags.map((slug) => ({ slug })))
    .onConflictDoNothing({ target: hashtags.slug })
  const rows = await db.select({ id: hashtags.id, slug: hashtags.slug }).from(hashtags).where(inArray(hashtags.slug, tags))
  const ids = new Map(rows.map((row) => [row.slug, row.id]))
  await db.insert(blogPostHashtags).values(tags.map((slug, position) => ({ postId, hashtagId: ids.get(slug)!, position })))
}

const FIELD_ERRORS = constraintErrors({
  blog_posts_slug_unique: { slug: "Đường dẫn này đã có bài khác dùng." },
  blog_posts_slug_format: { slug: "Chỉ dùng chữ thường không dấu, số và dấu gạch nối." },
  blog_posts_hot_offer_only_uu_dai: { hotOffer: HOT_OFFER_ONLY_UU_DAI },
  blog_posts_category_id_blog_categories_id_fk: { category: "Chuyên mục này không còn. Chọn chuyên mục khác." },
  blog_posts_image_media_id_media_id_fk: { image: "Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác." },
  [MEDIA_USAGE_FK]: { image: "Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác." },
  hashtags_slug_format: { hashtags: "Hashtag chỉ gồm chữ không dấu và số." },
})

export const blogPostEntity: EntityDefinition<BlogPostData, DbOrTx> = {
  type: BLOG_POST_TYPE,
  draftSchema: blogPostDraftSchema,
  publishSchema: blogPostPublishSchema,
  label: (data) => String(data.title || data.slug || "Bài viết chưa đặt tên"),
  async readPublished(db, id) {
    const [found] = await db
      .select({ row: blogPosts, category: blogCategories.slug })
      .from(blogPosts)
      .innerJoin(blogCategories, eq(blogCategories.id, blogPosts.categoryId))
      .where(eq(blogPosts.id, id))
    if (!found) return null
    return toBlogPostData(found.row, found.category, (await hashtagsOf(db, [id])).get(id) ?? [])
  },
  async writePublished(db, id, data, before) {
    const [category] = await db.select({ id: blogCategories.id }).from(blogCategories).where(eq(blogCategories.slug, data.category))
    if (!category) throw new UnknownBlogCategoryError(data.category)
    const values = blogPostColumns(data, category.id)
    if (before) {
      await db.update(blogPosts).set(values).where(eq(blogPosts.id, id))
    } else {
      // Bài mới đứng cuối (site xếp theo ngày đăng; `position` chỉ là thứ tự nhập).
      await db.insert(blogPosts).values({
        id,
        ...values,
        position: sql`(select coalesce(max(${blogPosts.position}), -1) + 1 from ${blogPosts})`,
      })
    }
    await writeHashtags(db, id, data.hashtags)
    await setMediaUsages(db as DbTx, BLOG_POST_TYPE, id, { image: data.image?.mediaId })
    // Đổi đường dẫn → link cũ chuyển 308 sang link mới (#165); đường dẫn mới không còn là nguồn chuyển hướng.
    await syncRedirect(db, before ? blogPostPath(before.slug) : null, blogPostPath(data.slug))
  },
  dbErrorToFields: (error) =>
    error instanceof UnknownBlogCategoryError ? { category: "Chuyên mục này không còn. Chọn chuyên mục khác." } : FIELD_ERRORS(error),
  // Không có `deletePublished`: bài đã lên site chỉ Gỡ xuống (D18). Xoá chỉ dùng cho bài chưa từng Xuất bản.
}

/** Bài đang chạy (kể cả Gỡ xuống) cho màn danh sách: dữ liệu + tên chuyên mục. */
export async function listPublishedBlogPosts(db: DbOrTx) {
  const [rows, tags] = await Promise.all([
    db
      .select({ row: blogPosts, category: blogCategories.slug, categoryLabel: blogCategories.label })
      .from(blogPosts)
      .innerJoin(blogCategories, eq(blogCategories.id, blogPosts.categoryId))
      .orderBy(asc(blogPosts.position)),
    hashtagsOf(db),
  ])
  return rows.map(({ row, category, categoryLabel }) => ({
    id: row.id,
    data: toBlogPostData(row, category, tags.get(row.id) ?? []),
    categoryLabel,
  }))
}

/** 5 chuyên mục cố định để chọn trong form / lọc danh sách: slug + tên. */
export async function blogCategoryOptions(db: DbOrTx) {
  return db.select({ slug: blogCategories.slug, label: blogCategories.label }).from(blogCategories).orderBy(asc(blogCategories.position))
}

export type BlogCategoryOption = Awaited<ReturnType<typeof blogCategoryOptions>>[number]
