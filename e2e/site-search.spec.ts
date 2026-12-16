import { FALLBACK_TEXT } from "@/lib/chat-prompt"
import { courseBySlug, coursePath } from "@/lib/course-catalog"
import { courses } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { askedQuestion, chatDialog, siteSearch } from "./helpers"

// Ô tìm kiếm (CONTEXT.md → Ô tìm kiếm): chọn gợi ý khoá → trang riêng của khoá (/khoa-hoc/<slug>); Enter với chữ không trùng tên khoá
// → Trợ lý tư vấn AI mở và tự gửi đúng chuỗi đã gõ. /api/chat luôn được giả lập — không gọi Gemini.

// Một khoá KHÔNG phải khoá đại diện, để chắc chắn trang đang hiện đúng khoá đã chọn chứ không phải khoá mặc định.
const course = courseBySlug("nghiep-vu-su-pham-hcm", courses)!
const QUESTION = "Lớp buổi tối có học online được không ạ?"

test("chọn một khoá trong gợi ý → sang trang riêng của khoá đó", async ({ page }) => {
  expect(course.featured, "khoá dùng để test không được là khoá đại diện").toBeFalsy()
  await page.goto("/")

  await siteSearch(page).fill("sư phạm")
  await page.getByRole("option", { name: course.title }).click()

  await expect(page).toHaveURL(coursePath(course.slug))
  await expect(page.getByRole("heading", { level: 1 })).toContainText(course.title)
})

test("gõ đúng tên một khoá rồi Enter → tới khoá đó, không hỏi trợ lý", async ({ page }) => {
  await page.goto("/blog")

  await siteSearch(page).fill(course.title.toLowerCase())
  await siteSearch(page).press("Enter")

  await expect(page).toHaveURL(coursePath(course.slug))
  await expect(page.getByRole("heading", { level: 1 })).toContainText(course.title)
  await expect(chatDialog(page)).toHaveCount(0)
})

test("Enter với chuỗi không trùng tên khoá → Trợ lý AI mở và tự gửi câu hỏi (phản hồi giả)", async ({ page }) => {
  const reply = "Có bạn nhé, lớp buổi tối học trực tuyến qua Google Meet. (phản hồi giả lập E2E)"
  const requests: unknown[] = []
  await page.route("**/api/chat", async (route) => {
    requests.push(route.request().postDataJSON())
    await route.fulfill({ json: { reply } })
  })
  await page.goto("/")

  await siteSearch(page).fill(QUESTION)
  await siteSearch(page).press("Enter")

  const dialog = chatDialog(page)
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText(QUESTION, { exact: true })).toBeVisible()
  await expect(dialog.getByText(reply)).toBeVisible()
  expect(requests).toHaveLength(1)
  expect(askedQuestion(requests[0])).toBe(QUESTION)
  await expect(page).toHaveURL("/")
})

test("Trợ lý AI: /api/chat lỗi mạng → hiện câu fallback, không treo", async ({ page }) => {
  await page.route("**/api/chat", (route) => route.abort("failed"))
  await page.goto("/lien-he")

  await siteSearch(page).fill(QUESTION)
  await page.getByRole("button", { name: "Tìm kiếm" }).click()

  const dialog = chatDialog(page)
  await expect(dialog.getByText(QUESTION, { exact: true })).toBeVisible()
  await expect(dialog.getByText(FALLBACK_TEXT)).toBeVisible()
})
