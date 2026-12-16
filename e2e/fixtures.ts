import { test as base, expect, type Page } from "@playwright/test"

import { fakeTurnstile } from "./turnstile"

// `test` dùng chung cho mọi smoke E2E — import từ đây, không import thẳng từ @playwright/test.
// Mỗi test tự động được:
// 1. Chặn mọi request ra host khác site (Google Maps, Zalo…): test kín, không phụ thuộc mạng ngoài.
// 2. Chặn sẵn /api/chat và /api/lead ở tầng mạng: test nào chạm tới mà không tự giả lập bằng
//    page.route (route của page được ưu tiên hơn route của context) thì FAIL — không bao giờ
//    gọi tới Gemini hay Apps Script thật.
// 3. Script Cloudflare Turnstile (challenges.cloudflare.com) được thay bằng script giả — e2e/turnstile.ts.
// 4. FAIL nếu trang (kể cả tab/popup mở thêm) ném lỗi JS không bắt được.

const GUARDED_APIS = ["/api/chat", "/api/lead"]

export const test = base.extend<{ networkGuard: void }>({
  networkGuard: [
    async ({ context, baseURL }, use) => {
      if (!baseURL) throw new Error("E2E cần baseURL (playwright.config.ts)")
      const siteOrigin = new URL(baseURL).origin
      const unmocked: string[] = []

      await context.route(
        (url) => url.origin !== siteOrigin,
        (route) => route.abort("blockedbyclient"),
      )
      await fakeTurnstile(context)
      await context.route(
        (url) => url.origin === siteOrigin && GUARDED_APIS.includes(url.pathname),
        async (route) => {
          unmocked.push(`${route.request().method()} ${new URL(route.request().url()).pathname}`)
          await route.fulfill({ status: 599, json: { error: "E2E: API này phải được giả lập trong test" } })
        },
      )

      await use()

      expect(unmocked, "Có request tới API thật chưa được giả lập (page.route) trong test").toEqual([])
    },
    { auto: true },
  ],

  page: async ({ page, context }, use) => {
    const errors: string[] = []
    const watch = (target: Page) => target.on("pageerror", (error) => errors.push(error.message))
    // Trang mặc định + mọi tab/popup mở thêm trong test.
    watch(page)
    context.on("page", watch)
    await use(page)
    expect(errors, "Trang ném lỗi JS không bắt được").toEqual([])
  },
})

export { expect }
