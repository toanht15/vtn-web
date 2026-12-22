import { expect, test } from "./fixtures"
import { signInAdmin } from "./helpers"

// Header bảo mật (#224) — khai báo ở next.config.ts. Kiểm trên response thật của bản production build: header
// của next.config.ts có thể bị route handler hay proxy.ts ghi đè, nên không chỉ kiểm file cấu hình.

const PUBLIC_PATHS = ["/", "/lien-he", "/khong-co-trang-nay", "/api/health", "/robots.txt", "/navigation/logo-nav.svg"]
const ADMIN_PATHS = ["/admin", "/admin/dang-nhap", "/admin/dat-mat-khau?token=x", "/admin/xem-truoc", "/admin/khong-co"]

test("mọi response có nosniff + Referrer-Policy, không lộ X-Powered-By", async ({ request }) => {
  for (const path of [...PUBLIC_PATHS, ...ADMIN_PATHS]) {
    const headers = (await request.get(path, { maxRedirects: 0 })).headers()
    expect.soft(headers["x-content-type-options"], path).toBe("nosniff")
    expect.soft(headers["referrer-policy"], path).toBe(
      path.startsWith("/admin") ? "same-origin" : "strict-origin-when-cross-origin",
    )
    expect.soft(headers["x-powered-by"], path).toBeUndefined()
  }
})

test("/admin* cấm nhúng iframe; trang của site không bị ảnh hưởng", async ({ request }) => {
  for (const path of ADMIN_PATHS) {
    const headers = (await request.get(path, { maxRedirects: 0 })).headers()
    expect.soft(headers["content-security-policy"], path).toBe("frame-ancestors 'none'")
    expect.soft(headers["x-frame-options"], path).toBe("DENY")
    expect.soft(headers["x-robots-tag"], path).toBe("noindex, nofollow")
  }
  for (const path of PUBLIC_PATHS) {
    const headers = (await request.get(path)).headers()
    expect.soft(headers["content-security-policy"], path).toBeUndefined()
    expect.soft(headers["x-frame-options"], path).toBeUndefined()
  }
})

test("trình duyệt không hiện màn admin trong iframe, kể cả khi đã đăng nhập", async ({ page }) => {
  await page.goto("/admin")
  await signInAdmin(page)
  await expect(page.getByRole("heading", { name: "Tổng quan" })).toBeVisible()

  // Trang nhúng cùng origin: trường hợp dễ lọt nhất (cookie phiên chắc chắn được gửi kèm).
  await page.route("**/e2e-trang-nhung", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<iframe title="site" src="/lien-he"></iframe><iframe title="admin" src="/admin"></iframe>`,
    }),
  )
  const adminResponse = page.waitForResponse((response) => new URL(response.url()).pathname === "/admin")
  await page.goto("/e2e-trang-nhung")
  await adminResponse
  // Đối chứng: iframe tới trang thường vẫn vẽ được, nên iframe admin trống là do bị chặn.
  await expect(page.frameLocator('iframe[title="site"]').getByRole("heading", { level: 1 }).first()).toBeAttached()
  await expect(page.frameLocator('iframe[title="admin"]').getByRole("heading", { name: "Tổng quan" })).toHaveCount(0)
  expect(page.frames().map((frame) => frame.url())).toContain("chrome-error://chromewebdata/")
})
