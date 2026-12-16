import type { Page } from "@playwright/test"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { CATEGORY_FIELDS } from "@/lib/admin/entities/category-schema"
import { UNIVERSITY_FIELDS } from "@/lib/admin/entities/university-schema"
import { adminPreviewHref } from "@/lib/admin/paths"
import { PREVIEW_MESSAGES } from "@/lib/preview"
import { categories, universities } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { adminStatus as status, openAdmin, publishConfirmed } from "./helpers"

// Xem trước, Lịch sử / Khôi phục, hai người cùng sửa (#163). Mỗi test trả dữ liệu về như cũ.
// Dùng Danh mục "Kế toán" và Trường "Nội vụ" / "Sài Gòn" — không spec nào khác đụng tới.
test.describe.configure({ mode: "serial" })

const category = categories.find((c) => c.id === "ke-toan")!
const noiVu = universities.find((u) => u.id === "dh-noi-vu")!
const saiGon = universities.find((u) => u.id === "dh-sai-gon")!
const DRAFT_LABEL = "Kế toán NHÁP E2E"
const PREVIEW_HREF = adminPreviewHref("/khoa-hoc")

const categoryButton = (page: Page, name: string) => page.getByRole("button", { name, exact: true })
const previewBar = (page: Page) => page.getByRole("region", { name: "Xem trước" })

/** Lưu nháp trùng với bản trên site → nháp bị xoá, mục về "Khớp với bản trên site". */
async function saveBackToSynced(page: Page) {
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(page.getByText(M.toast.savedSynced)).toBeVisible()
  await expect(status(page)).toHaveText(M.status.synced)
}

test("Xem trước: trang thật hiện nháp; khách không thấy; Data Cache không bị nhiễm nháp", async ({ page, context, request }) => {
  // 1. Xuất bản một Trường (cùng cache tag với Danh mục) để Data Cache của danh mục khoá học bị xoá: lần đọc
  //    kế tiếp sẽ là lần đọc của bản xem trước. Nếu bản xem trước ghi vào cache, khách ở bước 4 sẽ thấy nháp.
  await openAdmin(page, "Trường", noiVu.fullName)
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(`${noiVu.fullName} (E2E)`)
  await publishConfirmed(page, UNIVERSITY_FIELDS.fullName)
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(noiVu.fullName)
  await publishConfirmed(page, UNIVERSITY_FIELDS.fullName)

  // 2. Sửa Danh mục, chưa lưu → Xem trước hỏi lưu nháp trước.
  await openAdmin(page, "Danh mục", category.label)
  await page.getByLabel(CATEGORY_FIELDS.label).fill(DRAFT_LABEL)
  await page.getByRole("button", { name: M.buttons.preview }).click()
  const ask = page.getByRole("dialog", { name: M.preview.askTitle })
  await expect(ask).toBeVisible()
  const popupPromise = context.waitForEvent("page")
  await ask.getByRole("button", { name: M.preview.saveAndPreview }).click()
  await expect(status(page)).toHaveText(/khách chưa thấy$/)

  // 3. Tab mới: trang /khoa-hoc thật, render bằng nháp, có thanh "Đang xem bản nháp · Thoát".
  const preview = await popupPromise
  await preview.waitForURL(/\/khoa-hoc$/)
  await expect(previewBar(preview)).toContainText(PREVIEW_MESSAGES.banner)
  await expect(categoryButton(preview, DRAFT_LABEL)).toBeVisible()
  await expect(categoryButton(preview, category.label)).toHaveCount(0)

  // 4. Khách (không cookie) cùng lúc: bản đang chạy, không có nháp, không có thanh xem trước.
  const visitorHtml = await (await request.get("/khoa-hoc")).text()
  expect(visitorHtml).toContain(category.label)
  expect(visitorHtml).not.toContain(DRAFT_LABEL)
  expect(visitorHtml).not.toContain(PREVIEW_MESSAGES.banner)

  // 5. Thoát → cùng trang, bản khách thấy.
  await previewBar(preview).getByRole("link", { name: PREVIEW_MESSAGES.exit }).click()
  await preview.waitForURL(/\/khoa-hoc$/)
  await expect(categoryButton(preview, category.label)).toBeVisible()
  await expect(categoryButton(preview, DRAFT_LABEL)).toHaveCount(0)
  await expect(previewBar(preview)).toHaveCount(0)

  // Trả về như cũ: tên gốc + Lưu nháp → nháp bị xoá.
  await page.getByLabel(CATEGORY_FIELDS.label).fill(category.label)
  await saveBackToSynced(page)
})

test("Người chưa đăng nhập mở link xem trước → trang đăng nhập, không bật được xem trước, không thấy nháp", async ({ page, request }) => {
  await openAdmin(page, "Danh mục", category.label)
  await page.getByLabel(CATEGORY_FIELDS.label).fill(DRAFT_LABEL)
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(status(page)).toHaveText(/khách chưa thấy$/)

  // Không cookie phiên → proxy đẩy về trang đăng nhập; cookie phiên giả → route kiểm DB, cũng về đăng nhập.
  for (const headers of [{}, { cookie: "better-auth.session_token=gia-mao.chu-ky-sai" }] as Record<string, string>[]) {
    const response = await request.get(PREVIEW_HREF, { headers, maxRedirects: 0 })
    expect(response.status()).toBeGreaterThanOrEqual(300)
    expect(response.status()).toBeLessThan(400)
    expect(response.headers().location).toContain("/admin/dang-nhap")
    expect(response.headers()["set-cookie"] ?? "").not.toContain("__prerender_bypass")
  }
  const followed = await request.get(PREVIEW_HREF)
  expect(new URL(followed.url()).pathname).toBe("/admin/dang-nhap")
  const html = await (await request.get("/khoa-hoc")).text()
  expect(html).not.toContain(DRAFT_LABEL)

  await page.getByLabel(CATEGORY_FIELDS.label).fill(category.label)
  await saveBackToSynced(page)
})

test("Lịch sử: mỗi lần Xuất bản một dòng; Khôi phục ra nháp, phải Xuất bản mới lên site", async ({ page }) => {
  const edited = `${noiVu.fullName} (bản cũ E2E)`
  await openAdmin(page, "Trường", noiVu.fullName)
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(edited)
  await publishConfirmed(page, UNIVERSITY_FIELDS.fullName)
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(noiVu.fullName)
  await publishConfirmed(page, UNIVERSITY_FIELDS.fullName)

  await page.getByRole("tab", { name: "Lịch sử" }).click()
  const history = page.getByRole("table", { name: M.history.caption })
  const rows = history.getByRole("row")
  // Hàng 0 là tiêu đề cột. Mới nhất trước: bản vừa trả về (đang trên site), rồi bản "(bản cũ E2E)".
  await expect(rows.nth(1)).toContainText("Quản trị E2E")
  await expect(rows.nth(1)).toContainText(UNIVERSITY_FIELDS.fullName)
  await expect(rows.nth(1)).toContainText(M.history.live)
  await expect(rows.nth(1).getByRole("button", { name: /Khôi phục/ })).toHaveCount(0)

  await rows.nth(2).getByRole("button", { name: /Khôi phục/ }).click()
  const dialog = page.getByRole("dialog", { name: M.history.dialogTitle })
  await dialog.getByRole("button", { name: M.history.confirm }).click()
  await expect(page.getByText(M.toast.restored)).toBeVisible()

  // Form về bản cũ, đã lưu thành nháp; bản trên site chưa đổi.
  await expect(page.getByRole("tab", { name: "Thông tin chung" })).toHaveAttribute("aria-selected", "true")
  await expect(page.getByLabel(UNIVERSITY_FIELDS.fullName)).toHaveValue(edited)
  await expect(status(page)).toHaveText(/^Đã lưu nháp lúc \d{2}:\d{2} · khách chưa thấy$/)
  await expect(page.getByText("Có thay đổi chưa xuất bản")).toBeVisible()
  await page.reload()
  await expect(page.getByLabel(UNIVERSITY_FIELDS.fullName)).toHaveValue(edited)
  await expect(page.getByRole("button", { name: M.buttons.publish, exact: true })).toBeEnabled()

  // Trả về như cũ: khôi phục bản đang trên site = bỏ nháp.
  await page.getByRole("tab", { name: "Lịch sử" }).click()
  await rows.nth(1).getByRole("button", { name: /Khôi phục/ }).click()
  await dialog.getByRole("button", { name: M.history.confirm }).click()
  await expect(page.getByText(M.toast.restoredSynced)).toBeVisible()
  await expect(status(page)).toHaveText(M.status.synced)
  await expect(page.getByLabel(UNIVERSITY_FIELDS.fullName)).toHaveValue(noiVu.fullName)
})

test("Hai tab cùng sửa: tab lưu sau với bản cũ bị từ chối, có thông báo; Tải lại thấy bản mới", async ({ page, context }) => {
  await openAdmin(page, "Trường", saiGon.fullName)
  const other = await context.newPage()
  await other.goto(page.url())
  await expect(other.getByLabel(UNIVERSITY_FIELDS.fullName)).toHaveValue(saiGon.fullName)

  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(`${saiGon.fullName} (tab 1)`)
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(status(page)).toHaveText(/khách chưa thấy$/)

  await other.getByLabel(UNIVERSITY_FIELDS.fullName).fill(`${saiGon.fullName} (tab 2)`)
  await other.getByRole("button", { name: M.buttons.save }).click()
  const conflict = other.getByRole("dialog", { name: M.conflict.title })
  // Đúng câu của docs/admin-ui.md §5: "<tên> vừa lưu bản mới hơn lúc HH:MM. Tải lại để xem; …"
  await expect(conflict).toContainText(
    /^.*Quản trị E2E vừa lưu bản mới hơn lúc \d{2}:\d{2}\. Tải lại để xem; thay đổi của bạn sẽ mất nếu không chép ra\./,
  )
  // Ở lại để chép: giá trị đang sửa còn nguyên, không tự gộp.
  await conflict.getByRole("button", { name: M.conflict.stay }).click()
  await expect(other.getByLabel(UNIVERSITY_FIELDS.fullName)).toHaveValue(`${saiGon.fullName} (tab 2)`)

  // Xuất bản với bản cũ cũng bị từ chối.
  await other.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await other.getByRole("dialog", { name: M.publishDialog.title }).getByRole("button", { name: M.publishDialog.confirm }).click()
  await expect(conflict).toBeVisible()
  await conflict.getByRole("button", { name: M.conflict.reload }).click()
  await expect(other.getByLabel(UNIVERSITY_FIELDS.fullName)).toHaveValue(`${saiGon.fullName} (tab 1)`)

  // Trả về như cũ.
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(saiGon.fullName)
  await saveBackToSynced(page)
})
