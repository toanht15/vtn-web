import { describe, expect, it } from "vitest"

import { blogPosts } from "@/lib/site-data"

import { type BlogPostData, blogPostDraftSchema, blogPostPublishSchema, EMPTY_BLOG_POST, HOT_OFFER_ONLY_UU_DAI } from "./blog-post-schema"

// Schema Bài viết (#166): bài seed qua được Xuất bản không đổi gì; Ưu đãi hot chỉ cho chuyên mục Ưu đãi (cùng quy
// tắc với trigger DB); hashtag được chuẩn hoá; Gỡ xuống là một trạng thái hợp lệ.

const fromSeed = (post: (typeof blogPosts)[number]): BlogPostData => ({
  slug: post.slug,
  title: post.title,
  category: post.categoryId,
  excerpt: post.excerpt,
  publishedAt: post.publishedAt,
  status: "dang_hien",
  hotOffer: post.hotOffer ?? false,
  body: post.body,
  hashtags: post.hashtags ?? [],
  image: null,
  imagePath: post.image,
})

const valid: BlogPostData = {
  ...EMPTY_BLOG_POST,
  slug: "bai-moi",
  title: "Bài mới",
  category: "tin-tuc",
  excerpt: "Tóm tắt.",
  publishedAt: "2026-12-17",
  body: "Nội dung.",
  image: { mediaId: "6f1c1a4e-3b8f-4a52-9c3e-2f1d0e9b8a71", alt: "Ảnh lớp học" },
}

const errorPaths = (data: unknown) => {
  const result = blogPostPublishSchema.safeParse(data)
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]))
}

describe("blogPostPublishSchema", () => {
  it("mọi bài seed qua được, không đổi gì", () => {
    for (const post of blogPosts) expect(blogPostPublishSchema.parse(fromSeed(post))).toEqual(fromSeed(post))
  })

  it("Ưu đãi hot ngoài chuyên mục Ưu đãi → lỗi ở trường hotOffer", () => {
    expect(errorPaths({ ...valid, hotOffer: true })).toEqual({ hotOffer: HOT_OFFER_ONLY_UU_DAI })
    expect(errorPaths({ ...valid, category: "uu-dai", hotOffer: true })).toEqual({})
  })

  it("thiếu trường bắt buộc → lỗi đúng trường", () => {
    expect(Object.keys(errorPaths({ ...EMPTY_BLOG_POST })).sort()).toEqual(["body", "category", "excerpt", "image", "publishedAt", "slug", "title"])
    expect(errorPaths({ ...valid, publishedAt: "2026-02-30" })).toEqual({ publishedAt: "Nhập ngày đăng." })
    expect(errorPaths({ ...valid, image: { mediaId: valid.image!.mediaId, alt: " " } })).toEqual({ "image.alt": "Thiếu mô tả ảnh (alt)." })
  })

  it("hashtag: bỏ #, bỏ dấu, chữ thường, không trùng; tối đa 10", () => {
    expect(blogPostPublishSchema.parse({ ...valid, hashtags: ["#NVSP", "Kế toán", "nvsp"] }).hashtags).toEqual(["nvsp", "ketoan"])
    expect(errorPaths({ ...valid, hashtags: Array.from({ length: 11 }, (_, i) => `tag${i}`) })).toEqual({ hashtags: "Tối đa 10 hashtag." })
  })

  it("chọn ảnh Thư viện thì bỏ ảnh có sẵn; Gỡ xuống hợp lệ", () => {
    expect(blogPostPublishSchema.parse({ ...valid, imagePath: "/blog/a.webp" }).imagePath).toBe("")
    expect(blogPostPublishSchema.parse({ ...valid, status: "go_xuong" }).status).toBe("go_xuong")
  })
})

describe("blogPostDraftSchema", () => {
  it("cho phép nháp trống", () => {
    expect(blogPostDraftSchema.safeParse(EMPTY_BLOG_POST).success).toBe(true)
  })
})
