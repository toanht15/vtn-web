import type { Page } from "@playwright/test"

import { LEAD_MESSAGES } from "@/lib/lead"

import { expect, test } from "./fixtures"
import { consultDialog, siteFooter } from "./helpers"

// Popup "Nhận tư vấn ngay" (CONTEXT.md → Lead). /api/lead bị chặn ở tầng mạng — không gọi Apps Script.

function openFromFooter(page: Page) {
  return siteFooter(page).getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
}

test("gửi Popup Nhận tư vấn ngay hợp lệ → thấy màn đã gửi", async ({ page }) => {
  const leads: Record<string, unknown>[] = []
  await page.route("**/api/lead", async (route) => {
    leads.push(route.request().postDataJSON())
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto("/")
  await openFromFooter(page)

  const dialog = consultDialog(page)
  await expect(dialog).toBeVisible()
  await dialog.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await dialog.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  await expect(dialog.getByRole("status")).toContainText("Đã nhận!")
  expect(leads).toHaveLength(1)
  expect(leads[0]).toMatchObject({ name: "Nguyễn Văn E2E", phone: "0901234567", source: "Trang chủ · Chân trang" })
})

test("Popup Nhận tư vấn ngay: dữ liệu sai → báo lỗi từng ô, không gửi", async ({ page }) => {
  let sent = 0
  await page.route("**/api/lead", async (route) => {
    sent += 1
    await route.fulfill({ json: { ok: true } })
  })
  await page.goto("/lien-he")
  await openFromFooter(page)

  const dialog = consultDialog(page)
  const name = dialog.getByLabel("Họ và tên", { exact: true })
  const phone = dialog.getByLabel("Số điện thoại", { exact: true })
  const email = dialog.getByLabel("Email", { exact: true })
  await name.fill("A")
  await phone.fill("123")
  await email.fill("khong-phai-email")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  await expect(dialog.getByText(LEAD_MESSAGES.name)).toBeVisible()
  await expect(dialog.getByText(LEAD_MESSAGES.phone)).toBeVisible()
  await expect(dialog.getByText(LEAD_MESSAGES.email)).toBeVisible()
  await expect(name).toHaveAttribute("aria-invalid", "true")
  await expect(phone).toHaveAttribute("aria-invalid", "true")
  await expect(email).toHaveAttribute("aria-invalid", "true")
  // Con trỏ nhảy về ô sai đầu tiên, dữ liệu đã gõ giữ nguyên.
  await expect(name).toBeFocused()
  await expect(phone).toHaveValue("123")
  await expect(dialog.getByRole("status")).toHaveCount(0)
  expect(sent).toBe(0)
})
