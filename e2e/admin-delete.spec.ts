import { existsSync } from "node:fs"

import type { Page } from "@playwright/test"
import { eq } from "drizzle-orm"
import sharp from "sharp"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { BLOG_POST_FIELDS } from "@/lib/admin/entities/blog-post-schema"
import { CATEGORY_FIELDS } from "@/lib/admin/entities/category-schema"
import { COURSE_FIELDS } from "@/lib/admin/entities/course-schema"
import { JOURNAL_FIELDS } from "@/lib/admin/entities/journal-schema"
import { REVIEW_FIELDS } from "@/lib/admin/entities/review-schema"
import { UNIVERSITY_FIELDS } from "@/lib/admin/entities/university-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import * as s from "@/lib/db/schema"
import { courses, universities } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { openAdmin, signInAdmin } from "./helpers"

// Xoá một mục đi thẳng về danh sách, không nháy trang 404 của mục vừa xoá (và không lỗi JS — e2e/fixtures.ts).

if (existsSync(".env")) process.loadEnvFile(".env")

/**
 * Bấm Xoá, xác nhận, trả về đích mà phản hồi của Server Action chuyển tới (null = action chỉ trả kết quả).
 *
 * Kiểm phản hồi thay vì canh trang 404 hiện lên: 404 chỉ nháy khi client vẽ chậm (vài phần trăm số lần). Phản hồi
 * không chuyển trang mà lại làm mới cache thì Next vẽ lại trang của mục vừa mất, và lỗi chờ dịp hiện ra.
 */
async function confirmDelete(page: Page, button: string): Promise<string | null> {
  await page.getByRole("button", { name: button }).click()
  const response = page.waitForResponse((r) => r.request().method() === "POST" && "next-action" in r.request().headers())
  await page.getByRole("dialog").getByRole("button", { name: button }).click()
  return (await response).headers()["x-action-redirect"]?.split(";")[0] ?? null
}

const ENTITIES = [
  { section: ADMIN_SECTIONS.universities, field: UNIVERSITY_FIELDS.fullName, button: "Xoá trường", toast: "Đã xoá trường.", heading: "Trường" },
  { section: ADMIN_SECTIONS.categories, field: CATEGORY_FIELDS.label, button: "Xoá danh mục", toast: "Đã xoá danh mục.", heading: "Danh mục" },
  { section: ADMIN_SECTIONS.courses, field: COURSE_FIELDS.title, button: "Xoá khoá học", toast: "Đã xoá khoá học.", heading: "Khoá học" },
  { section: ADMIN_SECTIONS.blogPosts, field: BLOG_POST_FIELDS.title, button: "Xoá bài viết", toast: "Đã xoá bài viết.", heading: "Bài viết" },
  { section: ADMIN_SECTIONS.journal, field: JOURNAL_FIELDS.title, button: "Xoá nhật ký", toast: "Đã xoá nhật ký.", heading: "Nhật ký lớp học" },
  { section: ADMIN_SECTIONS.reviews, field: REVIEW_FIELDS.name, button: "Xoá cảm nhận", toast: "Đã xoá cảm nhận.", heading: "Cảm nhận học viên" },
]

for (const { section, field, button, toast, heading } of ENTITIES) {
  test(`${button}: về thẳng danh sách, không nháy 404, không hỏi rời trang`, async ({ page }) => {
    const name = `E2E xoá ${Date.now()}`
    await page.goto(`${section}/moi`)
    await signInAdmin(page)
    const input = page.getByRole("textbox", { name: field, exact: true })
    await input.fill(name)
    await page.getByRole("button", { name: M.buttons.save }).click()
    await expect(page).toHaveURL(new RegExp(`${section}/[0-9a-f-]{36}$`))
    // Còn thay đổi chưa lưu lúc xoá: hộp rời trang (trong app lẫn của trình duyệt) không được bật lên.
    await input.fill(`${name} sửa dở`)
    let browserDialogs = 0
    page.on("dialog", (dialog) => {
      browserDialogs++
      void dialog.accept()
    })

    expect(await confirmDelete(page, button)).toBe(section)
    await expect(page.getByText(toast)).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`${section}$`))
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible()
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await expect(page.getByRole("link", { name })).toHaveCount(0)
    expect(browserDialogs).toBe(0)
  })
}

test("Xoá bị chặn: mục đang được dùng → báo tại chỗ; người khác vừa lưu → hộp xung đột", async ({ page }) => {
  const used = universities.find((u) => courses.some((course) => course.universityId === u.id))!
  await openAdmin(page, "Trường", used.fullName)
  const usedUrl = page.url()
  expect(await confirmDelete(page, "Xoá trường")).toBeNull()
  await expect(page.getByRole("alert").filter({ hasText: /Không xoá được: còn \d+ khoá của trường này/ })).toBeVisible()
  await expect(page).toHaveURL(usedUrl)

  await page.goto(`${ADMIN_SECTIONS.universities}/moi`)
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(`Trường E2E xung đột ${Date.now()}`)
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(page).toHaveURL(/\/admin\/truong\/[0-9a-f-]{36}$/)
  const id = page.url().split("/").pop()!
  const { db, close } = createDb(databaseUrlFromEnv())
  try {
    await db.update(s.drafts).set({ version: 99 }).where(eq(s.drafts.entityId, id))
    await confirmDelete(page, "Xoá trường")
    await expect(page.getByRole("dialog", { name: M.conflict.title })).toBeVisible()
    await expect(page.getByText("Đã xoá trường.")).toHaveCount(0)
  } finally {
    await db.delete(s.drafts).where(eq(s.drafts.entityId, id))
    await close()
  }
})

test("Xoá ảnh ở Thư viện ảnh: về thẳng danh sách, không nháy 404", async ({ page }) => {
  const filename = `e2e-xoa-${Date.now()}.png`
  const png = await sharp({ create: { width: 64, height: 64, channels: 3, background: { r: 82, g: 70, b: 242 } } }).png().toBuffer()
  await page.goto(ADMIN_SECTIONS.media)
  await signInAdmin(page)
  await page.getByLabel("Chọn ảnh để tải lên").setInputFiles({ name: filename, mimeType: "image/png", buffer: png })
  await expect(page.getByText("Đã tải lên 1 ảnh.")).toBeVisible()
  await page.getByRole("list", { name: "Ảnh trong thư viện" }).getByRole("link", { name: new RegExp(filename) }).click()
  await expect(page.getByRole("heading", { level: 1, name: filename })).toBeVisible()

  expect(await confirmDelete(page, "Xoá ảnh")).toBe(ADMIN_SECTIONS.media)
  await expect(page.getByText("Đã xoá ảnh.")).toBeVisible()
  await expect(page.getByRole("heading", { level: 1, name: "Thư viện ảnh" })).toBeVisible()
})
