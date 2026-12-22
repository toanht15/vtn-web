import { existsSync } from "node:fs"

import type { BrowserContext, Page } from "@playwright/test"
import { eq } from "drizzle-orm"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { UNIVERSITY_FIELDS } from "@/lib/admin/entities/university-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import * as s from "@/lib/db/schema"

import { expect, test } from "./fixtures"
import { adminStatus as status, signInAdmin } from "./helpers"

// Hết phiên khi đang sửa (#248): form giữ nguyên nội dung, báo phiên đã hết, đăng nhập lại ở tab mới rồi lưu tiếp được.

if (existsSync(".env")) process.loadEnvFile(".env")

const SESSION_COOKIE = "better-auth.session_token"

/** Phiên của ĐÚNG cửa sổ này hết hạn trong DB (test khác dùng chung người dùng, không đụng phiên của họ). */
async function expireSession(context: BrowserContext) {
  const cookie = (await context.cookies()).find((c) => c.name === SESSION_COOKIE)!
  const token = decodeURIComponent(cookie.value).split(".")[0]
  const { db, close } = createDb(databaseUrlFromEnv())
  try {
    const rows = await db.update(s.sessions).set({ expiresAt: new Date(Date.now() - 60_000) }).where(eq(s.sessions.token, token)).returning({ id: s.sessions.id })
    expect(rows).toHaveLength(1)
  } finally {
    await close()
  }
}

const LOSE_SESSION = [
  { name: "còn cookie, phiên hết hạn", lose: expireSession },
  { name: "không còn cookie", lose: (context: BrowserContext) => context.clearCookies({ name: SESSION_COOKIE }) },
]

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
