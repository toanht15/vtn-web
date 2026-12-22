import { existsSync } from "node:fs"

import type { Page } from "@playwright/test"
import sharp from "sharp"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { UPLOAD_LEAVE_TEXT } from "@/lib/admin/media-messages"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

import { expect, test } from "./fixtures"
import { adminNav, signInAdmin } from "./helpers"
import { LOSE_SESSION } from "./lose-session"

// Thư viện ảnh bị ngắt giữa chừng: mất mạng hoặc hết phiên khi Lưu alt (#249), rời trang khi còn ảnh đang tải (#252).

if (existsSync(".env")) process.loadEnvFile(".env")

const altField = (page: Page) => page.getByLabel("Alt mặc định")
const saveAlt = (page: Page) => page.getByRole("button", { name: "Lưu alt" })
const fileInput = (page: Page) => page.getByLabel("Chọn ảnh để tải lên")
const leaveDialog = (page: Page) => page.getByRole("dialog", { name: UPLOAD_LEAVE_TEXT.title })

async function images(label: string, count: number) {
  const buffer = await sharp({ create: { width: 64, height: 64, channels: 3, background: { r: 82, g: 70, b: 242 } } }).png().toBuffer()
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return Array.from({ length: count }, (_, i) => ({ name: `e2e-${label}-${stamp}-${i + 1}.png`, mimeType: "image/png", buffer }))
}

async function openLibrary(page: Page) {
  await page.goto(ADMIN_SECTIONS.media)
  await signInAdmin(page)
  await expect(page.getByRole("heading", { level: 1, name: "Thư viện ảnh" })).toBeVisible()
}

/** Tải một ảnh lên rồi mở trang chi tiết của nó. */
async function openNewImage(page: Page, label: string) {
  const [file] = await images(label, 1)
  await openLibrary(page)
  await fileInput(page).setInputFiles(file)
  await expect(page.getByText("Đã tải lên 1 ảnh.")).toBeVisible()
  await page.goto(`${ADMIN_SECTIONS.media}?q=${file.name}`)
  await page.getByRole("link", { name: new RegExp(file.name) }).click()
  await expect(page.getByRole("heading", { level: 1, name: file.name })).toBeVisible()
}

test("Mất mạng khi Lưu alt: báo lỗi, giữ chữ đã gõ, có mạng lại thì bấm lại được", async ({ page, context }) => {
  await openNewImage(page, "alt-mat-mang")
  await altField(page).fill("Alt E2E mất mạng")
  await context.setOffline(true)
  await saveAlt(page).click()
  await expect(page.getByText(M.errors.network)).toBeVisible()
  await expect(altField(page)).toHaveValue("Alt E2E mất mạng")

  await context.setOffline(false)
  await saveAlt(page).click()
  await expect(page.getByText("Đã lưu alt mặc định.")).toBeVisible()
  await expect(page.getByText(M.errors.network)).toHaveCount(0)
  await page.reload()
  await expect(altField(page)).toHaveValue("Alt E2E mất mạng")
})

for (const { name, lose } of LOSE_SESSION) {
  test(`Lưu alt khi hết phiên (${name}): giữ chữ đã gõ, đăng nhập ở tab mới rồi lưu được`, async ({ page, context }) => {
    await openNewImage(page, "alt-het-phien")
    const url = page.url()
    await altField(page).fill("Alt E2E hết phiên")
    await lose(context)
    await saveAlt(page).click()
    const dialog = page.getByRole("dialog", { name: M.signedOut.title })
    await expect(dialog).toBeVisible()
    await expect(page.getByText(M.errors.network)).toHaveCount(0)

    const [signInTab] = await Promise.all([context.waitForEvent("page"), dialog.getByRole("link", { name: M.signedOut.signIn }).click()])
    await signInAdmin(signInTab)
    await expect(signInTab.getByRole("heading", { name: "Tổng quan" })).toBeVisible()
    await signInTab.close()

    await expect(page).toHaveURL(url)
    await expect(altField(page)).toHaveValue("Alt E2E hết phiên")
    await saveAlt(page).click()
    await expect(page.getByText("Đã lưu alt mặc định.")).toBeVisible()
  })
}

/** Giữ các lần tải ảnh lên lại cho tới khi gọi `release`, để "đang tải" kéo dài đúng tới lúc test cần. */
async function holdUploads(page: Page) {
  let release = () => {}
  const released = new Promise<void>((resolve) => (release = resolve))
  await page.route(
    (url) => url.pathname === ADMIN_SECTIONS.media,
    async (route) => {
      if (route.request().method() === "POST") await released
      await route.fallback()
    },
  )
  return release
}

test("Bấm sang màn khác khi còn ảnh đang tải: hỏi trước; Ở lại thì tải nốt, Rời trang thì đi", async ({ page }) => {
  await openLibrary(page)
  const release = await holdUploads(page)
  await fileInput(page).setInputFiles(await images("roi-trang", 3))
  await expect(page.getByRole("button", { name: "Đang tải 1/3…" })).toBeVisible()

  // Link chỉ đổi query của chính màn này không ngắt việc tải: không hỏi.
  await adminNav(page).getByRole("link", { name: "Thư viện ảnh" }).click()
  await expect(leaveDialog(page)).toHaveCount(0)

  await adminNav(page).getByRole("link", { name: "Khoá học" }).click()
  await expect(leaveDialog(page)).toBeVisible()
  await leaveDialog(page).getByRole("button", { name: UPLOAD_LEAVE_TEXT.stay }).click()
  await expect(leaveDialog(page)).toHaveCount(0)
  await expect(page).toHaveURL(new RegExp(`${ADMIN_SECTIONS.media}$`))

  // Tải xong khi hộp đang mở: hộp tự đóng, ở lại màn này và thấy kết quả.
  await adminNav(page).getByRole("link", { name: "Khoá học" }).click()
  await expect(leaveDialog(page)).toBeVisible()
  release()
  await expect(page.getByText("Đã tải lên 3 ảnh.")).toBeVisible()
  await expect(leaveDialog(page)).toHaveCount(0)
  await expect(page).toHaveURL(new RegExp(`${ADMIN_SECTIONS.media}$`))

  // Không còn ảnh đang tải: đi thẳng.
  await adminNav(page).getByRole("link", { name: "Khoá học" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Khoá học" })).toBeVisible()
})

test("Chọn Rời trang khi còn ảnh đang tải: sang màn khác", async ({ page }) => {
  await openLibrary(page)
  const release = await holdUploads(page)
  await fileInput(page).setInputFiles(await images("bo-tai", 2))
  await expect(page.getByRole("button", { name: "Đang tải 1/2…" })).toBeVisible()
  await adminNav(page).getByRole("link", { name: "Khoá học" }).click()
  await leaveDialog(page).getByRole("button", { name: UPLOAD_LEAVE_TEXT.leave }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Khoá học" })).toBeVisible()
  // Các ảnh còn lại vẫn tải tiếp ở nền (docs/admin.md → Luồng upload).
  release()
  await expect(page.getByText("Đã tải lên 2 ảnh.")).toBeVisible()
})

test("Tải lại trang khi còn ảnh đang tải: trình duyệt hỏi trước; tải xong thì không hỏi nữa", async ({ page }) => {
  await openLibrary(page)
  const asked: string[] = []
  page.on("dialog", (dialog) => {
    asked.push(dialog.type())
    void dialog.dismiss()
  })
  const release = await holdUploads(page)
  await fileInput(page).setInputFiles(await images("tai-lai", 2))
  await expect(page.getByRole("button", { name: "Đang tải 1/2…" })).toBeVisible()
  // Đi qua location.reload() của trang: `page.reload()` chờ trang mới, mà ở đây câu hỏi bị từ chối nên không có trang mới.
  await page.evaluate(() => window.location.reload())
  await expect.poll(() => asked).toEqual(["beforeunload"])
  await expect(page.getByRole("button", { name: "Đang tải 1/2…" })).toBeVisible()

  release()
  await expect(page.getByText("Đã tải lên 2 ảnh.")).toBeVisible()
  await page.reload()
  expect(asked).toEqual(["beforeunload"])
})
