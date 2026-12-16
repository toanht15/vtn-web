import { SITE_NAME } from "@/lib/seo"
import { blogPosts, classJournal } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { mainNav, siteFooter, siteSearch } from "./helpers"

// Mở từng trang chính: trả 200, có đúng <h1>, có title của site, có Ô tìm kiếm ở trang có Headbanner,
// có khung chung (menu + chân trang) trừ Giới thiệu — và không ném lỗi JS (fixtures.ts).

const post = blogPosts[0]
const journal = classJournal[0]

type PageCase = {
  name: string
  path: string
  heading: string | RegExp
  /** Ô tìm kiếm nằm trên Headbanner (CONTEXT.md → Ô tìm kiếm). */
  search: boolean
  /** Khung chung SiteHeader + SiteFooter; Giới thiệu cố tình không có (AGENTS.md). */
  shell: boolean
}

const PAGES: PageCase[] = [
  { name: "Trang chủ", path: "/", heading: "Kết nối học tập — Đồng hành phát triển nghề nghiệp", search: true, shell: true },
  { name: "Khoá học", path: "/khoa-hoc", heading: "Danh mục khoá học", search: true, shell: true },
  { name: "Blog", path: "/blog", heading: "Blog", search: true, shell: true },
  { name: "Bài viết", path: `/blog/${post.slug}`, heading: post.title, search: true, shell: true },
  { name: "Lớp học thực tế", path: "/lop-hoc-thuc-te", heading: "Lớp học thực tế", search: true, shell: true },
  { name: "Nhật ký lớp học", path: `/lop-hoc-thuc-te/${journal.slug}`, heading: journal.title, search: false, shell: true },
  { name: "Liên hệ", path: "/lien-he", heading: "Liên hệ Việt Tinh Nguyên", search: true, shell: true },
  { name: "Giới thiệu", path: "/gioi-thieu", heading: /bạn đồng hành/, search: false, shell: false },
]

for (const item of PAGES) {
  test(`mở trang ${item.name} (${item.path})`, async ({ page }) => {
    const response = await page.goto(item.path)
    expect(response?.status(), `HTTP status của ${item.path}`).toBe(200)

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(item.heading, { useInnerText: true })
    await expect(page).toHaveTitle(new RegExp(SITE_NAME))

    const search = siteSearch(page)
    if (item.search) await expect(search).toBeVisible()
    else await expect(search).toHaveCount(0)

    if (item.shell) {
      await expect(mainNav(page)).toBeVisible()
      await expect(siteFooter(page)).toBeVisible()
    } else {
      await expect(mainNav(page)).toHaveCount(0)
      await expect(siteFooter(page)).toHaveCount(0)
    }
  })
}

// Bài viết và nhật ký render theo request từ DB (#129): slug không có trong DB phải là 404 thật, không 200.
for (const path of ["/blog/khong-co-bai-nay", "/lop-hoc-thuc-te/khong-co-nhat-ky-nay"]) {
  test(`slug lạ trả 404 (${path})`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status(), `HTTP status của ${path}`).toBe(404)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("404")
  })
}
