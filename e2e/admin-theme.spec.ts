import type { Locator, Page } from "@playwright/test"

import { ADMIN_THEMES } from "@/lib/admin/theme"

import { createE2eAccount } from "./admin-account"
import { expect, test } from "./fixtures"
import { signInAs } from "./helpers"

// Màu giao diện của Trang quản trị (docs/admin-ui.md §1): mỗi người tự chọn, đổi là thấy ngay ở cả khung lẫn hộp thoại
// (vẽ thẳng vào <body>, ngoài khung), tải lại trang vẫn giữ, lưu hỏng thì trả màu cũ. Site công khai không đổi theo.

const [purple, , , night] = ADMIN_THEMES

/** Màu nền trang đang dùng, đọc từ biến CSS mà mọi màn admin lấy màu. */
const ground = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ad-g").trim())
const background = (target: Locator) => target.evaluate((el) => getComputedStyle(el).backgroundColor)

async function chooseTheme(page: Page, from: string, to: string) {
  const panel = page.getByRole("group", { name: "Màu giao diện" })
  // Trang chưa hydrate thì bấm chưa mở bảng: bấm lại.
  await expect(async () => {
    if (!(await panel.isVisible())) await page.getByRole("button", { name: `Màu: ${from}` }).click()
    await expect(panel).toBeVisible({ timeout: 1000 })
  }).toPass()
  await panel.getByText(to, { exact: true }).click()
}

test("đổi màu giao diện: hộp thoại theo màu mới, tải lại vẫn giữ, site không đổi, mất mạng thì trả màu cũ", async ({ page }) => {
  const account = await createE2eAccount("theme", "admin")
  await page.goto("/admin/truong/moi")
  await signInAs(page, account.email, account.password)
  await expect(page.getByRole("heading", { level: 1, name: "Trường mới" })).toBeVisible()
  expect(await ground(page)).toBe(purple.ground)

  const saved = page.waitForResponse((response) => response.request().method() === "POST" && response.url().includes("/admin/truong/"))
  await chooseTheme(page, purple.label, night.label)
  await expect.poll(() => ground(page)).toBe(night.ground)
  expect((await saved).ok()).toBe(true)
  await expect(page.getByRole("button", { name: `Màu: ${night.label}` })).toBeVisible()
  await page.keyboard.press("Escape")

  // Hộp thoại nằm ngoài khung có data-admin-theme: vẫn phải lấy màu tối.
  await page.getByLabel("Tên đầy đủ").fill("Trường E2E chưa lưu")
  await page.getByRole("link", { name: "Tổng quan" }).first().click()
  const dialog = page.getByRole("dialog").or(page.getByRole("alertdialog"))
  await expect(dialog).toBeVisible()
  expect(await background(dialog)).not.toBe("rgb(255, 255, 255)")
  await page.keyboard.press("Escape")

  // Tải lại: server vẽ sẵn màu đã lưu.
  await page.goto("/admin")
  await expect(page.locator("[data-admin-theme]")).toHaveAttribute("data-admin-theme", night.id)
  expect(await ground(page)).toBe(night.ground)

  // Lưu hỏng: màu trở lại như cũ và có lời báo.
  await page.route("**/admin", (route) => (route.request().method() === "POST" ? route.abort() : route.fallback()))
  await chooseTheme(page, night.label, purple.label)
  await expect(page.getByText("Chưa lưu được màu.")).toBeVisible()
  await expect.poll(() => ground(page)).toBe(night.ground)

  // Site công khai không biết gì về màu của admin.
  await page.goto("/")
  expect(await ground(page)).toBe("")
})
