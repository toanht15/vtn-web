import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { UNIVERSITY_FIELDS } from "@/lib/admin/entities/university-schema"

import { expect, test } from "./fixtures"
import { adminNav as nav, publishConfirmed, signInAdmin } from "./helpers"

// Tổng quan + Nhật ký hoạt động (#172): Lưu nháp một Trường mới → Tổng quan có nó trong "Nháp đang dở" → mở từ
// đó, Xuất bản → Tổng quan hết nháp đó → Nhật ký hoạt động có dòng "Xuất bản lần đầu", lọc được theo người và loại
// nội dung. Trường mới (tên riêng mỗi lần chạy) được xoá ở cuối bằng chính Vùng nguy hiểm — cũng ghi nhật ký.
// Biên tập viên không vào được Nhật ký: e2e/admin-users.spec.ts (dùng Biên tập viên được mời ở đó).

test.describe.configure({ mode: "serial" })

const stamp = Date.now().toString(36)
const name = `Trường Tổng quan E2E ${stamp}`
const slug = `e2e-tong-quan-${stamp}`

const block = (page: import("@playwright/test").Page, title: string) => page.getByRole("region", { name: title })

test("Tổng quan có ba khối, mỗi khối link sang màn tương ứng", async ({ page }) => {
  await page.goto("/admin")
  await signInAdmin(page)
  await expect(page.getByRole("heading", { level: 1, name: "Tổng quan" })).toBeVisible()

  await expect(block(page, "Lead mới").getByRole("link", { name: "Xem mọi Lead mới" })).toHaveAttribute("href", "/admin/lead?trang-thai=moi")
  await expect(block(page, "Nháp đang dở")).toBeVisible()
  await expect(block(page, "Đợt sắp hết hạn đăng ký").getByRole("link", { name: "Xem mọi khoá học" })).toHaveAttribute("href", "/admin/khoa-hoc")

  await block(page, "Lead mới").getByRole("link", { name: "Xem mọi Lead mới" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Lead" })).toBeVisible()
  await expect(page.getByRole("navigation", { name: "Lọc theo trạng thái" }).getByRole("link", { name: /^Mới/ })).toHaveAttribute("aria-current", "page")
})

test("Lưu nháp → Tổng quan có nháp đang dở → Xuất bản → Tổng quan hết nháp đó → Nhật ký hoạt động có dòng Xuất bản", async ({ page }) => {
  await page.goto("/admin/truong/moi")
  await signInAdmin(page)
  await expect(page.getByRole("heading", { level: 1, name: "Trường mới" })).toBeVisible()
  await page.getByLabel(UNIVERSITY_FIELDS.fullName).fill(name)
  await page.getByLabel(UNIVERSITY_FIELDS.shortName).fill("Tổng quan E2E")
  await page.getByLabel(UNIVERSITY_FIELDS.slug).fill(slug)
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(page).toHaveURL(/\/admin\/truong\/[0-9a-f-]{36}$/)
  const editUrl = new URL(page.url()).pathname

  // Tổng quan: nháp vừa lưu nằm trong "Nháp đang dở", badge Nháp, link về đúng trang sửa.
  await nav(page).getByRole("link", { name: "Tổng quan" }).click()
  const drafts = block(page, "Nháp đang dở")
  const draftLink = drafts.getByRole("link", { name: new RegExp(name) })
  await expect(draftLink).toHaveAttribute("href", editUrl)
  await expect(draftLink).toContainText("Nháp")
  await expect(draftLink).toContainText(`Trường · Quản trị E2E`)

  await draftLink.click()
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible()
  await publishConfirmed(page, UNIVERSITY_FIELDS.fullName)

  // Mở Tổng quan sau khi xuất bản: nháp đó không còn dở.
  await nav(page).getByRole("link", { name: "Tổng quan" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Tổng quan" })).toBeVisible()
  await expect(block(page, "Nháp đang dở").getByRole("link", { name: new RegExp(name) })).toHaveCount(0)

  // Nhật ký hoạt động: dòng mới nhất của Trường là lần Xuất bản này.
  await nav(page).getByRole("link", { name: "Nhật ký hoạt động" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Nhật ký hoạt động" })).toBeVisible()
  await expect(async () => {
    await page.getByLabel("Loại nội dung").selectOption({ label: "Trường" })
    await expect(page).toHaveURL(/loai=university/, { timeout: 1000 })
  }).toPass()
  // Lọc là một là một lần tải trang thật (form GET): chọn trước khi trang hydrate thì chưa tự gửi → chọn lại.
  await expect(async () => {
    await page.getByLabel("Người làm").selectOption({ label: "Quản trị E2E" })
    await expect(page).toHaveURL(/nguoi=[0-9a-f-]{36}/, { timeout: 1000 })
  }).toPass()
  await expect(page).toHaveURL(/loai=university/)
  const row = page.getByRole("row").filter({ hasText: name })
  await expect(row.first()).toContainText("Xuất bản lần đầu")
  await expect(row.first()).toContainText("Quản trị E2E")
  await expect(row.first().getByRole("link", { name })).toHaveAttribute("href", editUrl)

  // Dọn: xoá Trường vừa tạo (không khoá nào dùng) — dòng "Xoá" vào nhật ký, không còn link.
  await page.goto(editUrl)
  await page.getByRole("button", { name: "Xoá trường" }).click()
  await page.getByRole("dialog").getByRole("button", { name: "Xoá trường" }).click()
  await expect(page).toHaveURL(/\/admin\/truong$/)
  await page.goto("/admin/nhat-ky-hoat-dong?loai=university")
  const deleted = page.getByRole("row").filter({ hasText: name }).first()
  await expect(deleted).toContainText("Xoá")
  await expect(deleted.getByRole("link")).toHaveCount(0)
})
