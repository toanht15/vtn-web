import { courseBySlug, coursePath } from "@/lib/course-catalog"
import { courses } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { callbackForm, consultDialog, fixNameThenPressOnce, siteFooter, siteSearch } from "./helpers"

// Chạy ở project "mobile-375" (playwright.config.ts): khung 375px, có cảm ứng.

const course = courseBySlug("nghiep-vu-su-pham-hcm", courses)!

test("khung 375px: menu ngăn kéo dẫn tới trang Khoá học", async ({ page }) => {
  await page.goto("/")
  expect(page.viewportSize()?.width).toBe(375)

  await page.getByRole("button", { name: "Mở menu điều hướng" }).click()
  const menu = page.getByRole("dialog", { name: "Menu điều hướng" })
  await menu.getByRole("link", { name: "Khoá học", exact: true }).click()

  await expect(page).toHaveURL("/khoa-hoc")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Danh mục khoá học")
  await expect(menu).toHaveCount(0)
})

test("khung 375px: trên /khoa-hoc chọn khoá trong Ô tìm kiếm → mở trang riêng của khoá", async ({ page }) => {
  await page.goto("/khoa-hoc")

  await siteSearch(page).fill("sư phạm")
  await page.getByRole("option", { name: course.title }).click()

  await expect(page).toHaveURL(coursePath(course.slug))
  await expect(page.getByRole("heading", { level: 1 })).toContainText(course.title)
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport()
})

test("khung 375px: gửi Popup Nhận tư vấn ngay → thấy màn đã gửi", async ({ page }) => {
  let sent = 0
  await page.route("**/api/lead", async (route) => {
    sent += 1
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto("/lien-he")
  await siteFooter(page).getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  const dialog = consultDialog(page)
  await dialog.getByLabel("Họ và tên", { exact: true }).fill("Trần Thị Mobile")
  await dialog.getByLabel("Số điện thoại", { exact: true }).fill("0912345678")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  await expect(dialog.getByRole("status")).toContainText("Đã nhận!")
  expect(sent).toBe(1)
})

// #213: như e2e/lead.spec.ts, nhưng chạm ở khung điện thoại.
test("khung 375px: Popup — sửa ô lỗi rồi chạm nút gửi một lần → đã gửi", async ({ page }) => {
  await page.route("**/api/lead", (route) => route.fulfill({ json: { ok: true } }))
  await page.goto("/lien-he")
  await siteFooter(page).getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  await fixNameThenPressOnce(page, consultDialog(page), "NHẬN TƯ VẤN NGAY", "touch", 0.85)
  await expect(consultDialog(page).getByRole("status")).toContainText("Đã nhận!")
})

test("khung 375px: form Gọi lại — sửa ô lỗi rồi chạm nút gửi một lần → đã gửi", async ({ page }) => {
  await page.route("**/api/lead", (route) => route.fulfill({ json: { ok: true } }))
  await page.goto("/khoa-hoc")

  await fixNameThenPressOnce(page, callbackForm(page), "GỌI LẠI CHO TÔI", "touch", 0.85)
  await expect(page.getByRole("status")).toContainText("Đã nhận!")
})
