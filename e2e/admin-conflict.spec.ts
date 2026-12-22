import type { Browser, Page } from "@playwright/test"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { UNIVERSITY_FIELDS } from "@/lib/admin/entities/university-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

import { expect, test } from "./fixtures"
import { adminStatus as status, signInAdmin } from "./helpers"

// Bản trong DB đã khác lúc bấm Lưu / Xuất bản: do chính lần lưu trước bị mất phản hồi (#250), do người khác xoá mục
// (#251), hay do người khác thật sự lưu bản mới hơn (vẫn phải chặn).

const section = ADMIN_SECTIONS.universities
const fullName = (page: Page) => page.getByLabel(UNIVERSITY_FIELDS.fullName)
const save = (page: Page) => page.getByRole("button", { name: M.buttons.save }).click()
const conflictDialog = (page: Page) => page.getByRole("dialog", { name: M.conflict.title })
const deletedDialog = (page: Page) => page.getByRole("dialog", { name: M.deleted.title })

async function publish(page: Page) {
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await page.getByRole("dialog", { name: M.publishDialog.title }).getByRole("button", { name: M.publishDialog.confirm }).click()
}

/** Server Action kế tiếp: server xử lý xong rồi kết nối đứt trước khi trình duyệt nhận phản hồi. */
async function loseNextResponse(page: Page) {
  let lost = false
  await page.route(
    (url) => url.pathname.startsWith(section),
    async (route) => {
      if (lost || route.request().method() !== "POST") return route.fallback()
      lost = true
      const response = await route.fetch()
      expect(response.status()).toBe(200)
      await route.abort("connectionreset")
    },
  )
}

/** Trường mới đủ trường để Xuất bản, chưa lưu. */
async function newUniversity(page: Page) {
  const stamp = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`
  const name = `Trường E2E ${stamp}`
  await page.goto(`${section}/moi`)
  await signInAdmin(page)
  await fullName(page).fill(name)
  await page.getByLabel(UNIVERSITY_FIELDS.shortName).fill("E2E")
  await page.getByLabel(UNIVERSITY_FIELDS.slug).fill(`e2e-${stamp}`)
  return name
}

async function saved(page: Page) {
  await expect(status(page)).toHaveText(/khách chưa thấy$/)
  await expect(page).toHaveURL(new RegExp(`${section}/[0-9a-f-]{36}$`))
}

async function deleteItem(page: Page) {
  await page.getByRole("button", { name: "Xoá trường" }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Xoá trường" }).click()
  await expect(page).toHaveURL(new RegExp(`${section}$`))
}

/** Cửa sổ của người thứ hai, đang mở cùng mục. */
async function otherWindow(browser: Browser, url: string) {
  const context = await browser.newContext()
  const other = await context.newPage()
  await other.goto(url)
  await signInAdmin(other)
  await expect(fullName(other)).toBeVisible()
  return other
}

test("Mất phản hồi khi Lưu nháp (kể cả lần đầu) → báo lỗi mạng; gõ thêm, bấm lại → lưu được, không báo xung đột", async ({ page }) => {
  const name = await newUniversity(page)
  for (const text of [`${name} 1`, `${name} 2`]) {
    await fullName(page).fill(text)
    await loseNextResponse(page)
    await save(page)
    await expect(page.getByText(M.errors.network)).toBeVisible()
    await fullName(page).fill(`${text} thêm`)
    await save(page)
    await saved(page)
    await expect(conflictDialog(page)).toHaveCount(0)
    await page.reload()
    await expect(fullName(page)).toHaveValue(`${text} thêm`)
  }
  await deleteItem(page)
})

test("Mất phản hồi khi Xuất bản → bấm Xuất bản lại thành công, Lịch sử chỉ có một lần", async ({ page }) => {
  await newUniversity(page)
  await loseNextResponse(page)
  await publish(page)
  await expect(page.getByText(M.errors.network)).toBeVisible()
  await publish(page)
  await expect(status(page)).toHaveText(M.status.published)
  await expect(conflictDialog(page)).toHaveCount(0)
  await page.getByRole("tab", { name: "Lịch sử" }).click()
  await expect(page.getByRole("row", { name: /Quản trị E2E/ })).toHaveCount(1)
  await page.getByRole("tab").first().click()
  await deleteItem(page)
})

test("Mất phản hồi, rồi cửa sổ khác lưu bản mới hơn → vẫn báo xung đột, không ghi đè", async ({ page, browser }) => {
  const name = await newUniversity(page)
  await save(page)
  await saved(page)

  await fullName(page).fill(`${name} của A`)
  await loseNextResponse(page)
  await save(page)
  await expect(page.getByText(M.errors.network)).toBeVisible()

  const other = await otherWindow(browser, page.url())
  await expect(fullName(other)).toHaveValue(`${name} của A`)
  await fullName(other).fill(`${name} của B`)
  await save(other)
  await saved(other)

  await save(page)
  await expect(conflictDialog(page)).toBeVisible()
  await other.reload()
  await expect(fullName(other)).toHaveValue(`${name} của B`)
  await deleteItem(other)
  await other.context().close()
})

for (const published of [false, true]) {
  test(`Mục ${published ? "đã xuất bản" : "là nháp"} bị cửa sổ khác xoá khi đang sửa → báo đã bị xoá, giữ chữ để chép, về được danh sách`, async ({ page, browser }) => {
    const name = await newUniversity(page)
    if (published) {
      await publish(page)
      await expect(status(page)).toHaveText(M.status.published)
      await expect(page).toHaveURL(new RegExp(`${section}/[0-9a-f-]{36}$`))
    } else {
      await save(page)
      await saved(page)
    }
    const other = await otherWindow(browser, page.url())
    await deleteItem(other)
    await other.context().close()

    await fullName(page).fill(`${name} sửa dở`)
    await save(page)
    await expect(deletedDialog(page)).toBeVisible()
    await expect(conflictDialog(page)).toHaveCount(0)
    await deletedDialog(page).getByRole("button", { name: M.deleted.stay }).click()
    await expect(fullName(page)).toHaveValue(`${name} sửa dở`)

    await publish(page)
    await deletedDialog(page).getByRole("button", { name: M.deleted.leave }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Trường", exact: true })).toBeVisible()
    await expect(page.getByRole("link", { name: new RegExp(name) })).toHaveCount(0)
  })
}
