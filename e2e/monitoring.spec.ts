import { expect, test } from "./fixtures"

// Theo dõi lỗi Sentry (#132): bản build không có NEXT_PUBLIC_SENTRY_DSN (như CI) thì không tải SDK,
// không gửi gì — kể cả khi trang có lỗi. Build cục bộ có DSN trong .env.local thì test này đỏ là đúng.

test("Không có DSN: không tải SDK Sentry, không gửi request nào", async ({ page }) => {
  const sentryRequests: string[] = []
  page.on("request", (request) => {
    if (/sentry|\/envelope\//i.test(request.url())) sentryRequests.push(request.url())
  })

  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toBeAttached()
  // Lỗi bắt được (không làm fixture fail) nhưng đủ để SDK — nếu có — gửi đi.
  await page.evaluate(() => {
    window.dispatchEvent(new ErrorEvent("error", { message: "e2e-sentry-probe", error: new Error("e2e-sentry-probe") }))
  })
  await page.waitForLoadState("networkidle")

  expect(await page.evaluate(() => "__SENTRY__" in globalThis)).toBe(false)
  expect(sentryRequests).toEqual([])
})
