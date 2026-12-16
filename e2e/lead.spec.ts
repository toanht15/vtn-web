import type { Page } from "@playwright/test"

import { LEAD_MESSAGES } from "@/lib/lead"
import { TURNSTILE_FIELD } from "@/lib/turnstile-shared"

import { expect, test } from "./fixtures"
import { consultDialog, siteFooter } from "./helpers"
import { e2eTurnstileToken } from "./turnstile"

// Popup "Nhận tư vấn ngay" (CONTEXT.md → Lead). /api/lead bị chặn ở tầng mạng — không ghi DB.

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
  const openedAt = Date.now()
  await openFromFooter(page)

  const dialog = consultDialog(page)
  await expect(dialog).toBeVisible()
  await dialog.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await dialog.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  await expect(dialog.getByRole("status")).toContainText("Đã nhận!")
  expect(leads).toHaveLength(1)
  expect(leads[0]).toMatchObject({ name: "Nguyễn Văn E2E", phone: "0901234567", source: "Trang chủ · Chân trang" })
  // Bằng chứng đồng ý (D22): lúc popup cùng dòng LeadConsent hiện ra, trước lúc bấm gửi.
  const consentShownAt = Date.parse(String(leads[0].consentShownAt))
  expect(consentShownAt).toBeGreaterThanOrEqual(openedAt - 1000)
  expect(consentShownAt).toBeLessThanOrEqual(Date.now())
  // Turnstile (#131): Lead gửi kèm token của widget.
  expect(leads[0][TURNSTILE_FIELD]).toBe(e2eTurnstileToken(1))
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

test("Popup Nhận tư vấn ngay: máy chủ báo gửi quá nhiều lần (429) → hiện đúng thông báo, giữ form", async ({ page }) => {
  await page.route("**/api/lead", (route) => route.fulfill({ status: 429, json: { ok: false, error: "rate-limited" } }))
  await page.goto("/")
  await openFromFooter(page)

  const dialog = consultDialog(page)
  await dialog.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await dialog.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()

  await expect(dialog.getByRole("alert")).toHaveText(LEAD_MESSAGES.rateLimited)
  await expect(dialog.getByRole("status")).toHaveCount(0)
  await expect(dialog.getByLabel("Họ và tên", { exact: true })).toHaveValue("Nguyễn Văn E2E")
})

test("Form Gọi lại cho tôi (/khoa-hoc): token Turnstile bị từ chối (403) → báo lỗi; gửi lại dùng token mới", async ({ page }) => {
  const tokens: unknown[] = []
  await page.route("**/api/lead", async (route) => {
    tokens.push(route.request().postDataJSON()[TURNSTILE_FIELD])
    await route.fulfill(
      tokens.length === 1 ? { status: 403, json: { ok: false, error: "challenge-failed" } } : { json: { ok: true } },
    )
  })
  await page.goto("/khoa-hoc")

  const form = page.locator("form").filter({ has: page.getByRole("button", { name: "GỌI LẠI CHO TÔI" }) })
  await form.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await form.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await form.getByRole("button", { name: "GỌI LẠI CHO TÔI" }).click()
  await expect(form.getByRole("alert")).toHaveText(LEAD_MESSAGES.sendFailed)

  await form.getByRole("button", { name: "GỌI LẠI CHO TÔI" }).click()
  await expect(page.getByRole("status")).toContainText("Đã nhận!")
  // Token dùng một lần: lần gửi sau mang token mới của widget.
  expect(tokens).toEqual([e2eTurnstileToken(1), e2eTurnstileToken(2)])
})

test("Form Gọi lại cho tôi (/khoa-hoc): máy chủ báo gửi quá nhiều lần (429) → hiện đúng thông báo", async ({ page }) => {
  await page.route("**/api/lead", (route) => route.fulfill({ status: 429, json: { ok: false, error: "rate-limited" } }))
  await page.goto("/khoa-hoc")

  const form = page.locator("form").filter({ has: page.getByRole("button", { name: "GỌI LẠI CHO TÔI" }) })
  await form.getByLabel("Họ và tên", { exact: true }).fill("Nguyễn Văn E2E")
  await form.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await form.getByRole("button", { name: "GỌI LẠI CHO TÔI" }).click()

  await expect(form.getByRole("alert")).toHaveText(LEAD_MESSAGES.rateLimited)
  await expect(form.getByLabel("Họ và tên", { exact: true })).toHaveValue("Nguyễn Văn E2E")
})
