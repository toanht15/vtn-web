import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"

import type { Page } from "@playwright/test"
import { eq } from "drizzle-orm"

import { COMPANY_INFO_FIELDS } from "@/lib/admin/entities/site-settings-schema"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import * as s from "@/lib/db/schema"
import { PRIVACY_POLICY_SLUG, SETTINGS_SECTIONS } from "@/lib/db/settings-entities"
import { companyInfo, faqs, privacyPolicy } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { adminNav, publishConfirmed, signInAdmin, signInAs, siteFooter } from "./helpers"

// Cài đặt site + Pháp lý (#169): sửa hotline, pháp nhân / MST (#198) → Xuất bản → footer mọi trang đổi; sửa FAQ (câu trả lời, thêm, đổi thứ
// tự) → trang Liên hệ; Biên tập viên thấy Cài đặt site nhưng không vào được trang Pháp lý. Mỗi test trả dữ liệu về
// như cũ. Biên tập viên E2E (`e2e-bien-tap-cai-dat@vtn.test`) tạo bằng `pnpm admin:create` rồi hạ vai trò, xoá ở cuối.
test.describe.configure({ mode: "serial" })

const EDITOR = { email: "e2e-bien-tap-cai-dat@vtn.test", name: "Biên tập Cài đặt E2E", password: "e2e-mat-khau-bien-tap" }

function withDb<T>(fn: (db: ReturnType<typeof createDb>["db"]) => Promise<T>): Promise<T> {
  // Như e2e/global-setup.ts: DATABASE_URL trong môi trường (CI) hoặc .env ở máy dev.
  if (existsSync(".env")) process.loadEnvFile(".env")
  const { db, close } = createDb(databaseUrlFromEnv())
  return fn(db).finally(close)
}

test.afterAll(async () => {
  await withDb((db) => db.delete(s.users).where(eq(s.users.email, EDITOR.email)))
})

/** Đăng nhập (nếu chưa) bằng Quản trị viên E2E, mở một mục của Cài đặt site. */
async function openSettings(page: Page, row: string) {
  await page.goto("/admin")
  if (new URL(page.url()).pathname.startsWith("/admin/dang-nhap")) await signInAdmin(page)
  await adminNav(page).getByRole("link", { name: "Cài đặt site" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Cài đặt site" })).toBeVisible()
  await page.getByRole("link", { name: row, exact: true }).click()
  await expect(page.getByRole("heading", { level: 1, name: row })).toBeVisible()
}

/** Ngay sau Xuất bản, request đầu của site đôi khi còn bản cũ (docs/admin.md → Chưa làm): thử lại tới 5 giây. */
async function reloadUntil(site: Page, path: string, check: () => Promise<void>) {
  await expect(async () => {
    await site.goto(path)
    await check()
  }).toPass({ timeout: 5_000 })
}

async function publishHotline(page: Page, hotline: string) {
  await page.getByRole("textbox", { name: COMPANY_INFO_FIELDS.hotline }).fill(hotline)
  await publishConfirmed(page, COMPANY_INFO_FIELDS.hotline)
}

test("sửa hotline → Xuất bản → footer mọi trang đổi", async ({ page, context }) => {
  const hotline = "0909.169.169"
  await openSettings(page, "Thông tin công ty")
  await publishHotline(page, hotline)

  const site = await context.newPage()
  for (const path of ["/", "/khoa-hoc", "/blog", "/lien-he"]) {
    await reloadUntil(site, path, async () => {
      const link = siteFooter(site).getByRole("link", { name: `Phòng Đào tạo: ${hotline}` })
      await expect(link).toHaveAttribute("href", "tel:0909169169")
    })
  }
  await expect(site.getByRole("main").getByRole("link", { name: hotline })).toHaveAttribute("href", "tel:0909169169")

  // Trả về như cũ.
  await publishHotline(page, companyInfo.hotline)
  await reloadUntil(site, "/", async () => {
    await expect(siteFooter(site).getByRole("link", { name: `Phòng Đào tạo: ${companyInfo.hotline}` })).toBeVisible()
  })
})

async function publishLegalEntity(page: Page, values: { legalName: string; taxCode: string }) {
  await page.getByRole("tab", { name: "Pháp nhân" }).click()
  await page.getByRole("textbox", { name: COMPANY_INFO_FIELDS.legalName }).fill(values.legalName)
  await page.getByRole("textbox", { name: COMPANY_INFO_FIELDS.taxCode }).fill(values.taxCode)
  await publishConfirmed(page, COMPANY_INFO_FIELDS.taxCode)
}

test("sửa tên pháp nhân, mã số thuế → Xuất bản → footer mọi trang đổi (#198)", async ({ page, context }) => {
  const changed = { legalName: "Công ty TNHH Giáo dục Việt Tinh Nguyên E2E", taxCode: "0318813550-001" }
  await openSettings(page, "Thông tin công ty")
  await publishLegalEntity(page, changed)

  const site = await context.newPage()
  for (const path of ["/", "/khoa-hoc", "/blog", "/lien-he"]) {
    await reloadUntil(site, path, async () => {
      await expect(siteFooter(site)).toContainText(changed.legalName)
      await expect(siteFooter(site)).toContainText(`Mã số thuế: ${changed.taxCode}`)
    })
  }

  // Trả về như cũ.
  await publishLegalEntity(page, companyInfo)
  await reloadUntil(site, "/", async () => {
    await expect(siteFooter(site)).toContainText(`Mã số thuế: ${companyInfo.taxCode}`)
  })
})

test("Huy hiệu đối tác ẩn khỏi Cài đặt site: không có dòng, mở thẳng trang sửa → 404 (#198)", async ({ page }) => {
  await openSettings(page, "Thông tin công ty")
  await adminNav(page).getByRole("link", { name: "Cài đặt site" }).click()
  await expect(page.getByRole("link", { name: "Mạng xã hội", exact: true })).toBeVisible()
  await expect(page.getByRole("link", { name: SETTINGS_SECTIONS.partners.label })).toHaveCount(0)

  const response = await page.goto(`/admin/cai-dat/${SETTINGS_SECTIONS.partners.id}`)
  expect(response?.status()).toBe(404)
})

test("sửa FAQ: câu trả lời, thêm câu hỏi, đổi thứ tự → trang Liên hệ", async ({ page, context }) => {
  const newQuestion = `Câu hỏi E2E ${Date.now()}?`
  const newAnswer = "Câu trả lời của câu hỏi E2E."
  const editedAnswer = `${faqs[0].answer} (đã sửa)`
  await openSettings(page, "Câu hỏi thường gặp (FAQ)")

  const item = (n: number) => page.getByRole("region", { name: `Câu hỏi ${n}` })
  await item(1).getByRole("textbox", { name: "Câu trả lời *" }).fill(editedAnswer)
  await page.getByRole("button", { name: "Thêm câu hỏi" }).click()
  const added = item(faqs.length + 1)
  await added.getByRole("textbox", { name: "Câu hỏi *" }).fill(newQuestion)
  await added.getByRole("textbox", { name: "Câu trả lời *" }).fill(newAnswer)
  // Đưa câu mới lên đầu.
  for (let n = faqs.length + 1; n > 1; n--) await item(n).getByRole("button", { name: `Đưa câu hỏi ${n} lên trước` }).click()
  await expect(item(1).getByRole("textbox", { name: "Câu hỏi *" })).toHaveValue(newQuestion)
  await publishConfirmed(page, "Câu hỏi thường gặp")

  const site = await context.newPage()
  await reloadUntil(site, "/lien-he", async () => {
    await expect(site.getByRole("button", { name: newQuestion })).toBeVisible()
  })
  const all = [newQuestion, ...faqs.map((f) => f.question)]
  const questions = site.getByRole("main").getByRole("button").filter({ hasText: new RegExp(`^(${all.map(escape).join("|")})$`) })
  await expect(questions).toHaveText(all)
  await site.getByRole("button", { name: faqs[0].question }).click()
  await expect(site.getByText(editedAnswer)).toBeVisible()

  // Trả về như cũ: bỏ câu mới, trả câu trả lời cũ.
  await item(1).getByRole("button", { name: "Bỏ câu hỏi 1" }).click()
  await item(1).getByRole("textbox", { name: "Câu trả lời *" }).fill(faqs[0].answer)
  await publishConfirmed(page, "Câu hỏi thường gặp")
  await reloadUntil(site, "/lien-he", async () => {
    await expect(site.getByRole("button", { name: newQuestion })).toHaveCount(0)
  })
})

test("Quản trị viên mở được trang Pháp lý: trình soạn Markdown, ngày cập nhật là phiên bản Chính sách", async ({ page }) => {
  await openSettings(page, privacyPolicy.title)
  await expect(page.getByRole("note")).toContainText("phiên bản Chính sách bảo mật")
  await expect(page.getByRole("textbox", { name: "Nội dung", exact: true })).toContainText("Chính sách này áp dụng")
  await expect(page.getByRole("link", { name: "Xem trước" }).or(page.getByRole("button", { name: "Xem trước" }))).toBeEnabled()
})

test("Biên tập viên thấy Cài đặt site nhưng không vào được Pháp lý", async ({ page }) => {
  execFileSync("pnpm", ["-s", "admin:create", "--email", EDITOR.email, "--name", EDITOR.name], {
    env: { ...process.env, ADMIN_PASSWORD: EDITOR.password, APP_ENV: "development" },
    stdio: "inherit",
  })
  const legalId = await withDb(async (db) => {
    await db.update(s.users).set({ role: "editor" }).where(eq(s.users.email, EDITOR.email))
    const [row] = await db.select({ id: s.legalDocuments.id }).from(s.legalDocuments).where(eq(s.legalDocuments.slug, PRIVACY_POLICY_SLUG))
    return row.id
  })

  await page.goto("/admin")
  await signInAs(page, EDITOR.email, EDITOR.password)
  await adminNav(page).getByRole("link", { name: "Cài đặt site" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Cài đặt site" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Thông tin công ty", exact: true })).toBeVisible()
  await expect(page.getByRole("link", { name: "Câu hỏi thường gặp (FAQ)", exact: true })).toBeVisible()
  await expect(page.getByRole("link", { name: privacyPolicy.title, exact: true })).toHaveCount(0)

  await page.goto(`/admin/cai-dat/${legalId}`)
  await expect(page).toHaveURL(/\/admin\?khong-du-quyen=1$/)
  await expect(page.getByRole("alert").filter({ hasText: "không có quyền" })).toBeVisible()
})

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
