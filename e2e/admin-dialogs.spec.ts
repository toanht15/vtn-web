import type { Locator, Page } from "@playwright/test"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { UNIVERSITY_FIELDS } from "@/lib/admin/entities/university-schema"
import { universities } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { adminNav, openAdmin, signInAdmin } from "./helpers"

// Hộp thoại của Trang quản trị (components/ui/dialog.tsx): đóng bằng Esc / nút phụ thì focus về chỗ vừa mở (#228);
// tên mục rất dài không dấu cách không đẩy nút ra ngoài màn hình (#218).

const university = universities.find((u) => u.id !== "dh-vinh")!

/** Mở hộp thoại bằng bàn phím từ `opener`, đóng bằng Esc, focus phải về lại `opener`. */
async function expectFocusReturns(page: Page, opener: Locator, dialogName: string | RegExp) {
  const dialog = page.getByRole("dialog", { name: dialogName })
  await opener.focus()
  await page.keyboard.press("Enter")
  await expect(dialog).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(opener).toBeFocused()
}

test("Đóng hộp thoại bằng Esc → focus về nút / link vừa mở", async ({ page }) => {
  await openAdmin(page, "Trường", university.fullName)
  await expectFocusReturns(page, page.getByRole("button", { name: "Xoá trường" }), /^Xoá trường/)

  // Không lưu gì: chỉ cần có thay đổi để nút Xuất bản, Xem trước và hộp rời trang hoạt động.
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill("Đang sửa dở")
  await expectFocusReturns(page, page.getByRole("button", { name: M.buttons.publish, exact: true }), M.publishDialog.title)
  const link = adminNav(page).getByRole("link", { name: "Danh mục" })
  await expectFocusReturns(page, link, M.leaveDialog.title)

  // Đóng bằng nút trong hộp cũng vậy.
  await page.keyboard.press("Enter")
  await page.getByRole("dialog").getByRole("button", { name: M.leaveDialog.stay }).press("Enter")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(link).toBeFocused()
})

test("Hộp chọn ảnh: Esc → focus về nút Chọn từ Thư viện ảnh", async ({ page }) => {
  await page.goto("/admin/khoa-hoc/moi")
  await signInAdmin(page)
  await page.getByRole("tab", { name: "Ảnh" }).click()
  await expectFocusReturns(page, page.getByRole("button", { name: "Chọn từ Thư viện ảnh" }), "Chọn từ Thư viện ảnh")
})

test("Tên 200 ký tự không dấu cách: hộp xác nhận Xoá vẫn nằm trong màn hình, bấm được nút", async ({ page }) => {
  const name = `E2E${"q".repeat(197)}`
  await page.goto("/admin/truong/moi")
  await signInAdmin(page)
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(name)
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(page).toHaveURL(/\/admin\/truong\/[0-9a-f-]{36}$/)

  for (const viewport of [{ width: 375, height: 812 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport)
    await page.getByRole("button", { name: "Xoá trường" }).click()
    const dialog = page.getByRole("dialog", { name: `Xoá trường “${name}”?` })
    await expect(dialog).toBeInViewport({ ratio: 1 })
    // Tiêu đề ngắt dòng trong hộp, không tràn qua mép.
    expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
    await expect(dialog.getByRole("button", { name: "Xoá trường" })).toBeInViewport({ ratio: 1 })
    await dialog.getByRole("button", { name: "Huỷ" }).click()
    await expect(dialog).toHaveCount(0)
  }

  await page.getByRole("button", { name: "Xoá trường" }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Xoá trường" }).click()
  await expect(page).toHaveURL(/\/admin\/truong$/)
})
