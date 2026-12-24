import type { Page } from "@playwright/test"
import sharp from "sharp"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { JOURNAL_FIELDS, PHOTO_ALT_MISSING } from "@/lib/admin/entities/journal-schema"
import { CONSENT_MISSING, REVIEW_FIELDS } from "@/lib/admin/entities/review-schema"
import { journalPath } from "@/lib/class-journal"
import { courses } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { adminNav, adminStatus as status, expectRedirect, publishConfirmed, signInAdmin } from "./helpers"

// Màn Lớp học thực tế (#167, #197): thêm Nhật ký lớp học mới — chỉ chọn được đợt của khoá đã chọn, bộ ảnh từ Thư
// viện ảnh đổi thứ tự bằng kéo thả, mỗi ảnh một alt riêng (thiếu thì lỗi ở đúng ảnh), Xuất bản →
// `/lop-hoc-thuc-te/<slug>` hiện ảnh đúng thứ tự với đúng alt → đổi đường dẫn, link cũ 308 → Gỡ xuống rời site,
// Hiện lại thì về. Cảm nhận học viên chưa tick đồng ý không Xuất bản được. Nhật ký có đường dẫn riêng mỗi lần chạy
// và kết thúc ở Gỡ xuống; cảm nhận tự xoá nháp. Ngày nhật ký đặt năm 2020 để không thành bài mới nhất (spec khác
// đọc "Lớp học gần đây").
test.describe.configure({ mode: "serial" })

const courseA = courses.find((c) => c.slug === "nghiep-vu-van-thu-luu-tru")!
const courseB = courses.find((c) => c.slug === "nghiep-vu-su-pham-hcm")!

/** Đăng nhập (nếu chưa), chờ tới khi vào được Trang quản trị. */
async function signedIn(page: Page) {
  await page.goto("/admin")
  if (new URL(page.url()).pathname.startsWith("/admin/dang-nhap")) await signInAdmin(page)
  await expect(adminNav(page)).toBeVisible()
}

/** Upload một ảnh màu trơn ở Thư viện ảnh, trả id ảnh (từ link tới trang chi tiết). */
async function uploadImage(page: Page, name: string, color: { r: number; g: number; b: number }) {
  const png = await sharp({ create: { width: 1200, height: 800, channels: 3, background: color } }).png().toBuffer()
  await page.goto("/admin/thu-vien-anh")
  await page.getByLabel("Chọn ảnh để tải lên").setInputFiles({ name, mimeType: "image/png", buffer: png })
  await expect(page.getByText("Đã tải lên 1 ảnh.")).toBeVisible()
  const href = await page.getByRole("list", { name: "Ảnh trong thư viện" }).getByRole("link", { name: new RegExp(name) }).getAttribute("href")
  return href!.split("/").pop()!
}

const cohortOptions = (page: Page) =>
  page
    .getByLabel(JOURNAL_FIELDS.cohortId)
    .locator("option")
    .evaluateAll((options) => options.map((o) => o.textContent ?? "").filter((text) => text.startsWith("Đợt ")))

test("thêm nhật ký mới: đợt theo khoá, kéo thả ảnh, alt từng ảnh, Xuất bản → đổi đường dẫn → Gỡ xuống / Hiện lại", async ({ page, context, request }) => {
  test.setTimeout(120_000)
  const stamp = Date.now()
  const files = [1, 2, 3].map((n) => `e2e-nhat-ky-${stamp}-${n}.png`)
  await signedIn(page)
  const ids = [
    await uploadImage(page, files[0], { r: 82, g: 70, b: 242 }),
    await uploadImage(page, files[1], { r: 198, g: 226, b: 23 }),
    await uploadImage(page, files[2], { r: 242, g: 69, b: 53 }),
  ]

  // Sidebar → Lớp học thực tế → Thêm nhật ký.
  await page.goto("/admin")
  await adminNav(page).getByRole("link", { name: "Lớp học thực tế" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Nhật ký lớp học" })).toBeVisible()
  await page.getByRole("link", { name: "Thêm nhật ký" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Nhật ký mới" })).toBeVisible()

  const title = `Bế giảng lớp E2E ${stamp}`
  const slug = `be-giang-lop-e2e-${stamp}`
  await page.getByRole("textbox", { name: JOURNAL_FIELDS.title, exact: true }).fill(title)
  await page.getByRole("button", { name: "Lấy từ tên" }).click()
  await expect(page.getByLabel(JOURNAL_FIELDS.slug)).toHaveValue(slug)
  await page.getByLabel(JOURNAL_FIELDS.type).selectOption("Bế giảng")
  await page.getByLabel(JOURNAL_FIELDS.date).fill("2020-03-15")

  // Đợt: chưa chọn khoá thì không chọn được; chọn khoá nào chỉ hiện đợt của khoá đó; đổi khoá thì bỏ đợt đã chọn.
  await expect(page.getByLabel(JOURNAL_FIELDS.cohortId)).toBeDisabled()
  await page.getByLabel(JOURNAL_FIELDS.courseId).selectOption({ label: courseB.title })
  expect((await cohortOptions(page)).map((text) => text.split(" · ")[0]).sort()).toEqual(courseB.cohorts.map((c) => `Đợt ${c.code}`).sort())
  await page.getByLabel(JOURNAL_FIELDS.cohortId).selectOption({ index: 1 })
  await page.getByLabel(JOURNAL_FIELDS.courseId).selectOption({ label: courseA.title })
  await expect(page.getByLabel(JOURNAL_FIELDS.cohortId)).toHaveValue("")
  const optionsA = await cohortOptions(page)
  expect(optionsA.map((text) => text.split(" · ")[0]).sort()).toEqual(courseA.cohorts.map((c) => `Đợt ${c.code}`).sort())
  const cohortB = courseB.cohorts.find((c) => !courseA.cohorts.some((a) => a.code === c.code))
  if (cohortB) expect(optionsA.some((text) => text.startsWith(`Đợt ${cohortB.code} `))).toBe(false)
  const cohortText = optionsA.find((text) => text.startsWith(`Đợt ${courseA.cohorts[0].code} `))!
  await page.getByLabel(JOURNAL_FIELDS.cohortId).selectOption({ label: cohortText })

  await page.getByLabel(JOURNAL_FIELDS.place).fill("TP. Hồ Chí Minh")
  await page.getByLabel(JOURNAL_FIELDS.mode).fill("Trực tuyến qua Google Meet")
  await page.getByLabel(JOURNAL_FIELDS.students).fill("42")
  await page.getByLabel(JOURNAL_FIELDS.certificate).fill("Trường ĐH KHXH&NV, ĐHQG-HCM")

  await page.getByRole("tab", { name: "Nội dung" }).click()
  await page.getByRole("textbox", { name: JOURNAL_FIELDS.body, exact: true }).click()
  await page.keyboard.type(`Lớp E2E ${stamp} đã bế giảng.`)

  // Bộ ảnh: thêm 3 ảnh từ Thư viện, kéo ảnh 3 lên đầu → thứ tự 3, 1, 2.
  await page.getByRole("tab", { name: /^Bộ ảnh/ }).click()
  for (const file of files) {
    await page.getByRole("button", { name: "Thêm ảnh từ Thư viện" }).click()
    const dialog = page.getByRole("dialog", { name: "Chọn từ Thư viện ảnh" })
    await dialog.getByRole("searchbox").fill(file)
    await dialog.getByRole("list", { name: "Ảnh trong thư viện" }).getByRole("button", { name: new RegExp(file) }).click()
    await dialog.getByRole("button", { name: "Chọn ảnh" }).click()
    await expect(dialog).toBeHidden()
  }
  const album = page.getByRole("list", { name: "Ảnh trong bộ ảnh" })
  const photo = (n: number) => album.getByRole("listitem").nth(n - 1)
  await expect(album.getByRole("listitem")).toHaveCount(3)
  await expect(page.getByRole("tab", { name: /^Bộ ảnh/ })).toContainText("3")
  await photo(3).dragTo(photo(1))
  await expect(photo(1)).toHaveAccessibleName(`Ảnh 1: ${files[2]}`)
  await expect(photo(2)).toHaveAccessibleName(`Ảnh 2: ${files[0]}`)
  await expect(photo(3)).toHaveAccessibleName(`Ảnh 3: ${files[1]}`)
  const order = [ids[2], ids[0], ids[1]]

  // Alt riêng từng ảnh: để trống ảnh 2 → Xuất bản báo lỗi ở đúng ảnh 2, không mở hộp xác nhận.
  const alts = [`Ảnh lớp E2E ${stamp} đỏ`, `Ảnh lớp E2E ${stamp} tím`, `Ảnh lớp E2E ${stamp} xanh`]
  const altBox = (n: number) => photo(n).getByRole("textbox", { name: `Mô tả ảnh ${n} (alt)` })
  await altBox(1).fill(alts[0])
  await altBox(3).fill(alts[2])
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await expect(page.getByRole("dialog", { name: M.publishDialog.title })).toHaveCount(0)
  await expect(photo(2).getByText(PHOTO_ALT_MISSING)).toBeVisible()
  await expect(altBox(2)).toHaveAttribute("aria-invalid", "true")
  await expect(photo(1).getByText(PHOTO_ALT_MISSING)).toHaveCount(0)
  await expect(photo(3).getByText(PHOTO_ALT_MISSING)).toHaveCount(0)
  await altBox(2).fill(alts[1])

  // Xuất bản → trang nhật ký trên site hiện ảnh đúng thứ tự.
  // Mục mới: Xuất bản lần đầu chuyển sang /admin/lop-hoc-thuc-te/<id>, form giữ nguyên (#246).
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  const publishDialog = page.getByRole("dialog", { name: M.publishDialog.title })
  await expect(publishDialog.getByRole("list", { name: "Các trường đã đổi" })).toContainText(JOURNAL_FIELDS.photos)
  await publishDialog.getByRole("button", { name: M.publishDialog.confirm }).click()
  await expect(page.getByText(M.toast.published)).toBeVisible()
  await expect(page).toHaveURL(/\/admin\/lop-hoc-thuc-te\/[0-9a-f-]{36}$/)
  await expect(status(page)).toHaveText(M.status.published)
  const site = await context.newPage()
  await site.goto(`/lop-hoc-thuc-te/${slug}`)
  const galleryImgs = () => site.getByRole("img", { name: new RegExp(`^Ảnh lớp E2E ${stamp} `) })
  const gallerySrcs = () => galleryImgs().evaluateAll((imgs) => imgs.map((img) => img.getAttribute("src") ?? ""))
  await expect(site.getByRole("heading", { level: 1, name: title })).toBeVisible()
  expect((await gallerySrcs()).map((src) => /\/media\/([^/]+)\//.exec(src)?.[1])).toEqual(order)
  expect(await galleryImgs().evaluateAll((imgs) => imgs.map((img) => img.getAttribute("alt")))).toEqual(alts)

  // Ô "Khách đang thấy trên site": có khi nhật ký đang trên site, mất khi Gỡ xuống (kiểm ở takeDown).
  const live = page.getByRole("region", { name: "Khách đang thấy trên site" })
  await expect(live).toContainText(title)
  await expect(live.getByRole("link", { name: "Mở trang trên site" })).toHaveAttribute("href", journalPath(slug))

  // Đổi thứ tự bằng nút (bàn phím): đưa ảnh 1 xuống → 1, 3, 2; Xuất bản → site đổi theo.
  await page.getByRole("tab", { name: /^Bộ ảnh/ }).click()
  await photo(1).getByRole("button", { name: "Đưa ảnh 1 xuống" }).click()
  await expect(photo(1)).toHaveAccessibleName(`Ảnh 1: ${files[0]}`)
  // Tay nắm + phím mũi tên: đưa ảnh 3 lên rồi xuống lại, focus đi theo ảnh.
  await photo(3).getByRole("button", { name: /^Đổi thứ tự ảnh 3/ }).press("ArrowUp")
  await expect(photo(2)).toHaveAccessibleName(`Ảnh 2: ${files[1]}`)
  const handle = photo(2).getByRole("button", { name: /^Đổi thứ tự ảnh 2/ })
  await expect(handle).toBeFocused()
  await handle.press("ArrowDown")
  await expect(photo(3)).toHaveAccessibleName(`Ảnh 3: ${files[1]}`)
  await publishConfirmed(page, JOURNAL_FIELDS.photos)
  await site.reload()
  await expect(site.getByRole("heading", { level: 1, name: title })).toBeVisible()
  expect((await gallerySrcs()).map((src) => /\/media\/([^/]+)\//.exec(src)?.[1])).toEqual([ids[0], ids[2], ids[1]])

  // Đổi đường dẫn (#165, #197): link cũ 308 sang link mới.
  await page.getByRole("tab", { name: "Thông tin chung" }).click()
  const renamed = `${slug}-moi`
  await page.getByLabel(JOURNAL_FIELDS.slug).fill(renamed)
  await publishConfirmed(page, JOURNAL_FIELDS.slug)
  await expectRedirect(site, journalPath(slug), journalPath(renamed))
  await site.goto(journalPath(slug))
  await expect(site).toHaveURL(journalPath(renamed))
  await expect(site.getByRole("heading", { level: 1, name: title })).toBeVisible()

  // Gỡ xuống (Vùng nguy hiểm) → Xuất bản → nhật ký rời site: trang 404, không còn ở Lớp học thực tế và sitemap.
  const takeDown = async () => {
    await page.getByRole("button", { name: "Gỡ xuống" }).click()
    await page.getByRole("dialog", { name: /^Gỡ xuống “/ }).getByRole("button", { name: "Gỡ xuống" }).click()
    await expect(page.getByText("Nhật ký sẽ rời site khi bạn bấm Xuất bản.", { exact: false })).toBeVisible()
    await publishConfirmed(page, JOURNAL_FIELDS.status)
    await expect(page.getByRole("main").getByText("Gỡ xuống", { exact: true })).toBeVisible()
    await expect(live).toHaveCount(0)
    expect((await request.get(journalPath(renamed))).status()).toBe(404)
  }
  await expect(page.getByRole("button", { name: "Xoá nhật ký" })).toHaveCount(0)
  await takeDown()
  await site.goto("/lop-hoc-thuc-te")
  await expect(site.getByRole("link", { name: title })).toHaveCount(0)
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(journalPath(renamed))

  // Còn trong Trang quản trị: tab Gỡ xuống.
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Nhật ký lớp học" }).click()
  await page.getByRole("link", { name: /^Gỡ xuống/ }).click()
  await expect(page).toHaveURL(/trang-thai=go-xuong/)
  await expect(page.getByRole("row", { name: new RegExp(title) })).toContainText("Gỡ xuống")

  // Hiện lại trên site → Xuất bản → trang nhật ký về đúng link; rồi Gỡ xuống lại để site như cũ.
  await page.getByRole("link", { name: title, exact: true }).click()
  await page.getByRole("button", { name: "Hiện lại trên site" }).click()
  await page.getByRole("dialog", { name: /^Hiện lại trên site “/ }).getByRole("button", { name: "Hiện lại trên site" }).click()
  await publishConfirmed(page, JOURNAL_FIELDS.status)
  await site.goto(journalPath(renamed))
  await expect(site.getByRole("heading", { level: 1, name: title })).toBeVisible()
  await takeDown()
  await site.close()
})

test("Cảm nhận học viên chưa tick đồng ý: Lưu nháp được, Xuất bản bị chặn", async ({ page }) => {
  await signedIn(page)
  await adminNav(page).getByRole("link", { name: "Lớp học thực tế" }).click()
  await page.getByRole("navigation", { name: "Lớp học thực tế" }).getByRole("link", { name: "Cảm nhận học viên" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Cảm nhận học viên" })).toBeVisible()
  await page.getByRole("link", { name: "Thêm cảm nhận" }).click()

  const name = `Chị E2E ${Date.now()}`
  await page.getByLabel(REVIEW_FIELDS.name).fill(name)
  await page.getByLabel(REVIEW_FIELDS.job).fill("Giáo viên tiểu học")
  await page.getByLabel(REVIEW_FIELDS.courseId).selectOption({ label: courseA.title })
  await page.getByLabel(REVIEW_FIELDS.cohortId).selectOption({ index: 1 })
  await page.getByLabel(REVIEW_FIELDS.date).fill("2020-03-16")
  await page.getByLabel(REVIEW_FIELDS.text).fill("Lớp học rất thực tế.")
  const consent = page.getByRole("checkbox", { name: /Học viên đã đồng ý/ })
  await expect(consent).not.toBeChecked()

  // Xuất bản: không mở hộp xác nhận, báo lỗi ngay ở ô đồng ý.
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await expect(page.getByRole("dialog", { name: M.publishDialog.title })).toHaveCount(0)
  await expect(page.getByText(CONSENT_MISSING)).toBeVisible()

  // Lưu nháp vẫn được (khách chưa thấy).
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(status(page)).toHaveText(/khách chưa thấy$/)

  // Tick đồng ý thì hết lỗi. Không Xuất bản: xoá nháp để trả dữ liệu như cũ.
  await consent.check()
  await expect(page.getByText(CONSENT_MISSING)).toHaveCount(0)
  await page.getByRole("button", { name: "Xoá cảm nhận" }).click()
  await page.getByRole("dialog", { name: /Xoá cảm nhận/ }).getByRole("button", { name: "Xoá cảm nhận" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Cảm nhận học viên" })).toBeVisible()
  await expect(page.getByRole("row", { name: new RegExp(name) })).toHaveCount(0)
})
