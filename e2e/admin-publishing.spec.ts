import type { Page } from "@playwright/test"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { CATEGORY_FIELDS } from "@/lib/admin/entities/category-schema"
import { UNIVERSITY_FIELDS } from "@/lib/admin/entities/university-schema"
import { categories, universities } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { signInAdmin } from "./helpers"

// Nháp → Xuất bản (#161) trên Trường và Danh mục: Lưu nháp không đổi site, Xuất bản đổi ngay (updateTag),
// lỗi validate chuyển tới đúng tab, hộp rời trang khi còn thay đổi chưa lưu. Mỗi test trả dữ liệu về như cũ
// bằng chính luồng Xuất bản.

// Các test ở đây sửa chung dữ liệu Trường / Danh mục: chạy lần lượt.
test.describe.configure({ mode: "serial" })

const university = universities.find((u) => u.id === "dh-vinh")!
const category = categories.find((c) => c.id === "bao-chi")!

const status = (page: Page) => page.getByTestId("publishing-status")
const nav = (page: Page) => page.getByRole("navigation", { name: "Trang quản trị" })

async function openAdmin(page: Page, section: "Trường" | "Danh mục", row: string) {
  await page.goto("/admin")
  await signInAdmin(page)
  await nav(page).getByRole("link", { name: section }).click()
  await expect(page.getByRole("heading", { level: 1, name: section })).toBeVisible()
  await page.getByRole("link", { name: row, exact: true }).click()
  await expect(page.getByRole("heading", { level: 1, name: row })).toBeVisible()
}

async function publishConfirmed(page: Page, changedLabel: string) {
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  const dialog = page.getByRole("dialog", { name: M.publishDialog.title })
  await expect(dialog.getByRole("list", { name: "Các trường đã đổi" })).toContainText(changedLabel)
  await dialog.getByRole("button", { name: M.publishDialog.confirm }).click()
  await expect(page.getByText(M.toast.published)).toBeVisible()
  await expect(status(page)).toHaveText(M.status.published)
}

test("Trường: sửa → Lưu nháp (khách chưa thấy) → Xuất bản (có Lịch sử) → khớp bản trên site", async ({ page }) => {
  await openAdmin(page, "Trường", university.fullName)
  await expect(status(page)).toHaveText(M.status.synced)
  await expect(page.getByRole("button", { name: M.buttons.save })).toBeDisabled()
  await expect(page.getByRole("button", { name: M.buttons.publish, exact: true })).toBeDisabled()

  const edited = `${university.fullName} (E2E)`
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(edited)
  await expect(status(page)).toHaveText(M.status.unsaved)

  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(page.getByText(M.toast.saved)).toBeVisible()
  await expect(status(page)).toHaveText(/^Đã lưu nháp lúc \d{2}:\d{2} · khách chưa thấy$/)

  // Danh sách: dòng có nháp hiện "Có thay đổi", lọc được bằng tab.
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Trường" }).click()
  await page.getByRole("navigation", { name: "Lọc theo trạng thái" }).getByRole("link", { name: /Có thay đổi/ }).click()
  const row = page.getByRole("row", { name: new RegExp(edited.replace(/[()]/g, "\\$&")) })
  await expect(row).toContainText("Có thay đổi")
  await expect(row).toContainText("Quản trị E2E")
  await row.getByRole("link").click()

  await expect(page.getByLabel(UNIVERSITY_FIELDS.fullName)).toHaveValue(edited)
  await publishConfirmed(page, UNIVERSITY_FIELDS.fullName)

  // Trả về như cũ (cũng qua Xuất bản).
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(university.fullName)
  await publishConfirmed(page, UNIVERSITY_FIELDS.fullName)
  await page.reload()
  await expect(status(page)).toHaveText(M.status.synced)
})

test("Danh mục: Lưu nháp → site chưa đổi → Xuất bản → site đổi ngay", async ({ page, context }) => {
  const site = await context.newPage()
  const bar = () => site.getByRole("button", { name: "Báo chí Truyền thông", exact: true })
  await site.goto("/khoa-hoc")
  await expect(site.getByRole("button", { name: category.label, exact: true })).toBeVisible()

  await openAdmin(page, "Danh mục", category.label)
  await page.getByRole("tab", { name: "Thanh danh mục" }).click()
  await page.getByLabel(CATEGORY_FIELDS.shortLabel).fill("Báo chí\nTruyền thông")
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(status(page)).toHaveText(/khách chưa thấy$/)

  await site.reload()
  await expect(site.getByRole("button", { name: category.label, exact: true })).toBeVisible()
  await expect(bar()).toHaveCount(0)

  await publishConfirmed(page, CATEGORY_FIELDS.shortLabel)
  await site.reload()
  await expect(bar()).toBeVisible()

  // Trả về như cũ: bỏ trống tên ngắn → site dùng lại Tên danh mục.
  await page.getByLabel(CATEGORY_FIELDS.shortLabel).fill("")
  await publishConfirmed(page, CATEGORY_FIELDS.shortLabel)
  await site.reload()
  await expect(site.getByRole("button", { name: category.label, exact: true })).toBeVisible()
})

test("Danh mục: Xuất bản lỗi validate → không mở hộp xác nhận, chuyển tới tab có lỗi, báo dưới ô", async ({ page }) => {
  await openAdmin(page, "Danh mục", category.label)
  await page.getByRole("tab", { name: "Thanh danh mục" }).click()
  await page.getByLabel(CATEGORY_FIELDS.shortLabel).fill("Một\nHai\nBa\nBốn")
  await page.getByRole("tab", { name: "Thông tin chung" }).click()
  await page.getByLabel(CATEGORY_FIELDS.label).fill("")

  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(page.getByText("Nhập tên danh mục.")).toBeVisible()
  await expect(page.getByLabel(CATEGORY_FIELDS.label)).toBeFocused()
  await expect(page.getByRole("tab", { name: /Thanh danh mục.*có lỗi/ })).toBeVisible()

  await page.getByLabel(CATEGORY_FIELDS.label).fill(category.label)
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await expect(page.getByRole("tab", { name: /Thanh danh mục/ })).toHaveAttribute("aria-selected", "true")
  await expect(page.getByText("Tối đa 3 dòng.")).toBeVisible()
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("Rời trang khi còn thay đổi chưa lưu → hỏi: Ở lại / Bỏ thay đổi", async ({ page }) => {
  await openAdmin(page, "Trường", university.fullName)
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill("Đang sửa dở")

  await nav(page).getByRole("link", { name: "Danh mục" }).click()
  const dialog = page.getByRole("dialog", { name: M.leaveDialog.title })
  await expect(dialog).toBeVisible()
  await dialog.getByRole("button", { name: M.leaveDialog.stay }).click()
  await expect(page.getByLabel(UNIVERSITY_FIELDS.fullName)).toHaveValue("Đang sửa dở")

  await nav(page).getByRole("link", { name: "Danh mục" }).click()
  await dialog.getByRole("button", { name: M.leaveDialog.discard }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Danh mục" })).toBeVisible()
})

test("Thêm Trường mới → Lưu nháp (Nháp, chưa có trên site) → Xoá nháp", async ({ page }) => {
  await page.goto("/admin/truong")
  await signInAdmin(page)
  await page.getByRole("link", { name: "Thêm trường" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Trường mới" })).toBeVisible()
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill("Trường E2E tạm")
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(page).toHaveURL(/\/admin\/truong\/[0-9a-f-]{36}$/)
  await expect(page.getByRole("heading", { level: 1, name: "Trường E2E tạm" })).toBeVisible()
  await expect(page.getByText("Nháp", { exact: true })).toBeVisible()

  await page.getByRole("button", { name: "Xoá trường" }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Xoá trường" }).click()
  await expect(page).toHaveURL(/\/admin\/truong$/)
  await expect(page.getByRole("link", { name: "Trường E2E tạm" })).toHaveCount(0)
})
