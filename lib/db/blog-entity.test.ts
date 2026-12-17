import { describe, expect, it } from "vitest"

import { BLOG_POST_ENTITY, blogPostColumns, blogPostOverlay, draftHashtags, normalizeHashtag } from "./blog-entity"
import { overlayRows } from "./draft-overlay"
import type * as s from "./schema"

// Bài viết dùng chung cho Xuất bản và Xem trước (#166): đổi form → cột, chồng nháp lên dòng `blog_posts`.

const categories = new Map([
  ["tin-tuc", "11111111-1111-4111-8111-111111111111"],
  ["uu-dai", "22222222-2222-4222-8222-222222222222"],
])

const row: typeof s.blogPosts.$inferSelect = {
  id: "33333333-3333-4333-8333-333333333333",
  slug: "bai-cu",
  title: "Bài cũ",
  categoryId: categories.get("uu-dai")!,
  excerpt: "Tóm tắt cũ",
  publishedAt: "2026-01-01",
  image: "/blog/cu.webp",
  imageMediaId: null,
  imageAlt: "",
  status: "dang_hien",
  hotOffer: true,
  body: "Thân bài cũ",
  position: 0,
}

const draft = (entityId: string, data: Record<string, unknown>) => ({ entityType: BLOG_POST_ENTITY, entityId, data })

describe("normalizeHashtag", () => {
  it("bỏ #, dấu, khoảng trắng; chữ thường", () => {
    expect(normalizeHashtag("#Kế Toán")).toBe("ketoan")
    expect(normalizeHashtag("Đào-tạo")).toBe("daotao")
    expect(normalizeHashtag("##")).toBe("")
  })
})

describe("blogPostColumns", () => {
  it("ảnh Thư viện → image rỗng; ảnh có sẵn → image_media_id null", () => {
    const base = { slug: "a", title: "A", category: "tin-tuc", excerpt: "", publishedAt: "2026-12-17", status: "dang_hien" as const, hotOffer: false, body: "", hashtags: [] }
    expect(blogPostColumns({ ...base, image: { mediaId: "m", alt: "x" }, imagePath: "/a.webp" }, "c")).toMatchObject({ image: "", imageMediaId: "m", imageAlt: "x", categoryId: "c" })
    expect(blogPostColumns({ ...base, image: null, imagePath: "/a.webp" }, "c")).toMatchObject({ image: "/a.webp", imageMediaId: null, imageAlt: "" })
  })
})

describe("Xem trước: blogPostOverlay", () => {
  const overlay = blogPostOverlay(categories)

  it("nháp sửa bài đang chạy; đổi sang chuyên mục khác thì Ưu đãi hot không hiện", () => {
    const [result] = overlayRows([row], [draft(row.id, { title: "Bài sửa", category: "tin-tuc", status: "go_xuong" })], overlay)
    expect(result).toMatchObject({ title: "Bài sửa", categoryId: categories.get("tin-tuc"), hotOffer: false, status: "go_xuong", body: "Thân bài cũ" })
  })

  it("bài mới thiếu tiêu đề hoặc ngày đăng → bỏ qua; đủ → thêm vào cuối", () => {
    const id = "44444444-4444-4444-8444-444444444444"
    expect(overlayRows([row], [draft(id, { slug: "moi", title: "", category: "tin-tuc", publishedAt: "2026-12-17" })], overlay)).toHaveLength(1)
    expect(overlayRows([row], [draft(id, { slug: "moi", title: "Mới", category: "tin-tuc", publishedAt: "" })], overlay)).toHaveLength(1)
    const rows = overlayRows([row], [draft(id, { slug: "moi", title: "Mới", category: "tin-tuc", publishedAt: "2026-12-17", body: "x", image: null, imagePath: "" })], overlay)
    expect(rows[1]).toMatchObject({ id, slug: "moi", position: 1, status: "dang_hien" })
  })

  it("hashtag trong nháp được chuẩn hoá", () => {
    expect(draftHashtags([draft(row.id, { hashtags: ["#NVSP", "nvsp", 3] })]).get(row.id)).toEqual(["nvsp"])
  })
})
