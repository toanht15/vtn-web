import { CHALLENGE_FAILED_TEXT, fallbackText } from "@/lib/chat-prompt"
import { courseBySlug, coursePath } from "@/lib/course-catalog"
import { companyInfo, courses } from "@/lib/site-data"
import { TURNSTILE_FIELD } from "@/lib/turnstile-shared"

import { expect, test } from "./fixtures"
import { askedQuestion, chatDialog, siteSearch } from "./helpers"
import { e2eTurnstileToken } from "./turnstile"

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

test("Trợ lý AI kiểm Turnstile một lần mỗi phiên: chỉ tin đầu gửi token, mở lại không chạy widget", async ({ page }) => {
  const tokens: unknown[] = []
  await page.route("**/api/chat", async (route) => {
    tokens.push((route.request().postDataJSON() as Record<string, unknown>)[TURNSTILE_FIELD] ?? null)
    await route.fulfill({ json: { reply: "Dạ. (phản hồi giả lập E2E)" } })
  })
  await page.goto("/")

  await siteSearch(page).fill(QUESTION)
  await siteSearch(page).press("Enter")
  const dialog = chatDialog(page)
  await expect(dialog.getByText("Dạ. (phản hồi giả lập E2E)")).toHaveCount(1)

  await dialog.getByLabel("Nhập câu hỏi").fill("Học phí bao nhiêu?")
  await dialog.getByRole("button", { name: "Gửi" }).click()
  await expect(dialog.getByText("Dạ. (phản hồi giả lập E2E)")).toHaveCount(2)
  expect(tokens).toEqual([e2eTurnstileToken(1), null])

  // Đóng rồi mở lại trong cùng phiên: không cần token nữa.
  await dialog.getByRole("button", { name: "Đóng" }).click()
  await siteSearch(page).fill(QUESTION)
  await siteSearch(page).press("Enter")
  await expect(chatDialog(page).getByText("Dạ. (phản hồi giả lập E2E)")).toHaveCount(1)
  expect(tokens).toEqual([e2eTurnstileToken(1), null, null])
})

test("Trợ lý AI: máy chủ từ chối token Turnstile (403) → hiện lời nhắc, gửi lại kèm token mới", async ({ page }) => {
  const tokens: unknown[] = []
  await page.route("**/api/chat", async (route) => {
    tokens.push((route.request().postDataJSON() as Record<string, unknown>)[TURNSTILE_FIELD] ?? null)
    await route.fulfill(
      tokens.length === 1
        ? { status: 403, json: { reply: CHALLENGE_FAILED_TEXT, error: true, challenge: true } }
        : { json: { reply: "Dạ. (phản hồi giả lập E2E)" } },
    )
  })
  await page.goto("/")

  await siteSearch(page).fill(QUESTION)
  await siteSearch(page).press("Enter")
  const dialog = chatDialog(page)
  await expect(dialog.getByText(CHALLENGE_FAILED_TEXT)).toBeVisible()

  await dialog.getByLabel("Nhập câu hỏi").fill(QUESTION)
  await dialog.getByRole("button", { name: "Gửi" }).click()
  await expect(dialog.getByText("Dạ. (phản hồi giả lập E2E)")).toBeVisible()
  expect(tokens).toEqual([e2eTurnstileToken(1), e2eTurnstileToken(2)])
})

test("Trợ lý AI: /api/chat lỗi mạng → hiện câu fallback, không treo", async ({ page }) => {
  await page.route("**/api/chat", (route) => route.abort("failed"))
  await page.goto("/lien-he")

  await siteSearch(page).fill(QUESTION)
  await page.getByRole("button", { name: "Tìm kiếm" }).click()

  const dialog = chatDialog(page)
  await expect(dialog.getByText(QUESTION, { exact: true })).toBeVisible()
  await expect(dialog.getByText(fallbackText(companyInfo.hotline))).toBeVisible()
})
