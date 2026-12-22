import { existsSync } from "node:fs"

import type { Page } from "@playwright/test"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { UNIVERSITY_FIELDS } from "@/lib/admin/entities/university-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

import { expect, test } from "./fixtures"
import { adminStatus as status, signInAdmin } from "./helpers"
import { LOSE_SESSION } from "./lose-session"

// Hết phiên khi đang sửa (#248): form giữ nguyên nội dung, báo phiên đã hết, đăng nhập lại ở tab mới rồi lưu tiếp được.

if (existsSync(".env")) process.loadEnvFile(".env")

const fullName = (page: Page) => page.getByLabel(UNIVERSITY_FIELDS.fullName)
const signedOutDialog = (page: Page) => page.getByRole("dialog", { name: M.signedOut.title })

for (const { name, lose } of LOSE_SESSION) {
  test(`${name}: Lưu nháp, Xuất bản, Xoá đều giữ nội dung và mời đăng nhập lại → đăng nhập ở tab mới → lưu được`, async ({ page, context }) => {
    const stamp = Date.now()
    const title = `Trường E2E hết phiên ${stamp}`
    await page.goto(`${ADMIN_SECTIONS.universities}/moi`)
    await signInAdmin(page)
    await fullName(page).fill(title)
    await page.getByLabel(UNIVERSITY_FIELDS.shortName).fill("E2E")
    await page.getByLabel(UNIVERSITY_FIELDS.slug).fill(`e2e-het-phien-${stamp}`)
    await page.getByRole("button", { name: M.buttons.save }).click()
    await expect(status(page)).toHaveText(/khách chưa thấy$/)
    await expect(page).toHaveURL(/[0-9a-f-]{36}$/)
    const url = page.url()

    const edited = `${title} sửa`
    await fullName(page).fill(edited)
    await lose(context)

    const expectKept = async () => {
      await expect(signedOutDialog(page)).toBeVisible()
      await expect(page.getByText(M.errors.network)).toHaveCount(0)
      await signedOutDialog(page).getByRole("button", { name: M.signedOut.stay }).click()
      await expect(page).toHaveURL(url)
      await expect(fullName(page)).toHaveValue(edited)
      await expect(status(page)).toHaveText(M.status.unsaved)
    }

    await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
    await page.getByRole("dialog").getByRole("button", { name: M.publishDialog.confirm }).click()
    await expectKept()

    await page.getByRole("button", { name: "Xoá trường" }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Xoá trường" }).click()
    await expectKept()

    await page.getByRole("button", { name: M.buttons.save }).click()
    await expect(signedOutDialog(page)).toBeVisible()
    const [signInTab] = await Promise.all([
      context.waitForEvent("page"),
      signedOutDialog(page).getByRole("link", { name: M.signedOut.signIn }).click(),
    ])
    await signInAdmin(signInTab)
    await expect(signInTab.getByRole("heading", { name: "Tổng quan" })).toBeVisible()
    await signInTab.close()

    await expect(fullName(page)).toHaveValue(edited)
    await page.getByRole("button", { name: M.buttons.save }).click()
    await expect(status(page)).toHaveText(/khách chưa thấy$/)
    await page.reload()
    await expect(fullName(page)).toHaveValue(edited)

    await page.getByRole("button", { name: "Xoá trường" }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Xoá trường" }).click()
    await expect(page).toHaveURL(new RegExp(`${ADMIN_SECTIONS.universities}$`))
  })
}

test("Mất mạng khi lưu: vẫn báo lỗi mạng, không báo hết phiên", async ({ page, context }) => {
  await page.goto(`${ADMIN_SECTIONS.universities}/moi`)
  await signInAdmin(page)
  await fullName(page).fill("Trường E2E mất mạng")
  await context.setOffline(true)
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(page.getByText(M.errors.network)).toBeVisible()
  await expect(signedOutDialog(page)).toHaveCount(0)
  await expect(fullName(page)).toHaveValue("Trường E2E mất mạng")
  await context.setOffline(false)
})
