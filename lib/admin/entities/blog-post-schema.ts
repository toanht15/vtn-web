import { z } from "zod"

import { BLOG_POST_ENTITY, type BlogPostValues, HOT_OFFER_CATEGORY, normalizeHashtag } from "@/lib/db/blog-entity"

import { isIsoDate } from "./course-schema"
import { draftText, requiredText, slugText } from "./fields"
import { mediaRefDraft, mediaRefOptional } from "./media-ref"

// Bài viết (BlogPost, bảng `blog_posts` + hashtag) — phần dùng được ở client: schema zod của form và của Xuất
// bản, nhãn trường. Đọc/ghi DB: ./blog-post.ts. Thuật ngữ: CONTEXT.md (BlogPost, Ưu đãi, Gỡ xuống).

export const BLOG_POST_TYPE = BLOG_POST_ENTITY

export type BlogPostData = BlogPostValues

export const BLOG_POST_STATUSES = ["dang_hien", "go_xuong"] as const

/** Giới hạn độ dài thân bài (Markdown). */
const BODY_MAX = 50_000
export const HASHTAG_MAX = 10
const HASHTAG_LENGTH = 40

export const EMPTY_BLOG_POST: BlogPostData = {
  slug: "",
  title: "",
  category: "",
  excerpt: "",
  publishedAt: "",
  status: "dang_hien",
  hotOffer: false,
  body: "",
  hashtags: [],
  image: null,
  imagePath: "",
}

export const blogPostDraftSchema = z.object({
  slug: draftText(80),
  title: draftText(200),
  category: draftText(40),
  excerpt: draftText(600),
  publishedAt: draftText(10),
  status: z.enum(BLOG_POST_STATUSES),
  hotOffer: z.boolean(),
  body: draftText(BODY_MAX),
  hashtags: z.array(draftText(HASHTAG_LENGTH)).max(HASHTAG_MAX * 2, `Tối đa ${HASHTAG_MAX} hashtag.`),
  image: mediaRefDraft(),
  imagePath: draftText(300),
})

/** Câu báo lỗi khi đánh dấu Ưu đãi hot cho bài ngoài chuyên mục Ưu đãi (form + lỗi trigger DB). */
export const HOT_OFFER_ONLY_UU_DAI = "Chỉ bài thuộc chuyên mục Ưu đãi mới đánh dấu Ưu đãi hot được. Đổi chuyên mục hoặc bỏ chọn."

const hashtagsPublishSchema = z
  .array(z.string())
  .transform((tags) => [...new Set(tags.map(normalizeHashtag).filter(Boolean))])
  .refine((tags) => tags.length <= HASHTAG_MAX, `Tối đa ${HASHTAG_MAX} hashtag.`)
  .refine((tags) => tags.every((tag) => tag.length <= HASHTAG_LENGTH), `Mỗi hashtag tối đa ${HASHTAG_LENGTH} ký tự.`)

export const blogPostPublishSchema = z
  .object({
    slug: slugText(),
    title: requiredText(200, "Nhập tiêu đề bài viết."),
    category: z.string().min(1, "Chọn chuyên mục."),
    excerpt: requiredText(600, "Nhập tóm tắt."),
    publishedAt: z.string().refine(isIsoDate, "Nhập ngày đăng."),
    status: z.enum(BLOG_POST_STATUSES),
    hotOffer: z.boolean(),
    body: requiredText(BODY_MAX, "Nhập nội dung bài viết."),
    hashtags: hashtagsPublishSchema,
    image: mediaRefOptional(),
    imagePath: z.string().max(300),
  })
  .superRefine((data, ctx) => {
    if (!data.image && !data.imagePath) ctx.addIssue({ code: "custom", path: ["image"], message: "Chọn ảnh từ Thư viện ảnh." })
    if (data.hotOffer && data.category && data.category !== HOT_OFFER_CATEGORY) {
      ctx.addIssue({ code: "custom", path: ["hotOffer"], message: HOT_OFFER_ONLY_UU_DAI })
    }
  })
  .transform((data) => ({ ...data, imagePath: data.image ? "" : data.imagePath })) satisfies z.ZodType<BlogPostData>

/** Nhãn trường (hộp xác nhận Xuất bản, tab Lịch sử). */
export const BLOG_POST_FIELDS: Record<keyof BlogPostData, string> = {
  title: "Tiêu đề",
  slug: "Đường dẫn",
  category: "Chuyên mục",
  publishedAt: "Ngày đăng",
  excerpt: "Tóm tắt",
  hotOffer: "Ưu đãi hot",
  hashtags: "Hashtag",
  status: "Trạng thái trên site",
  body: "Nội dung",
  image: "Ảnh",
  imagePath: "Ảnh có sẵn",
}

/** Đường dẫn trang bài trên site. */
export const blogPostPath = (slug: string) => `/blog/${encodeURIComponent(slug)}`
