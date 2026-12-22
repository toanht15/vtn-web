import { randomUUID } from "node:crypto"

import type { Locator, Page } from "@playwright/test"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { BLOG_POST_FIELDS } from "@/lib/admin/entities/blog-post-schema"
import { CATEGORY_FIELDS } from "@/lib/admin/entities/category-schema"
import { COURSE_FIELDS } from "@/lib/admin/entities/course-schema"
import { JOURNAL_FIELDS } from "@/lib/admin/entities/journal-schema"
import { REVIEW_FIELDS } from "@/lib/admin/entities/review-schema"
import { UNIVERSITY_FIELDS } from "@/lib/admin/entities/university-schema"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

import { expect, test } from "./fixtures"
import { adminStatus as status, signInAdmin } from "./helpers"

// Mục mới (#246): lần Lưu nháp / Xuất bản đầu đổi URL thành `<khu>/<id>` mà không dựng lại form — gõ tiếp ngay sau
// khi bấm thì phần vừa gõ còn nguyên, con trỏ vẫn ở trong ô.

const editUrl = (section: string) => new RegExp(`${section}/[0-9a-f-]{36}$`)

/** Gõ từng phím như người dùng, đủ lâu (~1 giây) để lần lưu đầu xong giữa chừng. */
const MORE = " gõ tiếp ngay khi đang lưu"
const typeOn = (page: Page) => page.keyboard.type(MORE, { delay: 40 })

/** Vào ô, con trỏ sau chữ cuối. Không nhấn End: trên macOS phím này cuộn trang, không đưa con trỏ về cuối ô. */
const cursorAtEnd = (input: Locator) =>
  input.evaluate((element: HTMLInputElement) => {
    element.focus()
    element.setSelectionRange(element.value.length, element.value.length)
  })

async function deleteItem(page: Page, button: string, section: string) {
  await page.getByRole("button", { name: button }).click()
  await page.getByRole("dialog").getByRole("button", { name: button }).click()
  await expect(page).toHaveURL(new RegExp(`${section}$`))
}

const ENTITIES = [
  { section: ADMIN_SECTIONS.blogPosts, field: BLOG_POST_FIELDS.title, button: "Xoá bài viết" },
  { section: ADMIN_SECTIONS.courses, field: COURSE_FIELDS.title, button: "Xoá khoá học" },
  { section: ADMIN_SECTIONS.categories, field: CATEGORY_FIELDS.label, button: "Xoá danh mục" },
  { section: ADMIN_SECTIONS.universities, field: UNIVERSITY_FIELDS.fullName, button: "Xoá trường" },
  { section: ADMIN_SECTIONS.journal, field: JOURNAL_FIELDS.title, button: "Xoá nhật ký" },
  { section: ADMIN_SECTIONS.reviews, field: REVIEW_FIELDS.name, button: "Xoá cảm nhận" },
]

for (const { section, field, button } of ENTITIES) {
  test(`${section}: Lưu nháp lần đầu rồi gõ tiếp ngay → giữ phần vừa gõ, báo chưa lưu`, async ({ page }) => {
    const name = `E2E mới ${Date.now()}`
    await page.goto(`${section}/moi`)
    await signInAdmin(page)
    const input = page.getByRole("textbox", { name: field, exact: true })
    await input.fill(name)
    await page.getByRole("button", { name: M.buttons.save }).click()
    await cursorAtEnd(input)
    await typeOn(page)

    await expect(page).toHaveURL(editUrl(section))
    await expect(page.getByText(M.toast.saved)).toBeVisible()
    await expect(input).toHaveValue(name + MORE)
    await expect(input).toBeFocused()
    await expect(status(page)).toHaveText(M.status.unsaved)

    // Lưu tiếp vào đúng mục đó; tải lại vẫn mở đúng mục với đủ nội dung.
    const url = page.url()
    await page.getByRole("button", { name: M.buttons.save }).click()
    await expect(status(page)).toHaveText(/khách chưa thấy$/)
    await page.reload()
    await expect(page).toHaveURL(url)
    await expect(input).toHaveValue(name + MORE)

    await deleteItem(page, button, section)
  })
}

test("Xuất bản lần đầu rồi gõ tiếp ngay → giữ phần vừa gõ; Lịch sử có lần vừa Xuất bản", async ({ page }) => {
  const stamp = Date.now()
  const name = `Trường E2E mới ${stamp}`
  await page.goto(`${ADMIN_SECTIONS.universities}/moi`)
  await signInAdmin(page)
  const fullName = page.getByLabel(UNIVERSITY_FIELDS.fullName)
  await fullName.fill(name)
  await page.getByLabel(UNIVERSITY_FIELDS.shortName).fill("E2E mới")
  await page.getByLabel(UNIVERSITY_FIELDS.slug).fill(`e2e-moi-${stamp}`)
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await page.getByRole("dialog").getByRole("button", { name: M.publishDialog.confirm }).click()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await cursorAtEnd(fullName)
  await typeOn(page)

  await expect(page).toHaveURL(editUrl(ADMIN_SECTIONS.universities))
  await expect(fullName).toHaveValue(name + MORE)
  await expect(status(page)).toHaveText(M.status.unsaved)
  await page.getByRole("tab", { name: "Lịch sử" }).click()
  await expect(page.getByRole("row", { name: /Quản trị E2E/ })).toHaveCount(1)

  await page.getByRole("tab").first().click()
  await deleteItem(page, "Xoá trường", ADMIN_SECTIONS.universities)
})

test("Thêm hai mục liền nhau từ danh sách: mục sau là form trống, id khác", async ({ page }) => {
  const section = ADMIN_SECTIONS.universities
  await page.goto(section)
  await signInAdmin(page)
  const input = page.getByLabel(UNIVERSITY_FIELDS.fullName)
  const urls: string[] = []
  for (const n of [1, 2]) {
    await page.getByRole("link", { name: "Thêm trường" }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Trường mới" })).toBeVisible()
    await expect(input).toHaveValue("")
    await input.fill(`Trường E2E liền ${n}`)
    await page.getByRole("button", { name: M.buttons.save }).click()
    await expect(page).toHaveURL(editUrl(section))
    urls.push(page.url())
    await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Trường" }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Trường", exact: true })).toBeVisible()
  }
  expect(new Set(urls).size).toBe(2)
  for (const url of urls) {
    await page.goto(url)
    await deleteItem(page, "Xoá trường", section)
  }
})

test("Mục mới: Lưu nháp rồi rời → tới đúng trang đã bấm, nháp có trong danh sách", async ({ page }) => {
  const section = ADMIN_SECTIONS.universities
  const name = `Trường E2E rời ${randomUUID()}`
  await page.goto(`${section}/moi`)
  await signInAdmin(page)
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(name)
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Trường" }).click()
  await page.getByRole("dialog", { name: M.leaveDialog.title }).getByRole("button", { name: M.leaveDialog.saveAndLeave }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Trường", exact: true })).toBeVisible()
  await expect(page).toHaveURL(new RegExp(`${section}$`))
  await page.getByRole("link", { name, exact: true }).click()
  await expect(page).toHaveURL(editUrl(section))
  await deleteItem(page, "Xoá trường", section)
})

test("Id lạ không có trong DB → 404, không thành form trống", async ({ page }) => {
  await page.goto(ADMIN_SECTIONS.universities)
  await signInAdmin(page)
  await expect(page.getByRole("heading", { level: 1, name: "Trường", exact: true })).toBeVisible()
  const response = await page.goto(`${ADMIN_SECTIONS.universities}/00000000-0000-4000-8000-000000000000`)
  expect(response?.status()).toBe(404)
})
