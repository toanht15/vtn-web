import { describe, expect, it } from "vitest"

import type { BlogPost } from "@/lib/types"
import { blogPosts } from "@/lib/data/blog"
import {
  ALL_NEWS_TAB_ID,
  HOME_NEWS_LIMIT,
  HOME_NEWS_TABS,
  filterPostsForTab,
  homeHotOffers,
  homePosts,
} from "@/lib/news-tabs"

function post(slug: string, categoryId: string, publishedAt: string): BlogPost {
  return {
    slug,
    title: slug,
    categoryId,
    excerpt: "",
    publishedAt,
    image: "",
    body: "",
  }
}

const posts: BlogPost[] = [
  post("su-kien-1", "su-kien", "2026-03-01"),
  post("cong-dong-1", "cong-dong", "2026-02-01"),
  post("tin-tuc-1", "tin-tuc", "2026-01-01"),
]

describe("HOME_NEWS_TABS", () => {
  it("homepage chỉ có 4 tab: Mới nhất · Sự kiện · Ưu đãi · Tin tức", () => {
    expect(HOME_NEWS_TABS.map((tab) => tab.label)).toEqual([
      "Mới nhất",
      "Sự kiện",
      "Ưu đãi",
      "Tin tức",
    ])
  })
})

describe("filterPostsForTab", () => {
  it('tab "Mới nhất" vẫn hiện bài Cộng đồng dù không có tab riêng', () => {
    expect(filterPostsForTab(ALL_NEWS_TAB_ID, posts).map((p) => p.slug)).toContain("cong-dong-1")
  })

  it("tab theo category chỉ trả bài đúng category đó", () => {
    expect(filterPostsForTab("su-kien", posts).map((p) => p.slug)).toEqual(["su-kien-1"])
  })

  it("không có tab nào lọc riêng Cộng đồng trên homepage", () => {
    expect(HOME_NEWS_TABS.some((tab) => tab.id === "cong-dong")).toBe(false)
  })

  it("sắp xếp ngày đăng giảm dần", () => {
    expect(filterPostsForTab(ALL_NEWS_TAB_ID, posts).map((p) => p.publishedAt)).toEqual([
      "2026-03-01",
      "2026-02-01",
      "2026-01-01",
    ])
  })
})

describe("homePosts", () => {
  const slugs = (list: BlogPost[]) => list.map((item) => item.slug)

  it("tập con cho ra đúng 6 thẻ mỗi tab và đúng Ưu đãi hot như toàn bộ blog", () => {
    const shipped = homePosts(blogPosts)
    for (const tab of HOME_NEWS_TABS) {
      expect(slugs(filterPostsForTab(tab.id, shipped).slice(0, HOME_NEWS_LIMIT))).toEqual(
        slugs(filterPostsForTab(tab.id, blogPosts).slice(0, HOME_NEWS_LIMIT)),
      )
    }
    expect(slugs(homeHotOffers(shipped))).toEqual(slugs(homeHotOffers(blogPosts)))
  })

  it("bỏ bài không tab nào hiện tới", () => {
    const many = Array.from({ length: 10 }, (_, index) => post(`tin-${index}`, "cong-dong", `2026-01-${10 + index}`))
    // Cộng đồng chỉ hiện ở tab "Mới nhất" → chỉ 6 bài mới nhất được gửi xuống.
    expect(slugs(homePosts(many))).toEqual(slugs(many.slice(4)))
  })
})
