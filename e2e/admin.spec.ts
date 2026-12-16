import { SIGN_IN_ERRORS } from "@/lib/admin/messages"

import { expect, test } from "./fixtures"
import { E2E_ADMIN } from "./helpers"

// Trang quản trị (#155): chặn khi chưa đăng nhập, đăng nhập / sai mật khẩu / đăng xuất, noindex, sitemap.

const SIGN_IN_HEADING = "Đăng nhập Trang quản trị"

async function signIn(page: import("@playwright/test").Page, password: string = E2E_ADMIN.password) {
  await page.getByLabel("Email").fill(E2E_ADMIN.email)
  await page.getByLabel("Mật khẩu").fill(password)
  await page.getByRole("button", { name: "Đăng nhập" }).click()
}

test("chưa đăng nhập: /admin* về trang đăng nhập, giữ đích quay lại", async ({ page }) => {
  await page.goto("/admin")
  await expect(page).toHaveURL(/\/admin\/dang-nhap$/)
  await expect(page.getByRole("heading", { name: SIGN_IN_HEADING })).toBeVisible()

  await page.goto("/admin/khoa-hoc?trang=2")
  await expect(page).toHaveURL(/\/admin\/dang-nhap\?next=%2Fadmin%2Fkhoa-hoc%3Ftrang%3D2$/)
})

test("cookie phiên giả không qua được lớp kiểm tra phiên trong DB", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "better-auth.session_token", value: "gia.mao", url: baseURL! }])
  await page.goto("/admin")
  await expect(page).toHaveURL(/\/admin\/dang-nhap/)
})

test("sai mật khẩu → báo lỗi, vẫn ở trang đăng nhập", async ({ page }) => {
  await page.goto("/admin/dang-nhap")
  await signIn(page, "sai-mat-khau-roi")
  // Next có sẵn một role="alert" rỗng (route announcer): lọc theo câu báo lỗi.
  await expect(page.getByRole("alert").filter({ hasText: SIGN_IN_ERRORS.invalid })).toBeVisible()
  await expect(page).toHaveURL(/\/admin\/dang-nhap$/)
  await expect(page.getByLabel("Email")).toHaveValue(E2E_ADMIN.email)
})

test("đăng nhập → thấy khung admin; đăng xuất → bị chặn lại", async ({ page }) => {
  await page.goto("/admin")
  await signIn(page)

  await expect(page).toHaveURL(/\/admin$/)
  await expect(page.getByRole("heading", { name: "Tổng quan" })).toBeVisible()
  const nav = page.getByRole("navigation", { name: "Trang quản trị" })
  await expect(nav.getByRole("link", { name: "Tổng quan" })).toHaveAttribute("aria-current", "page")
  await expect(page.getByText(E2E_ADMIN.email)).toBeVisible()
  await expect(page.getByText("Quản trị viên", { exact: true })).toBeVisible()

  // Đã đăng nhập mà mở trang đăng nhập → vào thẳng admin.
  await page.goto("/admin/dang-nhap")
  await expect(page).toHaveURL(/\/admin$/)

  await page.getByRole("button", { name: "Đăng xuất" }).click()
  await expect(page.getByRole("heading", { name: SIGN_IN_HEADING })).toBeVisible()
  await page.goto("/admin")
  await expect(page).toHaveURL(/\/admin\/dang-nhap$/)
})

test("đăng nhập từ link có ?next= → quay về đúng trang", async ({ page }) => {
  await page.goto("/admin?tab=lead")
  await expect(page).toHaveURL(/next=/)
  await signIn(page)
  await expect(page).toHaveURL(/\/admin\?tab=lead$/)
})

test("trang admin có noindex (thẻ meta + header) và không có trong sitemap", async ({ page, request }) => {
  const response = await page.goto("/admin/dang-nhap")
  expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow")
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow")

  const sitemap = await request.get("/sitemap.xml")
  expect(sitemap.ok()).toBe(true)
  const body = await sitemap.text()
  expect(body).toContain("<loc>")
  expect(body).not.toContain("/admin")
})

test("site công khai không bị gắn noindex", async ({ request }) => {
  const response = await request.get("/")
  expect(response.headers()["x-robots-tag"]).toBeUndefined()
})
