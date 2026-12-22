import { describe, expect, it } from "vitest"

import { blogPosts } from "./blog"

describe("nội dung bài viết", () => {
  // Hotline chỉ nằm ở Thông tin công ty (/admin/cai-dat); số viết cứng trong bài sẽ cũ khi VTN đổi hotline (#209).
  it("không viết cứng số điện thoại", () => {
    const phone = /(?:\+84|0)(?:[ .-]?\d){8,10}/
    const withPhone = blogPosts.filter((post) => phone.test([post.title, post.excerpt, post.body].join("\n")))
    expect(withPhone.map((post) => post.slug)).toEqual([])
  })
})
