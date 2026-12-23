import type { Page } from "@playwright/test"
import sharp from "sharp"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { BLOG_POST_FIELDS, blogPostPath, HOT_OFFER_ONLY_UU_DAI } from "@/lib/admin/entities/blog-post-schema"
import { adminToday } from "@/lib/admin/format"

import { expect, test } from "./fixtures"
import { adminNav, adminStatus as status, expectRedirect, publishConfirmed, signInAdmin, siteSearch } from "./helpers"

// Màn Bài viết (#166): tạo bài mới (ảnh Thư viện, hashtag, Markdown) → Ưu đãi hot ngoài chuyên mục Ưu đãi bị báo
// lỗi ở form → Xuất bản → có trên /blog, sitemap, Ô tìm kiếm → đổi đường dẫn hai lần, link cũ 308 thẳng tới link
// cuối (#165) → Gỡ xuống → bài rời site (404), còn trong Trang quản trị. Bài có đường dẫn riêng mỗi lần chạy và kết thúc ở trạng thái Gỡ xuống, nên site trở lại như cũ.
test.describe.configure({ mode: "serial" })

const stamp = Date.now().toString(36)
const slug = `e2e-bai-viet-${stamp}`
const title = `Bài viết E2E ${stamp}`
const imageFile = `e2e-bai-viet-${stamp}.png`

/** Đăng nhập (nếu chưa), mở màn Bài viết. */
async function openBlogAdmin(page: Page) {
  await page.goto("/admin")
  if (new URL(page.url()).pathname.startsWith("/admin/dang-nhap")) await signInAdmin(page)
  await adminNav(page).getByRole("link", { name: "Bài viết" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Bài viết" })).toBeVisible()
}

test("tạo bài → Xuất bản → /blog, sitemap, Ô tìm kiếm → Gỡ xuống → rời site, còn trong admin", async ({ page, context, request }) => {
  // Ảnh cho bài: upload một ảnh màu trơn đúng cỡ "Ảnh khoá học / bài viết".
  const png = await sharp({ create: { width: 1600, height: 1000, channels: 3, background: { r: 82, g: 70, b: 242 } } }).png().toBuffer()
  await openBlogAdmin(page)
  await page.goto("/admin/thu-vien-anh")
  await page.getByLabel("Chọn ảnh để tải lên").setInputFiles({ name: imageFile, mimeType: "image/png", buffer: png })
  await expect(page.getByText("Đã tải lên 1 ảnh.")).toBeVisible()

  // 1. Bài mới: Thông tin chung.
  await openBlogAdmin(page)
  await page.getByRole("link", { name: "Thêm bài viết" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Bài viết mới" })).toBeVisible()
  await page.getByRole("textbox", { name: BLOG_POST_FIELDS.title, exact: true }).fill(title)
  await page.getByLabel(BLOG_POST_FIELDS.slug).fill(slug)
  await page.getByLabel(BLOG_POST_FIELDS.category).selectOption({ label: "Tin tức" })
  await expect(page.getByLabel(BLOG_POST_FIELDS.publishedAt)).toHaveValue(adminToday())
  await page.getByLabel(BLOG_POST_FIELDS.excerpt).fill("Tóm tắt bài viết E2E.")
  await page.getByLabel("Ưu đãi hot").check()
  const hashtags = page.getByLabel(BLOG_POST_FIELDS.hashtags)
  await hashtags.fill(`#E2E${stamp}`)
  await hashtags.press("Enter")
  await expect(page.getByRole("list", { name: "Hashtag đã gắn" })).toHaveText(`#e2e${stamp}`)

  // 2. Nội dung Markdown + ảnh từ Thư viện.
  await page.getByRole("tab", { name: "Nội dung" }).click()
  await page.getByRole("textbox", { name: BLOG_POST_FIELDS.body, exact: true }).click()
  await page.keyboard.type("Nội dung bài viết E2E.")
  await page.getByRole("tab", { name: "Ảnh" }).click()
  const field = page.getByRole("group", { name: BLOG_POST_FIELDS.image })
  await field.getByRole("button", { name: "Chọn từ Thư viện ảnh" }).click()
  const picker = page.getByRole("dialog", { name: "Chọn từ Thư viện ảnh" })
  await picker.getByRole("searchbox").fill(imageFile)
  await picker.getByRole("list", { name: "Ảnh trong thư viện" }).getByRole("button", { name: new RegExp(imageFile) }).click()
  await picker.getByRole("button", { name: "Chọn ảnh" }).click()
  await expect(picker).toBeHidden()
  await field.getByLabel("Mô tả ảnh (alt)").fill("Ảnh minh hoạ bài E2E")

  // 3. Ưu đãi hot ngoài chuyên mục Ưu đãi → không mở hộp xác nhận, về tab Thông tin chung, báo lỗi ở ô.
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await expect(page.getByRole("dialog", { name: M.publishDialog.title })).toHaveCount(0)
  await expect(page.getByRole("tab", { name: "Thông tin chung" })).toHaveAttribute("aria-selected", "true")
  await expect(page.getByText(HOT_OFFER_ONLY_UU_DAI)).toBeVisible()
  await page.getByLabel("Ưu đãi hot").uncheck()

  // 4. Xuất bản → chuyển sang trang sửa của bài (mở lại từ server: "Khớp với bản trên site").
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  const dialog = page.getByRole("dialog", { name: M.publishDialog.title })
  await expect(dialog.getByRole("list", { name: "Các trường đã đổi" })).toContainText(BLOG_POST_FIELDS.hashtags)
  await dialog.getByRole("button", { name: M.publishDialog.confirm }).click()
  await expect(page.getByText(M.toast.published)).toBeVisible()
  await expect(page).toHaveURL(/\/admin\/bai-viet\/[0-9a-f-]{36}$/)
  await expect(status(page)).toHaveText(M.status.published)

  // Ô "Khách đang thấy trên site": bản vừa lên, có link mở trang bài.
  const live = page.getByRole("region", { name: "Khách đang thấy trên site" })
  await expect(live).toContainText(title)
  await expect(live.getByRole("link", { name: "Mở trang trên site" })).toHaveAttribute("href", blogPostPath(slug))

  // 5. Site: /blog, trang bài, sitemap, Ô tìm kiếm.
  const site = await context.newPage()
  await site.goto("/blog")
  await expect(site.getByRole("link", { name: new RegExp(title) }).first()).toBeVisible()
  await site.goto(blogPostPath(slug))
  await expect(site.getByRole("heading", { level: 1, name: title })).toBeVisible()
  await expect(site.getByText("Nội dung bài viết E2E.")).toBeVisible()
  await expect(site.getByRole("link", { name: `#e2e${stamp}` })).toBeVisible()
  expect(await (await request.get("/sitemap.xml")).text()).toContain(blogPostPath(slug))
  await siteSearch(site).fill(`E2E ${stamp}`)
  await site.getByRole("option", { name: new RegExp(title) }).click()
  await expect(site).toHaveURL(blogPostPath(slug))

  // 6. Đổi đường dẫn (#165): link cũ 308 sang link mới; đổi lần hai thì mọi link cũ đi thẳng tới link cuối.
  const renamed = `${slug}-moi`
  const finalSlug = `${slug}-cuoi`
  await page.getByLabel(BLOG_POST_FIELDS.slug).fill(renamed)
  await publishConfirmed(page, BLOG_POST_FIELDS.slug)
  await expectRedirect(site, blogPostPath(slug), blogPostPath(renamed))
  await page.getByLabel(BLOG_POST_FIELDS.slug).fill(finalSlug)
  await publishConfirmed(page, BLOG_POST_FIELDS.slug)
  await expectRedirect(site, blogPostPath(slug), blogPostPath(finalSlug))
  await expectRedirect(site, blogPostPath(renamed), blogPostPath(finalSlug))
  await site.goto(blogPostPath(slug))
  await expect(site).toHaveURL(blogPostPath(finalSlug))
  await expect(site.getByRole("heading", { level: 1, name: title })).toBeVisible()
  const sitemap = await (await request.get("/sitemap.xml")).text()
  expect(sitemap).toContain(`${blogPostPath(finalSlug)}</loc>`)
  expect(sitemap).not.toContain(`${blogPostPath(slug)}</loc>`)
  expect(sitemap).not.toContain(`${blogPostPath(renamed)}</loc>`)

  // 7. Gỡ xuống (Vùng nguy hiểm) → Xuất bản → bài rời site.
  await page.getByRole("button", { name: "Gỡ xuống" }).click()
  await page.getByRole("dialog", { name: /^Gỡ xuống “/ }).getByRole("button", { name: "Gỡ xuống" }).click()
  await expect(page.getByText("Bài sẽ rời site khi bạn bấm Xuất bản.", { exact: false })).toBeVisible()
  await publishConfirmed(page, BLOG_POST_FIELDS.status)
  await expect(page.getByRole("main").getByText("Gỡ xuống", { exact: true })).toBeVisible()
  await expect(page.getByRole("button", { name: "Hiện lại trên site" })).toBeVisible()
  // Khách không còn thấy bài: không còn ô "Khách đang thấy".
  await expect(live).toHaveCount(0)

  expect((await request.get(blogPostPath(finalSlug))).status()).toBe(404)
  await site.goto("/blog")
  await expect(site.getByRole("link", { name: new RegExp(title) })).toHaveCount(0)
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(blogPostPath(finalSlug))

  // 8. Còn trong Trang quản trị: tab Gỡ xuống + lọc chuyên mục Tin tức.
  await openBlogAdmin(page)
  await page.getByRole("link", { name: /^Gỡ xuống/ }).click()
  await expect(page).toHaveURL(/trang-thai=go-xuong/)
  await page.getByLabel("Lọc theo chuyên mục").selectOption({ label: "Tin tức" })
  await expect(page).toHaveURL(/chuyen-muc=tin-tuc/)
  await expect(page).toHaveURL(/trang-thai=go-xuong/)
  await expect(page.getByRole("row", { name: new RegExp(title) })).toContainText("Gỡ xuống")
})
