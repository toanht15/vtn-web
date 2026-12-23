import type { Page } from "@playwright/test"

import { courseBySlug, featuredCourse } from "@/lib/course-catalog"
import { blogCategories, blogPosts, categories, courses } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { askedQuestion, chatDialog, mainNav, siteFooter, siteSearch } from "./helpers"

// Bộ lọc luôn khớp URL khi chỉ đổi ?cat / ?tag (trang không mount lại), và rê chuột trên gợi ý của
// Ô tìm kiếm không đổi việc phím Enter làm (CONTEXT.md → Ô tìm kiếm → Submit).

// ---- /khoa-hoc ----

const categoryButton = (page: Page, id: string) => {
  const category = categories.find((item) => item.id === id)!
  return page.getByRole("button", { name: category.shortLabel ?? category.label, exact: true })
}
/** Dãy danh mục đang trong màn hình: mũi tên đầu dãy (tên danh mục có thể bị khuất ngang trong dãy trượt). */
const categoryBar = (page: Page) => page.getByRole("button", { name: "Danh mục trước" })
const footerCourseLink = (page: Page, name: string) =>
  siteFooter(page).getByRole("navigation", { name: "Khoá học nổi bật" }).getByRole("link", { name, exact: true })

/** Danh mục `id` đang chọn và trang hiện khoá đại diện của nó. */
async function expectCategory(page: Page, id: string) {
  await expect(categoryButton(page, id)).toHaveAttribute("aria-pressed", "true")
  await expect(page.getByRole("button", { pressed: true })).toHaveCount(1)
  await expect(page.getByRole("heading", { level: 2, name: featuredCourse(id, courses)!.title })).toBeVisible()
}

test.describe("/khoa-hoc: link Khoá học nổi bật ở chân trang", () => {
  test("đang ở /khoa-hoc → chọn danh mục, cuộn tới dãy danh mục; Quay lại / Tiến tới khớp URL", async ({ page }) => {
    await page.goto("/khoa-hoc")
    await footerCourseLink(page, "Kế toán").click()
    await expect(page).toHaveURL("/khoa-hoc?cat=ke-toan")
    await expectCategory(page, "ke-toan")
    await expect(categoryBar(page)).toBeInViewport()

    await footerCourseLink(page, "Văn thư lưu trữ").click()
    await expect(page).toHaveURL("/khoa-hoc?cat=van-thu-luu-tru")
    await expectCategory(page, "van-thu-luu-tru")

    await page.goBack()
    await expect(page).toHaveURL("/khoa-hoc?cat=ke-toan")
    await expectCategory(page, "ke-toan")
    await page.goForward()
    await expect(page).toHaveURL("/khoa-hoc?cat=van-thu-luu-tru")
    await expectCategory(page, "van-thu-luu-tru")
  })

  test("bấm lại đúng link đó sau khi tự chọn danh mục khác → chọn lại và cuộn tới dãy danh mục", async ({ page }) => {
    await page.goto("/khoa-hoc?cat=ke-toan")
    await expectCategory(page, "ke-toan")
    await categoryButton(page, "nghiep-vu-su-pham").click()
    await expectCategory(page, "nghiep-vu-su-pham")

    await footerCourseLink(page, "Kế toán").click()
    await expectCategory(page, "ke-toan")
    await expect(categoryBar(page)).toBeInViewport()
    // Vẫn ở đó sau khi Next điều hướng xong (không bị cuộn về đầu trang).
    await page.waitForTimeout(1000)
    await expect(categoryBar(page)).toBeInViewport()
  })

  test("từ trang khác → mở sẵn danh mục; menu Khoá học → về danh mục mặc định", async ({ page }) => {
    await page.goto("/lien-he")
    await footerCourseLink(page, "Kế toán").click()
    await expect(page).toHaveURL("/khoa-hoc?cat=ke-toan")
    await expectCategory(page, "ke-toan")
    await expect(categoryBar(page)).toBeInViewport()

    await mainNav(page).getByRole("link", { name: /^Kho[áa] học$/i }).click()
    await expect(page).toHaveURL("/khoa-hoc")
    await expectCategory(page, categories.find((item) => item.listed !== false)!.id)
  })
})

// ---- /blog ----

const newestFirst = [...blogPosts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
const newestIn = (categoryId: string) => newestFirst.find((post) => post.categoryId === categoryId)!
const TAG = "giaoduc"
const crumbs = (page: Page) => page.getByRole("navigation", { name: "Chuyên mục blog" })
const crumb = (page: Page, id: string) =>
  crumbs(page).getByRole("link", { name: blogCategories.find((item) => item.id === id)!.label, exact: true })
/** Bài nổi bật đầu danh sách (tiêu đề h2 đầu tiên sau <h1> Blog). */
const expectFirstPost = (page: Page, title: string) =>
  expect(page.getByRole("main").getByRole("heading", { level: 2 }).first()).toHaveText(title)
const moreButton = (page: Page) => page.getByRole("button", { name: "Xem thêm", exact: true })
const listedPosts = (page: Page) => page.getByLabel("Danh sách bài viết", { exact: true }).getByRole("listitem")

async function expectBlogFilter(page: Page, filter: { cat?: string; tag?: string }) {
  if (filter.tag) {
    await expect(page.getByText(`Chủ đề #${filter.tag}`)).toBeVisible()
    await expectFirstPost(page, newestFirst.find((post) => post.hashtags?.includes(filter.tag!))!.title)
  } else {
    await expect(page.getByText(/^Chủ đề #/)).toHaveCount(0)
    await expectFirstPost(page, (filter.cat ? newestIn(filter.cat) : newestFirst[0]).title)
  }
  for (const { id } of blogCategories) {
    if (id === filter.cat) await expect(crumb(page, id)).toHaveAttribute("aria-current", "page")
    else await expect(crumb(page, id)).not.toHaveAttribute("aria-current")
  }
}

test.describe("/blog: danh sách khớp ?cat / ?tag", () => {
  test("chọn Sự kiện rồi bấm Blog ở menu → hiện mọi bài; Quay lại → lọc lại", async ({ page }) => {
    await page.goto("/blog")
    await crumb(page, "su-kien").click()
    await expect(page).toHaveURL("/blog?cat=su-kien")
    await expectBlogFilter(page, { cat: "su-kien" })

    await mainNav(page).getByRole("link", { name: "Blog" }).click()
    await expect(page).toHaveURL("/blog")
    await expectBlogFilter(page, {})

    await page.goBack()
    await expect(page).toHaveURL("/blog?cat=su-kien")
    await expectBlogFilter(page, { cat: "su-kien" })
    await page.goForward()
    await expect(page).toHaveURL("/blog")
    await expectBlogFilter(page, {})
  })

  test("đang lọc hashtag: xem tất cả, Quay lại, rồi chọn chuyên mục", async ({ page }) => {
    await page.goto(`/blog?tag=${TAG}`)
    await expectBlogFilter(page, { tag: TAG })

    await page.getByRole("link", { name: "xem tất cả" }).click()
    await expect(page).toHaveURL("/blog")
    await expectBlogFilter(page, {})

    await page.goBack()
    await expect(page).toHaveURL(`/blog?tag=${TAG}`)
    await expectBlogFilter(page, { tag: TAG })

    await crumb(page, "uu-dai").click()
    await expect(page).toHaveURL("/blog?cat=uu-dai")
    await expectBlogFilter(page, { cat: "uu-dai" })
  })

  test("đổi bộ lọc → Xem thêm đếm lại từ đầu", async ({ page }) => {
    await page.goto("/blog")
    await expect(listedPosts(page)).toHaveCount(6)
    await moreButton(page).click()
    await expect(listedPosts(page)).toHaveCount(12)

    await crumb(page, "su-kien").click()
    await expectBlogFilter(page, { cat: "su-kien" })
    await mainNav(page).getByRole("link", { name: "Blog" }).click()
    await expectBlogFilter(page, {})
    await expect(listedPosts(page)).toHaveCount(6)
  })

  test("máy chủ đã lọc sẵn: HTML đầu tiên đúng bộ lọc, không nháy danh sách đầy đủ", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto("/blog?cat=su-kien")
    await expectFirstPost(page, newestIn("su-kien").title)
    await page.goto("/khoa-hoc?cat=ke-toan")
    await expect(categoryButton(page, "ke-toan")).toHaveAttribute("aria-pressed", "true")
    await context.close()
  })
})

// ---- Ô tìm kiếm ----

test.describe("Ô tìm kiếm: rê chuột không phải là chọn", () => {
  const QUERY = "văn thư"
  const REPLY = "Dạ. (phản hồi giả lập E2E)"
  const course = courseBySlug("nghiep-vu-van-thu-luu-tru", courses)!
  const option = (page: Page) => page.getByRole("option", { name: course.title, exact: true })

  for (const leave of [true, false]) {
    test(`rê chuột qua gợi ý${leave ? " rồi rời đi" : " và để yên"}, nhấn Enter → hỏi trợ lý`, async ({ page }) => {
      const requests: unknown[] = []
      await page.route("**/api/chat", async (route) => {
        requests.push(route.request().postDataJSON())
        await route.fulfill({ json: { reply: REPLY } })
      })
      await page.goto("/lien-he")
      await siteSearch(page).fill(QUERY)
      await option(page).hover()
      await expect(option(page)).toHaveAttribute("aria-selected", "false")
      await expect(siteSearch(page)).not.toHaveAttribute("aria-activedescendant")
      if (leave) await page.mouse.move(2, 2)
      await siteSearch(page).press("Enter")

      await expect(chatDialog(page).getByText(QUERY, { exact: true })).toBeVisible()
      await expect(chatDialog(page).getByText(REPLY)).toBeVisible()
      await expect(page).toHaveURL("/lien-he")
      expect(askedQuestion(requests[0])).toBe(QUERY)
    })
  }

  test("chọn bằng phím ↓ rồi rê chuột sang dòng khác → Enter vẫn mở dòng đã chọn bằng phím", async ({ page }) => {
    await page.goto("/lien-he")
    await siteSearch(page).fill(QUERY)
    await expect(option(page)).toBeVisible()
    await siteSearch(page).press("ArrowDown")
    const chosen = page.getByRole("option", { selected: true })
    await expect(chosen).toHaveCount(1)
    const first = page.getByRole("option").first()
    await expect(first).toHaveAttribute("aria-selected", "true")
    const title = (await first.innerText()).trim()

    await page.getByRole("option").nth(1).hover()
    await expect(first).toHaveAttribute("aria-selected", "true")
    await expect(chosen).toHaveCount(1)
    await siteSearch(page).press("Enter")
    await expect(page.getByRole("heading", { level: 1 })).toContainText(title)
    await expect(page).toHaveURL(/\/khoa-hoc\/.+/)
  })
})
