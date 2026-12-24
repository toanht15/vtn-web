import type { Page } from "@playwright/test"

import { expect, test } from "./fixtures"
import { chatDialog, consultDialog, siteFooter, siteSearch } from "./helpers"

// Tốc độ tải (site): ảnh tĩnh được trình duyệt nhớ, Headbanner dùng bản AVIF, và các hộp thoại tải sau vẫn mở được cả khi
// khách bấm lúc mạng vừa rớt.

/** Nút ở chân trang, có ở mọi trang dùng khung chung. */
const consultButton = (page: Page) => siteFooter(page).getByRole("button", { name: /nhận tư vấn ngay/i })

test("ảnh tĩnh được giữ 7 ngày; trang, ảnh không có và Trang quản trị thì không", async ({ request }) => {
  const cache = async (path: string) => (await request.get(path, { maxRedirects: 0 })).headers()["cache-control"] ?? ""
  for (const path of ["/home/banner-home01-headbanner.webp", "/home/banner-home01-headbanner-1920.avif", "/navigation/logo-nav.svg"]) {
    expect.soft(await cache(path), path).toBe("public, max-age=604800, stale-while-revalidate=2592000")
  }
  for (const path of ["/", "/blog", "/admin/dang-nhap", "/media/khong-co/1w.webp", "/home/khong-co.webp"]) {
    expect.soft(await cache(path), path).toMatch(/no-store/)
  }
})

test("Headbanner tải bản AVIF đúng cỡ màn hình", async ({ page }) => {
  await page.goto("/")
  const banner = page.getByRole("img", { name: /^Kết nối học tập/ })
  await expect.poll(() => banner.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/\/home\/banner-home01-headbanner-(1280|1920)\.avif$/)
})

test("bấm mở Trợ lý lúc rớt mạng: báo tại chỗ, trang không vỡ, Nhận tư vấn vẫn mở; tải lại trang thì mở được", async ({ page }) => {
  const CHUNKS = "**/_next/static/chunks/**"
  await page.goto("/")
  const ask = async () => {
    await siteSearch(page).fill("Học phí bao nhiêu?")
    await siteSearch(page).press("Enter")
  }
  await page.route(CHUNKS, (route) => route.abort()) // mã tải thêm từ lúc này; trang đã có phần của nó
  await ask()
  const failed = page.getByRole("dialog", { name: "Chưa mở được" })
  await expect(failed.getByRole("alert")).toContainText("Kiểm tra kết nối mạng")
  await page.keyboard.press("Escape")
  await expect(failed).toHaveCount(0)
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden")

  await consultButton(page).click()
  await expect(consultDialog(page).getByLabel("Họ và tên")).toBeFocused()
  await page.keyboard.press("Escape")

  await ask()
  await page.unroute(CHUNKS)
  await failed.getByRole("button", { name: "Tải lại trang" }).click()
  await expect(failed).toHaveCount(0)
  await page.route("**/api/chat", (route) => route.fulfill({ json: { reply: "Xin chào" } }))
  await expect(async () => {
    if (!(await chatDialog(page).isVisible())) await ask()
    await expect(chatDialog(page)).toBeVisible({ timeout: 2000 })
  }).toPass()
})

test("trang mở sẵn rồi mới rớt mạng: Trợ lý vẫn mở vì đã tải ngầm", async ({ page, context }) => {
  await page.goto("/")
  await page.waitForResponse(async (r) => r.url().includes("/_next/static/chunks/") && (await r.text()).includes("chat-privacy-note"))
  await page.waitForLoadState("networkidle")
  await context.setOffline(true)
  await siteSearch(page).fill("Học phí bao nhiêu?")
  await siteSearch(page).press("Enter")
  await expect(chatDialog(page)).toBeVisible()
})
