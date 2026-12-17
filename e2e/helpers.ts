import type { Page } from "@playwright/test"

import { PUBLISHING_MESSAGES } from "@/lib/admin-kit/publishing/messages"

import { expect } from "./fixtures"

// Locator dùng chung — bám theo role/tên hiển thị, không bám cấu trúc DOM, để các thay đổi giao diện
// nhỏ (thêm dòng nhắc, thêm ô honeypot ẩn…) không làm vỡ test.

/** Ô tìm kiếm duy nhất của site (form role="search"). */
export function siteSearch(page: Page) {
  return page.getByRole("search").getByRole("combobox")
}

/**
 * Chân trang chung (SiteFooter). Không dùng getByRole("contentinfo") được vì footer hiện nằm
 * trong <main> (mất landmark); trang còn có <footer> khác (thẻ nhật ký lớp học, Giới thiệu)
 * nên lọc theo cột "Hợp tác tuyển sinh" chỉ chân trang chung mới có.
 */
export function siteFooter(page: Page) {
  return page.locator("footer").filter({ hasText: "Hợp tác tuyển sinh" })
}

/** Menu điều hướng chính trên thanh đầu trang (desktop; điện thoại dùng menu ngăn kéo). */
export function mainNav(page: Page) {
  return page.getByRole("navigation", { name: "Điều hướng chính" })
}

/** Khung chat của Trợ lý tư vấn AI. */
export function chatDialog(page: Page) {
  return page.getByRole("dialog", { name: "Trợ lý Việt Tinh Nguyên" })
}

/** Popup "Nhận tư vấn ngay". */
export function consultDialog(page: Page) {
  return page.getByRole("dialog", { name: "Nhận tư vấn ngay" })
}

/** Câu hỏi cuối của người dùng trong body POST /api/chat ({ messages: [{ role, text }] }). */
export function askedQuestion(body: unknown): string | undefined {
  const messages = (body as { messages?: { role: string; text: string }[] } | null)?.messages ?? []
  return messages.filter((message) => message.role === "user").at(-1)?.text
}

/**
 * Quản trị viên dùng cho E2E (Trang quản trị, #155). e2e/global-setup.ts tạo bằng `pnpm admin:create`
 * (idempotent) trên DB của server test — chỉ là DB dev/CI, không bao giờ staging/production.
 */
export const E2E_ADMIN = {
  email: "e2e-admin@vtn.test",
  name: "Quản trị E2E",
  password: "e2e-mat-khau-dai",
} as const

/** Đăng nhập Trang quản trị bằng tài khoản E2E (đang đứng ở trang đăng nhập). */
export async function signInAdmin(page: Page, password: string = E2E_ADMIN.password) {
  await signInAs(page, E2E_ADMIN.email, password)
}

/** Đăng nhập Trang quản trị bằng một tài khoản bất kỳ (đang đứng ở trang đăng nhập). */
export async function signInAs(page: Page, email: string, password: string) {
  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Mật khẩu").fill(password)
  await page.getByRole("button", { name: "Đăng nhập" }).click()
}

// ---- Trang quản trị: Nháp / Xuất bản (#161, #163) ----

/** Dòng trạng thái ở thanh hành động (một trong 4 câu của docs/admin-ui.md §5). */
export const adminStatus = (page: Page) => page.getByTestId("publishing-status")
export const adminNav = (page: Page) => page.getByRole("navigation", { name: "Trang quản trị" })

/** Đăng nhập (nếu chưa) rồi mở trang sửa `row` trong khu `section`. */
export async function openAdmin(page: Page, section: "Trường" | "Danh mục" | "Khoá học", row: string) {
  await page.goto("/admin")
  if (new URL(page.url()).pathname.startsWith("/admin/dang-nhap")) await signInAdmin(page)
  await adminNav(page).getByRole("link", { name: section }).click()
  await expect(page.getByRole("heading", { level: 1, name: section })).toBeVisible()
  await page.getByRole("link", { name: row, exact: true }).click()
  await expect(page.getByRole("heading", { level: 1, name: row })).toBeVisible()
}

/** Bấm Xuất bản, kiểm hộp xác nhận có `changedLabel`, xác nhận, chờ toast + dòng trạng thái. */
export async function publishConfirmed(page: Page, changedLabel: string) {
  await page.getByRole("button", { name: PUBLISHING_MESSAGES.buttons.publish, exact: true }).click()
  const dialog = page.getByRole("dialog", { name: PUBLISHING_MESSAGES.publishDialog.title })
  await expect(dialog.getByRole("list", { name: "Các trường đã đổi" })).toContainText(changedLabel)
  await dialog.getByRole("button", { name: PUBLISHING_MESSAGES.publishDialog.confirm }).click()
  // `.first()`: Xuất bản liền nhau thì toast cũ có thể chưa tắt; dòng trạng thái bên dưới mới là mốc chờ.
  await expect(page.getByText(PUBLISHING_MESSAGES.toast.published).first()).toBeVisible()
  await expect(adminStatus(page)).toHaveText(PUBLISHING_MESSAGES.status.published)
}

/**
 * `from` trả 308 sang đúng `to` (một bước, không theo chuyển hướng). Thử lại tới 5 giây: ngay sau Xuất bản,
 * request đầu của site đôi khi còn bản cũ trong Data Cache (docs/admin.md → Chưa làm).
 */
export async function expectRedirect(page: Page, from: string, to: string) {
  await expect
    .poll(
      async () => {
        const response = await page.request.get(from, { maxRedirects: 0 })
        return `${response.status()} ${response.headers().location ?? ""}`
      },
      { timeout: 5_000, message: `${from} → ${to}` },
    )
    .toBe(`308 ${to}`)
}
