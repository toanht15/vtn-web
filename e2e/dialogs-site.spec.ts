import type { Page } from "@playwright/test"

import { courseBySlug, coursePath } from "@/lib/course-catalog"
import { courses } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { chatDialog, consultDialog, siteSearch } from "./helpers"

// Hộp thoại của site (useDialogFocus): chồng nhau, đóng từng lớp, trả lại cuộn trang; Trợ lý khi sang trang khác;
// Blog Preview Popup mở bài mới. /api/chat luôn được giả lập.

const course = courseBySlug("nghiep-vu-su-pham-hcm", courses)!
const QUESTION = "sư phạm"
const REPLY = "Dạ có bạn nhé. (phản hồi giả lập E2E)"

/** Lăn chuột thật ở sát mép trái: giữa trang có thể là danh sách gợi ý của Ô tìm kiếm, nó nuốt mất cú lăn. */
async function wheelDown(page: Page) {
  await page.mouse.move(5, 400)
  await page.mouse.wheel(0, 600)
}

const scrollY = (page: Page) => page.evaluate(() => window.scrollY)

async function expectPageScrolls(page: Page) {
  const before = await scrollY(page)
  await wheelDown(page)
  await expect.poll(() => scrollY(page), { message: "trang phải cuộn được" }).toBeGreaterThan(before)
}

async function expectPageLocked(page: Page) {
  const before = await scrollY(page)
  await wheelDown(page)
  await page.waitForTimeout(400)
  expect(await scrollY(page), "trang phía sau hộp thoại không được cuộn").toBe(before)
}

async function openChat(page: Page, path: string) {
  await page.route("**/api/chat", (route) => route.fulfill({ json: { reply: REPLY } }))
  await page.goto(path)
  await siteSearch(page).fill(QUESTION)
  await siteSearch(page).press("Enter")
  await expect(chatDialog(page).getByText(REPLY)).toBeVisible()
  return chatDialog(page)
}

test("form Nhận tư vấn mở trên Trợ lý: Escape chỉ đóng form, giữ hội thoại; Escape lần nữa đóng Trợ lý, trang cuộn được", async ({ page }) => {
  const chat = await openChat(page, "/")
  await chat.getByRole("button", { name: "form Nhận tư vấn" }).click()
  const consult = consultDialog(page)
  await expect(consult.getByLabel("Họ và tên", { exact: true })).toBeFocused()

  await page.keyboard.press("Escape")
  await expect(consult).toHaveCount(0)
  await expect(chat.getByText(REPLY)).toBeVisible()
  await expect(chat.getByRole("button", { name: "form Nhận tư vấn" })).toBeFocused()
  await expectPageLocked(page)

  await page.keyboard.press("Escape")
  await expect(chat).toHaveCount(0)
  await expectPageScrolls(page)
})

test("form Nhận tư vấn mở trên Trợ lý: Tab chỉ đi vòng trong form", async ({ page }) => {
  const chat = await openChat(page, "/")
  await chat.getByRole("button", { name: "form Nhận tư vấn" }).click()
  const consult = consultDialog(page)
  await expect(consult.getByLabel("Họ và tên", { exact: true })).toBeFocused()

  const focusInside = () => consult.evaluate((element) => element.contains(document.activeElement))
  for (const key of ["Shift+Tab", "Tab"]) {
    for (let press = 1; press <= 16; press++) {
      await page.keyboard.press(key)
      expect(await focusInside(), `${key} lần ${press}`).toBe(true)
    }
  }
})

test("Trợ lý: bấm khoá gợi ý → sang trang khoá, Trợ lý đóng, trang ở đầu và cuộn được", async ({ page }) => {
  const chat = await openChat(page, "/")
  await chat.getByRole("link", { name: course.title }).click()

  await expect(page).toHaveURL(coursePath(course.slug))
  await expect(chat).toHaveCount(0)
  await expect(page.getByRole("heading", { level: 1 })).toContainText(course.title)
  await expect(page.getByRole("listbox")).toHaveCount(0)
  expect(await scrollY(page)).toBe(0)
  await expectPageScrolls(page)
})

for (const { name, options } of [
  { name: "Ctrl/Cmd + bấm", options: { modifiers: ["ControlOrMeta" as const] } },
  { name: "bấm chuột giữa", options: { button: "middle" as const } },
]) {
  test(`Trợ lý: ${name} khoá gợi ý → mở tab mới, Trợ lý vẫn mở`, async ({ page, context }) => {
    const chat = await openChat(page, "/")
    const newTab = context.waitForEvent("page")
    await chat.getByRole("link", { name: course.title }).click(options)

    await expect(await newTab).toHaveURL(coursePath(course.slug))
    await expect(chat.getByText(REPLY)).toBeVisible()
    await expect(page).toHaveURL("/")
  })
}

test("Blog Preview Popup: đọc hết một bài rồi mở bài khác → thanh tiến độ về 0", async ({ page }) => {
  await page.goto("/")
  const cards = page.getByRole("button", { name: /^Đọc bài: / })
  const popup = page.getByRole("dialog")
  // Thanh tiến độ chỉ để trang trí (aria-hidden), không có role hay chữ: tìm theo chính độ dài đang vẽ.
  const progress = () =>
    popup.locator('[style*="scaleX"]').evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).a)

  await cards.nth(0).click()
  await expect.poll(progress).toBe(0)
  await popup.getByRole("link", { name: "Mở trang bài viết" }).hover()
  await page.mouse.wheel(0, 20_000)
  await expect.poll(progress).toBeGreaterThan(0.95)
  await page.keyboard.press("Escape")
  await expect(popup).toHaveCount(0)

  await cards.nth(1).click()
  await expect(popup).toBeVisible()
  expect(await progress()).toBe(0)
})
