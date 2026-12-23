import { existsSync } from "node:fs"

import { like } from "drizzle-orm"

import { FORGOT_PASSWORD_SENT, PASSWORD_SET_NOTICE, SIGN_IN_ERRORS } from "@/lib/admin/messages"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import { users } from "@/lib/db/schema"

import { expect, test } from "./fixtures"
import { signInAdmin, signInAs } from "./helpers"
import { passwordLink, waitForEmail } from "./mailpit"

// Người dùng (#160): Quản trị viên mời → người được mời mở email (Mailpit) → đặt mật khẩu → đăng nhập; Biên tập
// viên không vào được màn Người dùng (và Nhật ký hoạt động, #172); link dùng một lần; quên mật khẩu gửi email; khoá tài khoản đăng xuất
// ngay và chặn đăng nhập. Người dùng E2E có email `e2e-moi-*@vtn.test`, xoá ở cuối.

test.describe.configure({ mode: "serial" })

const EMAIL_PREFIX = "e2e-moi-"
const invitee = {
  name: "Biên tập E2E",
  email: `${EMAIL_PREFIX}${Date.now()}@vtn.test`,
  password: "mat-khau-e2e-moi",
}
let inviteLink = ""

test.afterAll(async () => {
  // Như e2e/global-setup.ts: DATABASE_URL trong môi trường (CI) hoặc .env ở máy dev.
  if (existsSync(".env")) process.loadEnvFile(".env")
  const { db, close } = createDb(databaseUrlFromEnv())
  try {
    await db.delete(users).where(like(users.email, `${EMAIL_PREFIX}%@vtn.test`))
  } finally {
    await close()
  }
})

test("Quản trị viên mời Biên tập viên → email có link đặt mật khẩu", async ({ page }) => {
  await page.goto("/admin/nguoi-dung")
  await signInAdmin(page)
  await expect(page.getByRole("heading", { name: "Người dùng" })).toBeVisible()

  await page.getByRole("link", { name: "Mời người dùng" }).click()
  await page.getByLabel("Tên hiển thị").fill(invitee.name)
  await page.getByLabel("Email").fill(invitee.email)
  await page.getByRole("radio", { name: /Biên tập viên/ }).check()
  const sentAt = new Date(Date.now() - 1000)
  await page.getByRole("button", { name: "Gửi lời mời" }).click()

  await expect(page.getByText("Đã gửi lời mời.")).toBeVisible()
  await expect(page).toHaveURL(/\/admin\/nguoi-dung$/)
  const row = page.getByRole("row").filter({ hasText: invitee.email })
  await expect(row).toContainText("Chờ đặt mật khẩu")
  await expect(row).toContainText("Biên tập viên")

  const message = await waitForEmail(invitee.email, "Lời mời", { since: sentAt })
  expect(message.Text).toContain("Biên tập viên")
  inviteLink = passwordLink(message)
})

test("mở link trong email → đặt mật khẩu → đăng nhập; Biên tập viên không vào được màn Người dùng", async ({ page }) => {
  await page.goto(inviteLink)
  await expect(page.getByRole("heading", { name: "Đặt mật khẩu" })).toBeVisible()
  await page.getByLabel("Mật khẩu mới").fill(invitee.password)
  await page.getByLabel("Nhập lại mật khẩu").fill("khong-giong-nhau")
  await page.getByRole("button", { name: "Đặt mật khẩu" }).click()
  await expect(page.getByRole("alert").filter({ hasText: "không giống nhau" })).toBeVisible()

  await page.getByLabel("Mật khẩu mới").fill(invitee.password)
  await page.getByLabel("Nhập lại mật khẩu").fill(invitee.password)
  await page.getByRole("button", { name: "Đặt mật khẩu" }).click()
  await expect(page).toHaveURL(/\/admin\/dang-nhap\?da-dat-mat-khau=1$/)
  await expect(page.getByText(PASSWORD_SET_NOTICE)).toBeVisible()

  await signInAs(page, invitee.email, invitee.password)
  await expect(page.getByRole("heading", { name: "Tổng quan" })).toBeVisible()
  await expect(page.getByText(`Chào ${invitee.name}.`)).toBeVisible()
  const nav = page.getByRole("navigation", { name: "Trang quản trị" })
  await expect(nav.getByRole("link", { name: "Danh mục" })).toBeVisible()
  await expect(nav.getByRole("link", { name: "Người dùng" })).toHaveCount(0)

  await page.goto("/admin/nguoi-dung")
  await expect(page).toHaveURL(/\/admin\?khong-du-quyen=1$/)
  await expect(page.getByRole("alert").filter({ hasText: "không có quyền" })).toBeVisible()

  // Nhật ký hoạt động (#172): chỉ Quản trị viên — Biên tập viên không thấy trong sidebar, gõ URL thì bị đưa về.
  await expect(nav.getByRole("link", { name: "Nhật ký hoạt động" })).toHaveCount(0)
  await page.goto("/admin/nhat-ky-hoat-dong")
  await expect(page).toHaveURL(/\/admin\?khong-du-quyen=1$/)
  await expect(page.getByRole("heading", { level: 1, name: "Nhật ký hoạt động" })).toHaveCount(0)
  // Tổng quan của Biên tập viên vẫn có cả ba khối (quyền content.edit + leads.manage).
  for (const title of ["Lead mới chờ gọi", "Nháp đang dở", "Đợt sắp hết hạn đăng ký"]) await expect(page.getByRole("region", { name: title })).toBeVisible()
})

test("link mời đã dùng → báo hết hạn", async ({ page }) => {
  await page.goto(inviteLink)
  await expect(page.getByRole("heading", { name: "Link đã hết hạn" })).toBeVisible()
  await expect(page.getByLabel("Mật khẩu mới")).toHaveCount(0)
})

test("quên mật khẩu → email đặt lại mật khẩu", async ({ page }) => {
  await page.goto("/admin/dang-nhap")
  await page.getByRole("link", { name: "Quên mật khẩu?" }).click()
  await expect(page.getByRole("heading", { name: "Quên mật khẩu" })).toBeVisible()
  const sentAt = new Date(Date.now() - 1000)
  await page.getByLabel("Email").fill(invitee.email)
  await page.getByRole("button", { name: "Gửi link đặt lại" }).click()
  await expect(page.getByText(FORGOT_PASSWORD_SENT)).toBeVisible()

  const message = await waitForEmail(invitee.email, "Đặt lại mật khẩu", { since: sentAt })
  await page.goto(passwordLink(message))
  await expect(page.getByRole("heading", { name: "Đặt mật khẩu mới" })).toBeVisible()
})

test("Quản trị viên khoá tài khoản → người đó bị đăng xuất ngay, không đăng nhập lại được", async ({ page, browser }) => {
  // Người được mời đang đăng nhập ở một trình duyệt khác.
  const other = await browser.newContext()
  const otherPage = await other.newPage()
  await otherPage.goto("/admin/dang-nhap")
  await signInAs(otherPage, invitee.email, invitee.password)
  await expect(otherPage.getByRole("heading", { name: "Tổng quan" })).toBeVisible()

  await page.goto("/admin/nguoi-dung")
  await signInAdmin(page)
  await page.getByRole("link", { name: invitee.name }).click()
  await expect(page.getByRole("heading", { name: invitee.name })).toBeVisible()
  await page.getByRole("button", { name: "Khoá tài khoản" }).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog).toContainText(`Khoá tài khoản “${invitee.name}”?`)
  await dialog.getByRole("button", { name: "Khoá tài khoản" }).click()
  await expect(page.getByText("Đã khoá tài khoản.")).toBeVisible()
  await expect(page.getByRole("main").getByText("Đã khoá", { exact: true })).toBeVisible()

  await otherPage.reload()
  await expect(otherPage).toHaveURL(/\/admin\/dang-nhap/)
  await signInAs(otherPage, invitee.email, invitee.password)
  await expect(otherPage.getByRole("alert").filter({ hasText: SIGN_IN_ERRORS.locked })).toBeVisible()
  await other.close()
})

test("Quản trị viên không tự khoá mình được", async ({ page }) => {
  await page.goto("/admin/nguoi-dung")
  await signInAdmin(page)
  await page.getByRole("link", { name: /\(bạn\)$/ }).click()
  await expect(page.getByText("Đây là tài khoản của bạn")).toBeVisible()
  await expect(page.getByRole("button", { name: "Khoá tài khoản" })).toHaveCount(0)
})
