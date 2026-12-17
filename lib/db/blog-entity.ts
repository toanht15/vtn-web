// Bài viết (BlogPost) như một loại mục của Nháp / Xuất bản (#166): tên loại mục, dữ liệu form, cách đổi dữ
// liệu form thành cột bảng `blog_posts` — dùng chung cho Xuất bản (lib/admin/entities/blog-post.ts) và Xem
// trước (`blogPostOverlay`, `draftHashtags` trong lib/db/read-content.ts). Site không import khu admin, nên
// phần dùng chung nằm ở đây. Chỉ hàm thuần: form client import được.
import { draftBoolean, draftText, type PreviewDraft, type RowOverlay } from "./draft-overlay"
import type * as s from "./schema"

export const BLOG_POST_ENTITY = "blog-post"

/** Chuyên mục duy nhất được có Ưu đãi hot (CONTEXT.md → Ưu đãi; trigger blog_posts_hot_offer_only_uu_dai). */
export const HOT_OFFER_CATEGORY = "uu-dai"

export type BlogPostStatusValue = "dang_hien" | "go_xuong"

/** Dữ liệu form của Bài viết (BlogPostData ở lib/admin/entities/blog-post-schema.ts). */
export type BlogPostValues = {
  slug: string
  title: string
  /**
   * Đường dẫn (slug) của chuyên mục — 5 chuyên mục cố định (CONTEXT.md → BlogPost). Dùng slug thay cho uuid để
   * form và schema Xuất bản kiểm được quy tắc Ưu đãi mà không cần đọc DB.
   */
  category: string
  excerpt: string
  /** YYYY-MM-DD — ngày đăng, site xếp bài mới nhất theo ngày này. */
  publishedAt: string
  status: BlogPostStatusValue
  hotOffer: boolean
  /** Markdown. */
  body: string
  /** Hashtag không có dấu # (vd "nvsp"), theo thứ tự gắn. */
  hashtags: string[]
  /** Ảnh từ Thư viện ảnh: `{ mediaId, alt }` (MediaRef). */
  image: { mediaId: string; alt: string } | null
  /** Ảnh có sẵn trong `public/` (bài seed). Chỉ dùng khi chưa chọn ảnh Thư viện; chọn ảnh mới thì bỏ. */
  imagePath: string
}

type BlogPostRow = typeof s.blogPosts.$inferSelect

/** Hashtag chuẩn: bỏ dấu #, bỏ dấu tiếng Việt, chữ thường, chỉ chữ + số (CHECK hashtags_slug_format). */
export function normalizeHashtag(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
}

/** Cột bảng `blog_posts` từ dữ liệu form (trừ `id`, `position`). `categoryId`: uuid của chuyên mục. */
export const blogPostColumns = (data: BlogPostValues, categoryId: string) => ({
  slug: data.slug,
  title: data.title,
  categoryId,
  excerpt: data.excerpt,
  publishedAt: data.publishedAt,
  image: data.image ? "" : data.imagePath,
  imageMediaId: data.image?.mediaId ?? null,
  imageAlt: data.image?.alt ?? "",
  status: data.status,
  // Trigger blog_posts_hot_offer_only_uu_dai: schema Xuất bản đã chặn, đây chỉ để Xem trước không vẽ sai.
  hotOffer: data.hotOffer,
  body: data.body,
})

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * Xem trước: nháp Bài viết chồng lên dòng `blog_posts`. `categories`: slug chuyên mục → uuid. Thiếu tiêu đề /
 * đường dẫn / chuyên mục / ngày đăng → bỏ qua (bản đang chạy giữ nguyên).
 */
export function blogPostOverlay(categories: ReadonlyMap<string, string>): RowOverlay<BlogPostRow> {
  return {
    entityType: BLOG_POST_ENTITY,
    toRow(data, current) {
      const slug = draftText(data.slug, current?.slug)
      const title = draftText(data.title, current?.title)
      const categoryId = (typeof data.category === "string" && categories.get(data.category)) || current?.categoryId
      const publishedAt = typeof data.publishedAt === "string" && ISO_DATE.test(data.publishedAt) ? data.publishedAt : current?.publishedAt
      if (!slug || !title || !categoryId || !publishedAt) return null
      const text = (key: "excerpt" | "body") => (typeof data[key] === "string" ? (data[key] as string) : (current?.[key] ?? ""))
      const image = data.image as { mediaId?: unknown; alt?: unknown } | null | undefined
      const media =
        image && typeof image === "object" && UUID.test(String(image.mediaId))
          ? { image: "", imageMediaId: String(image.mediaId), imageAlt: typeof image.alt === "string" ? image.alt.trim() : "" }
          : image === null
            ? { image: typeof data.imagePath === "string" ? data.imagePath : (current?.image ?? ""), imageMediaId: null, imageAlt: "" }
            : { image: current?.image ?? "", imageMediaId: current?.imageMediaId ?? null, imageAlt: current?.imageAlt ?? "" }
      const status: BlogPostStatusValue = data.status === "go_xuong" || data.status === "dang_hien" ? data.status : (current?.status ?? "dang_hien")
      const isHotCategory = [...categories].some(([slug, id]) => slug === HOT_OFFER_CATEGORY && id === categoryId)
      return {
        slug,
        title,
        categoryId,
        excerpt: text("excerpt"),
        publishedAt,
        ...media,
        status,
        hotOffer: draftBoolean(data.hotOffer, current?.hotOffer ?? false) && isHotCategory,
        body: text("body"),
      }
    },
  }
}

/** Xem trước: hashtag trong nháp thay hashtag của bài đó. postId → hashtag (đã chuẩn hoá, không trùng). */
export function draftHashtags(drafts: readonly PreviewDraft[]): Map<string, string[]> {
  const result = new Map<string, string[]>()
  for (const draft of drafts) {
    if (draft.entityType !== BLOG_POST_ENTITY || !Array.isArray(draft.data.hashtags)) continue
    const tags = draft.data.hashtags.filter((tag): tag is string => typeof tag === "string").map(normalizeHashtag).filter(Boolean)
    result.set(draft.entityId, [...new Set(tags)])
  }
  return result
}
