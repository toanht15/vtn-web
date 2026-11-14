import { describe, expect, it } from "vitest"

import type { BlogPost } from "@/lib/types"
import { postsWithHashtag, relatedPosts } from "@/lib/blog"

function post(slug: string, categoryId: string, publishedAt: string, hashtags: string[] = []): BlogPost {
  return { slug, title: slug, categoryId, excerpt: "", publishedAt, image: "", body: "", hashtags }
}

const posts = [
  post("goc", "tin-tuc", "2026-10-01", ["nvsp", "lichthi"]),
  post("cung-cm-cung-tag", "tin-tuc", "2026-08-01", ["nvsp"]),
  post("cung-cm", "tin-tuc", "2026-10-20"),
  post("khac-cm-cung-tag", "su-kien", "2026-10-25", ["nvsp"]),
  post("moi-nhat", "uu-dai", "2026-11-10"),
]

describe("relatedPosts — Bài viết liên quan (POST-05)", () => {
  it("cùng chuyên mục + trùng hashtag trước, rồi bài mới nhất; không gồm chính bài đó", () => {
    expect(relatedPosts(posts[0], posts).map((item) => item.slug)).toEqual([
      "cung-cm-cung-tag",
      "moi-nhat",
      "khac-cm-cung-tag",
      "cung-cm",
    ])
  })
})

describe("postsWithHashtag", () => {
  it("lọc bài theo hashtag, không phân biệt # và hoa thường, mới nhất trước", () => {
    expect(postsWithHashtag("#NVSP", posts).map((item) => item.slug)).toEqual(["khac-cm-cung-tag", "goc", "cung-cm-cung-tag"])
  })
})
