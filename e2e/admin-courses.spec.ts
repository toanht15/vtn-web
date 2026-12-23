import type { Locator, Page } from "@playwright/test"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { COURSE_FIELDS } from "@/lib/admin/entities/course-schema"
import { adminToday } from "@/lib/admin/format"
import { cohortLabel, coursePath } from "@/lib/course-catalog"
import { courses } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { adminStatus as status, expectNoHorizontalScroll, openAdmin, publishConfirmed } from "./helpers"

// Màn Khoá học + Đợt + trình soạn Markdown (#164): sửa → Xuất bản → /khoa-hoc/<slug> đổi ngay (updateTag
// `courses`); thêm đợt → đúng Đợt đang tuyển ở admin lẫn site; Markdown soạn bằng thanh công cụ ra đúng
// định dạng site render, mở lại không mất. Trả dữ liệu về như cũ bằng Lịch sử → Khôi phục → Xuất bản.
// Dùng khoá "Kế toán viên (hệ phía Bắc)" — không spec nào khác đụng tới; không đổi tên khoá (spec khác tìm
// khoá theo tên).
test.describe.configure({ mode: "serial" })

const course = courses.find((c) => c.slug === "boi-duong-ke-toan-vien-hn")!

/** Ngày `days` ngày sau hôm nay (giờ Việt Nam), `YYYY-MM-DD`. */
function inDays(days: number): string {
  const date = new Date(`${adminToday()}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

const editor = (page: Page, label: string) => page.getByRole("textbox", { name: label, exact: true })
const toolbarButton = (page: Page, label: string, button: string) =>
  page.getByRole("toolbar", { name: `Định dạng ${label}` }).getByRole("button", { name: button, exact: true })

/** Đưa con trỏ về cuối trình soạn. */
async function focusEnd(page: Page, box: Locator) {
  await box.click()
  await page.keyboard.press("ControlOrMeta+End")
}

test("sửa khoá → Xuất bản → trang khoá đổi ngay; thêm đợt → Đợt đang tuyển đúng; Markdown không mất định dạng", async ({ page, context }) => {
  const site = await context.newPage()
  await openAdmin(page, "Khoá học", course.title)
  // Mở ra không tự đổi gì (trình soạn không viết lại Markdown khi chưa sửa).
  await expect(status(page)).toHaveText(M.status.synced)

  // 1. Xuất bản lần 1: chỉ đổi Mô tả ngắn — thành mốc Lịch sử để trả về như cũ ở cuối test.
  const summary = `${course.summary} (E2E)`
  await page.getByLabel(COURSE_FIELDS.summary).fill(summary)
  await publishConfirmed(page, COURSE_FIELDS.summary)
  await site.goto(coursePath(course.slug))
  await expect(site.getByText(summary)).toBeVisible()

  // 2. Markdown: thêm một đoạn có chữ đậm và một danh sách bằng thanh công cụ.
  await page.getByRole("tab", { name: "Giới thiệu & chương trình" }).click()
  const info = editor(page, COURSE_FIELDS.info)
  await focusEnd(page, info)
  await page.keyboard.press("Enter")
  await toolbarButton(page, COURSE_FIELDS.info, "Đậm").click()
  await page.keyboard.type("Ưu đãi E2E")
  await toolbarButton(page, COURSE_FIELDS.info, "Đậm").click()
  await page.keyboard.type(" giảm 10%.")
  await page.keyboard.press("Enter")
  await toolbarButton(page, COURSE_FIELDS.info, "Danh sách").click()
  await page.keyboard.type("Mục một E2E")
  await page.keyboard.press("Enter")
  await page.keyboard.type("Mục hai E2E")
  await expect(status(page)).toHaveText(M.status.unsaved)

  // 3. Đợt: thêm một đợt khai giảng sớm hơn mọi đợt sắp tới → thành Đợt đang tuyển.
  await page.getByRole("tab", { name: /^Đợt/ }).click()
  await page.getByRole("button", { name: "Thêm đợt" }).click()
  const row = `dòng ${course.cohorts.length + 1}`
  await page.getByRole("textbox", { name: `Mã đợt, đợt ${row}` }).fill("E2E1")
  await page.getByLabel("Ngày khai giảng, đợt E2E1").fill(inDays(3))
  await page.getByLabel("Hạn đăng ký, đợt E2E1").fill(inDays(1))
  await page.getByLabel("Số buổi, đợt E2E1").fill("8")
  await page.getByLabel("Lịch học, đợt E2E1").fill("8 buổi, tối thứ 2 – 4.")
  await expect(page.getByText("Đang tuyển · còn 1 ngày")).toBeVisible()
  await expect(page.getByRole("tab", { name: /^Đợt/ })).toContainText(String(course.cohorts.length + 1))

  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  const dialog = page.getByRole("dialog", { name: M.publishDialog.title })
  await expect(dialog.getByRole("list", { name: "Các trường đã đổi" })).toContainText(COURSE_FIELDS.info)
  await expect(dialog.getByRole("list", { name: "Các trường đã đổi" })).toContainText(COURSE_FIELDS.cohorts)
  await dialog.getByRole("button", { name: M.publishDialog.confirm }).click()
  // Chờ dòng trạng thái, không chờ toast: toast "Đã xuất bản" của lần 1 có thể còn trên màn hình — chờ nó thì
  // site bị tải lại trước khi Server Action xong (đó là gốc của "site còn bản cũ" ở #196).
  await expect(status(page)).toHaveText(M.status.published)

  // 4. Site đổi ngay: tên kèm đợt mới, định dạng Markdown đúng.
  await site.reload()
  await expect(site.getByRole("heading", { level: 1 })).toContainText(`(${cohortLabel("E2E1")})`)
  await expect(site.locator("strong", { hasText: "Ưu đãi E2E" })).toBeVisible()
  await expect(site.getByRole("listitem").filter({ hasText: "Mục hai E2E" })).toBeVisible()

  // 5. Danh sách: cột Đợt đang tuyển = đợt mới. Mở lại: trình soạn vẫn có chữ đậm + danh sách, không tự đổi.
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Khoá học" }).click()
  await expect(page.getByRole("row", { name: new RegExp(course.title.replace(/[()]/g, "\\$&")) })).toContainText("E2E1 · hạn")
  await page.getByRole("link", { name: course.title, exact: true }).click()
  await expect(status(page)).toHaveText(M.status.synced)
  await page.getByRole("tab", { name: "Giới thiệu & chương trình" }).click()
  await expect(info.locator("strong", { hasText: "Ưu đãi E2E" })).toBeVisible()
  await expect(info.locator("li", { hasText: "Mục một E2E" })).toBeVisible()

  // 6. Trả về như cũ: Khôi phục bản Xuất bản lần 1 (nội dung + đợt gốc), đặt lại Mô tả ngắn, Xuất bản.
  await page.getByRole("tab", { name: "Lịch sử" }).click()
  const rows = page.getByRole("table", { name: M.history.caption }).getByRole("row")
  await rows.nth(2).getByRole("button", { name: /Khôi phục/ }).click()
  await page.getByRole("dialog", { name: M.history.dialogTitle }).getByRole("button", { name: M.history.confirm }).click()
  await expect(page.getByText(M.toast.restored)).toBeVisible()
  await expect(page.getByLabel(COURSE_FIELDS.summary)).toHaveValue(summary)
  await page.getByLabel(COURSE_FIELDS.summary).fill(course.summary)
  await publishConfirmed(page, COURSE_FIELDS.cohorts)
  await page.getByRole("tab", { name: "Giới thiệu & chương trình" }).click()
  await expect(info.locator("strong", { hasText: "Ưu đãi E2E" })).toHaveCount(0)

  await site.reload()
  await expect(site.getByText(summary)).toHaveCount(0)
  await expect(site.getByRole("heading", { level: 1 })).not.toContainText("E2E1")
  await expect(site.getByText("Ưu đãi E2E")).toHaveCount(0)
})

test("Xuất bản lỗi ở Đợt → không mở hộp xác nhận, chuyển tới tab Đợt, báo đúng đợt", async ({ page }) => {
  await openAdmin(page, "Khoá học", course.title)
  await page.getByRole("tab", { name: /^Đợt/ }).click()
  await page.getByRole("button", { name: "Thêm đợt" }).click()
  await page.getByRole("tab", { name: "Thông tin chung" }).click()

  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await expect(page.getByRole("dialog", { name: M.publishDialog.title })).toHaveCount(0)
  await expect(page.getByRole("tab", { name: /^Đợt/ })).toHaveAttribute("aria-selected", "true")
  await expect(page.getByRole("alert").filter({ hasText: `Đợt thứ ${course.cohorts.length + 1}: Nhập mã đợt` })).toBeVisible()
  await expect(page.getByRole("textbox", { name: `Mã đợt, đợt dòng ${course.cohorts.length + 1}` })).toHaveAttribute("aria-invalid", "true")

  // Bỏ đợt vừa thêm → form khớp bản trên site.
  await page.getByRole("button", { name: `Xoá đợt dòng ${course.cohorts.length + 1}` }).click()
  await expect(status(page)).toHaveText(M.status.synced)
})

// #242
test("cửa sổ hẹp: bảng Đợt cuộn trong khung của nó, trang không trượt ngang", async ({ page }) => {
  await openAdmin(page, "Khoá học", course.title)
  await page.getByRole("tab", { name: /^Đợt/ }).click()
  const table = page.getByRole("table").filter({ has: page.getByRole("columnheader", { name: "Mã đợt" }) })
  await expect(table).toBeVisible()
  for (const width of [375, 768, 900, 1024]) {
    await page.setViewportSize({ width, height: 800 })
    await expectNoHorizontalScroll(page, width)
  }
  // Từ 768px bảng vừa khung; ở điện thoại thì phải cuộn trong khung mới tới nút xoá.
  await page.setViewportSize({ width: 375, height: 800 })
  const remove = page.getByRole("button", { name: `Xoá đợt ${course.cohorts[0].code}`, exact: true })
  await expect(remove).not.toBeInViewport()
  await table.locator("..").evaluate((frame) => frame.scrollTo({ left: frame.scrollWidth }))
  await expect(remove).toBeInViewport({ ratio: 1 })
})

test("request đầu tiên của site ngay sau Xuất bản đã thấy bản mới (#196)", async ({ page, request }) => {
  // Mỗi lần Xuất bản chỉ gửi ĐÚNG MỘT request tới trang khoá, không thử lại: Server Action trả kết quả sau khi
  // updateTag đã hết hạn tag `courses` (Next gọi executeRevalidates trước khi render lại trang admin), nên
  // request kế tiếp không bao giờ nhận bản cũ trong Data Cache. Cache đã nóng trước mỗi lần Xuất bản.
  await openAdmin(page, "Khoá học", course.title)
  const pageHtml = async () => (await request.get(coursePath(course.slug))).text()
  for (let i = 1; i <= 5; i++) {
    expect(await pageHtml()).not.toContain(`(E2E lần ${i})`)
    await page.getByLabel(COURSE_FIELDS.summary).fill(`${course.summary} (E2E lần ${i})`)
    await publishConfirmed(page, COURSE_FIELDS.summary)
    expect(await pageHtml(), `lần ${i}`).toContain(`(E2E lần ${i})`)
  }

  // Trả về như cũ.
  await page.getByLabel(COURSE_FIELDS.summary).fill(course.summary)
  await publishConfirmed(page, COURSE_FIELDS.summary)
  expect(await pageHtml()).not.toContain("(E2E lần")
})
