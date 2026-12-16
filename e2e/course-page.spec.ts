import { courseBySlug, coursePath } from "@/lib/course-catalog"
import { SITE_NAME } from "@/lib/seo"
import { courses } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { chatDialog, consultDialog, siteSearch } from "./helpers"
import { STOPPED_COURSE_SLUG } from "./stopped-course"

// Trang riêng của khoá /khoa-hoc/[slug] (ADR-0011): render đủ Course Detail View, metadata + JSON-LD `Course`,
// có trong sitemap; link cũ ?course= chuyển hướng 308; khoá Ngừng tuyển vẫn mở được, ghi rõ + có nút tư vấn.

// Khoá đang tuyển, không phải khoá đại diện.
const course = courseBySlug("nghiep-vu-su-pham-hcm", courses)!
const stopped = courseBySlug(STOPPED_COURSE_SLUG, courses)!

test("mở /khoa-hoc/<slug>: đủ nội dung khoá, metadata riêng, form gọi lại", async ({ page }) => {
  const response = await page.goto(coursePath(course.slug))
  expect(response?.status()).toBe(200)

  await expect(page.getByRole("heading", { level: 1 })).toContainText(course.title)
  await expect(page).toHaveTitle(`${course.title} | ${SITE_NAME}`)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${coursePath(course.slug)}$`))
  await expect(page.getByRole("button", { name: "Thông tin khoá học" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Chương trình giảng dạy" })).toBeVisible()
  await expect(page.getByRole("article").getByRole("button", { name: "NHẬN TƯ VẤN NGAY" })).toBeVisible()
  await expect(page.getByText("Khoá học này đã ngừng tuyển")).toHaveCount(0)
})

test("JSON-LD schema.org Course hợp lệ", async ({ page }) => {
  await page.goto(coursePath(course.slug))
  const raw = await page.locator('script[type="application/ld+json"]').textContent()
  const schema = JSON.parse(raw ?? "")
  expect(schema).toMatchObject({
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.summary,
    provider: { "@type": "Organization" },
  })
  expect(schema.url).toMatch(new RegExp(`${coursePath(course.slug)}$`))
  expect(schema.provider.name).toBeTruthy()
})

test("thẻ Khoá học liên quan mở trang riêng của khoá đó", async ({ page }) => {
  await page.goto(coursePath(course.slug))
  const card = page.getByRole("button", { name: /^Xem khoá / }).first()
  const label = (await card.getAttribute("aria-label"))!.replace(/^Xem khoá /, "")
  const target = courses.find((item) => item.title === label)!
  await card.click()
  await expect(page).toHaveURL(coursePath(target.slug))
  await expect(page.getByRole("heading", { level: 1 })).toContainText(target.title)
})

test("slug lạ trả 404", async ({ page }) => {
  const response = await page.goto("/khoa-hoc/khong-co-khoa-nay")
  expect(response?.status()).toBe(404)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("404")
})

test("link cũ /khoa-hoc?course=<slug> → 308 sang /khoa-hoc/<slug>; slug lạ → ở lại /khoa-hoc", async ({ page }) => {
  const response = await page.request.get(`/khoa-hoc?course=${course.slug}`, { maxRedirects: 0 })
  expect(response.status()).toBe(308)
  expect(response.headers()["location"]).toBe(coursePath(course.slug))

  await page.goto(`/khoa-hoc?course=${course.slug}`)
  await expect(page).toHaveURL(coursePath(course.slug))

  const unknown = await page.request.get("/khoa-hoc?course=khong-co-khoa-nay", { maxRedirects: 0 })
  expect(unknown.status()).toBe(200)
})

test("sitemap có mọi khoá đang tuyển, không có khoá Ngừng tuyển", async ({ page }) => {
  const xml = await (await page.request.get("/sitemap.xml")).text()
  for (const item of courses.filter((c) => c.slug !== STOPPED_COURSE_SLUG)) {
    expect(xml, item.slug).toContain(`${coursePath(item.slug)}</loc>`)
  }
  expect(xml).not.toContain(`${coursePath(STOPPED_COURSE_SLUG)}</loc>`)
})

test("khoá Ngừng tuyển: trang vẫn mở, ghi rõ đã ngừng tuyển, nút tư vấn mở Popup", async ({ page }) => {
  const response = await page.goto(coursePath(stopped.slug))
  expect(response?.status()).toBe(200)

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(stopped.title)
  const notice = page.getByText("Khoá học này đã ngừng tuyển.")
  await expect(notice).toBeVisible()
  await expect(page.getByText("Dự kiến khai giảng")).toHaveCount(0)

  // Nút ngay cạnh dòng "đã ngừng tuyển" (nút đầu tiên trong Course Detail View).
  await page.getByRole("article").getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).first().click()
  await expect(consultDialog(page)).toBeVisible()
})

test("khoá Ngừng tuyển không có trong Ô tìm kiếm", async ({ page }) => {
  await page.goto("/")
  await siteSearch(page).fill("văn thư lưu trữ")
  await expect(page.getByRole("option").first()).toBeVisible()
  await expect(page.getByRole("option", { name: stopped.title })).toHaveCount(0)
})

test("Trợ lý tư vấn AI gợi ý khoá bằng link tới trang riêng của khoá", async ({ page }) => {
  await page.route("**/api/chat", (route) => route.fulfill({ json: { reply: "Có bạn nhé, lớp học trực tuyến. (phản hồi giả lập E2E)" } }))
  await page.goto("/lien-he")

  await siteSearch(page).fill("Nghiệp vụ sư phạm hệ phía Nam học online được không?")
  await siteSearch(page).press("Enter")

  const link = chatDialog(page).getByRole("link", { name: course.title, exact: true })
  await expect(link).toHaveAttribute("href", coursePath(course.slug))
  await link.click()
  await expect(page).toHaveURL(coursePath(course.slug))
})
