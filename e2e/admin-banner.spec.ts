import type { Locator, Page } from "@playwright/test"
import sharp from "sharp"

import { PUBLISHING_MESSAGES as M } from "@/lib/admin-kit/publishing/messages"
import { CAREER_BANNER_FIELDS } from "@/lib/admin/entities/career-banner-schema"
import { HEADBANNER_FIELDS } from "@/lib/admin/entities/headbanner-schema"
import { adminPreviewHref } from "@/lib/admin/paths"
import { PREVIEW_MESSAGES } from "@/lib/preview"
import { careerBanner, courseHeadbannerSlides, homeHeadbannerSlides } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { adminNav, adminStatus as status, publishConfirmed, signInAdmin } from "./helpers"

// Màn Banner (#168): Headbanner từng trang + Banner nghề nghiệp qua Nháp → Xuất bản, Xem trước, ảnh từ Thư viện
// ảnh (ảnh điện thoại ≤ 767px). Mỗi test trả dữ liệu về như cũ. Trang chủ: chỉ đổi alt; /khoa-hoc: thêm rồi bỏ
// một slide — không spec nào khác kiểm các thứ này.
test.describe.configure({ mode: "serial" })

const homeSlide = homeHeadbannerSlides[0]
const courseSlide = courseHeadbannerSlides[0]
const career = careerBanner.mode === "text" ? careerBanner : null
const ALT_MISSING = "Thiếu mô tả ảnh (alt): ghi đúng chữ in trong ảnh."

const banner = (page: Page) => page.getByRole("region", { name: "Banner giới thiệu" })
const slide = (page: Page, n: number) => page.getByRole("region", { name: `Slide ${n}` })

/** Đăng nhập (nếu chưa), chờ tới khi vào được Trang quản trị. */
async function signedIn(page: Page) {
  await page.goto("/admin")
  if (new URL(page.url()).pathname.startsWith("/admin/dang-nhap")) await signInAdmin(page)
  await expect(adminNav(page)).toBeVisible()
}

async function openBanner(page: Page, row: string) {
  await signedIn(page)
  await adminNav(page).getByRole("link", { name: "Banner" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Banner" })).toBeVisible()
  await page.getByRole("link", { name: row, exact: true }).click()
  await expect(page.getByRole("heading", { level: 1, name: row })).toBeVisible()
}

/** Upload một ảnh màu trơn ở Thư viện ảnh, trả tên file. */
async function uploadImage(page: Page, name: string, width: number, height: number) {
  const png = await sharp({ create: { width, height, channels: 3, background: { r: 82, g: 70, b: 242 } } }).png().toBuffer()
  await page.goto("/admin/thu-vien-anh")
  await page.getByLabel("Chọn ảnh để tải lên").setInputFiles({ name, mimeType: "image/png", buffer: png })
  await expect(page.getByText("Đã tải lên 1 ảnh.")).toBeVisible()
}

/** Chọn ảnh `filename` từ Thư viện cho ô ảnh `label` trong `scope`. */
async function pickImage(page: Page, scope: Locator, label: string, filename: string) {
  const field = scope.getByRole("group", { name: label })
  await field.getByRole("button", { name: /Chọn từ Thư viện ảnh|Đổi ảnh/ }).click()
  const dialog = page.getByRole("dialog", { name: "Chọn từ Thư viện ảnh" })
  await dialog.getByRole("searchbox").fill(filename)
  await dialog.getByRole("list", { name: "Ảnh trong thư viện" }).getByRole("button", { name: new RegExp(filename) }).click()
  await dialog.getByRole("button", { name: "Chọn ảnh" }).click()
  await expect(dialog).toBeHidden()
  await expect(field).toContainText(filename)
}

test("Headbanner: Xem trước thấy nháp, khách không; Xuất bản → trang chủ đổi ngay", async ({ page, context, request }) => {
  const draftAlt = `${homeSlide.alt} (nhap E2E)`
  const publishedAlt = `${homeSlide.alt} (ban moi E2E)`
  await openBanner(page, "Headbanner · Trang chủ")
  const alt = slide(page, 1).getByLabel("Mô tả ảnh (alt)")
  await expect(alt).toHaveValue(homeSlide.alt)

  // Lưu nháp → Xem trước (tab mới, draftMode): trang chủ thật hiện alt nháp; khách vẫn thấy bản cũ.
  await alt.fill(draftAlt)
  await page.getByRole("button", { name: M.buttons.save }).click()
  await expect(status(page)).toHaveText(/khách chưa thấy$/)
  const preview = await context.newPage()
  await preview.goto(adminPreviewHref("/"))
  await expect(preview.getByRole("region", { name: "Xem trước" })).toContainText(PREVIEW_MESSAGES.banner)
  await expect(banner(preview).getByRole("img", { name: draftAlt })).toBeVisible()
  const visitorHtml = await (await request.get("/")).text()
  expect(visitorHtml).not.toContain(draftAlt)
  await preview.getByRole("region", { name: "Xem trước" }).getByRole("link", { name: PREVIEW_MESSAGES.exit }).click()
  await expect(banner(preview).getByRole("img", { name: homeSlide.alt, exact: true })).toBeVisible()
  await preview.close()

  // Xuất bản → khách thấy ngay (cache tag banners được làm mới).
  await alt.fill(publishedAlt)
  await publishConfirmed(page, HEADBANNER_FIELDS.slides)
  await page.goto("/")
  await expect(banner(page).getByRole("img", { name: publishedAlt })).toBeVisible()

  // Lịch sử có dòng mới; trả về như cũ.
  // goBack tải lại cả trang (không phải điều hướng client): bấm tab trước lúc React hydrate thì
  // mất, hydrate xong tab lại về "Slide" — nên bấm lại cho tới khi bảng Lịch sử hiện ra.
  await page.goBack()
  const history = page.getByRole("table", { name: M.history.caption })
  await expect(async () => {
    await page.getByRole("tab", { name: "Lịch sử" }).click()
    await expect(history).toBeVisible({ timeout: 500 })
  }).toPass()
  await expect(history.getByRole("row").nth(1)).toContainText(HEADBANNER_FIELDS.slides)
  await page.getByRole("tab", { name: /^Slide/ }).click()
  await slide(page, 1).getByLabel("Mô tả ảnh (alt)").fill(homeSlide.alt)
  await publishConfirmed(page, HEADBANNER_FIELDS.slides)
  expect(await (await request.get("/")).text()).toContain(`alt="${homeSlide.alt}"`)
})

test("Headbanner: thiếu alt thì không Xuất bản được", async ({ page }) => {
  await openBanner(page, "Headbanner · Trang chủ")
  await slide(page, 1).getByLabel("Mô tả ảnh (alt)").fill("  ")
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await expect(page.getByRole("dialog", { name: M.publishDialog.title })).toHaveCount(0)
  await expect(slide(page, 1).getByText(ALT_MISSING)).toBeVisible()
  await expect(slide(page, 1).getByLabel("Mô tả ảnh (alt)")).toBeFocused()

  await slide(page, 1).getByLabel("Mô tả ảnh (alt)").fill(homeSlide.alt)
  await expect(status(page)).toHaveText(M.status.synced)
})

test("Headbanner: thêm slide bằng ảnh Thư viện, đổi thứ tự; ≤ 767px dùng ảnh điện thoại; bỏ slide", async ({ page, request }) => {
  test.setTimeout(90_000)
  const stamp = Date.now()
  const desktopFile = `e2e-banner-may-tinh-${stamp}.png`
  const mobileFile = `e2e-banner-dien-thoai-${stamp}.png`
  const newAlt = `Slide E2E ${stamp}`
  await signedIn(page)
  await uploadImage(page, desktopFile, 1920, 720)
  await uploadImage(page, mobileFile, 1200, 1200)

  await openBanner(page, "Headbanner · Khoá học")
  await page.getByRole("button", { name: "Thêm slide" }).click()
  const added = slide(page, 2)
  // Ảnh vuông ở ô ảnh máy tính → cảnh báo sai tỉ lệ (chỉ cảnh báo); đổi sang ảnh đúng cỡ thì hết.
  await pickImage(page, added, "Ảnh máy tính", mobileFile)
  await expect(added.getByRole("group", { name: "Ảnh máy tính" })).toContainText("sai tỉ lệ")
  await pickImage(page, added, "Ảnh máy tính", desktopFile)
  await expect(added.getByRole("group", { name: "Ảnh máy tính" })).not.toContainText("sai tỉ lệ")

  // Chưa có ảnh điện thoại, alt trống → Xuất bản báo lỗi đúng slide.
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await expect(added.getByText(ALT_MISSING)).toBeVisible()
  await expect(added.getByText("Chọn ảnh điện thoại từ Thư viện ảnh.")).toBeVisible()
  await pickImage(page, added, "Ảnh điện thoại (màn hình ≤ 767px)", mobileFile)
  await added.getByLabel("Mô tả ảnh (alt)").fill(newAlt)
  await added.getByLabel("Link khi bấm vào slide").fill("/lien-he")
  await page.getByRole("button", { name: "Đưa slide 2 lên trước" }).click()
  await expect(slide(page, 1).getByLabel("Mô tả ảnh (alt)")).toHaveValue(newAlt)
  await publishConfirmed(page, HEADBANNER_FIELDS.slides)

  // Site: slide mới đứng đầu, là link, ảnh từ /media/…; ảnh điện thoại chỉ ≤ 767px.
  const html = await (await request.get("/khoa-hoc")).text()
  expect(html).toContain(`alt="${newAlt}"`)
  expect(html).toContain(`alt="${courseSlide.alt}"`)
  await page.goto("/khoa-hoc")
  const image = banner(page).getByRole("img", { name: newAlt })
  await expect(image).toBeVisible()
  await expect(banner(page).getByRole("link", { name: newAlt })).toHaveAttribute("href", "/lien-he")
  await expect(banner(page).getByRole("button", { name: "Banner tiếp theo" })).toBeVisible()
  const currentSrc = () => image.evaluate((img: HTMLImageElement) => img.currentSrc)
  await expect.poll(currentSrc).toMatch(/\/media\/.+\/\d+w\.(avif|webp)$/)
  const desktopSrc = await currentSrc()
  await page.setViewportSize({ width: 375, height: 800 })
  await page.reload()
  await expect.poll(currentSrc).toMatch(/\/media\/.+\/\d+w\.(avif|webp)$/)
  const mediaIdOf = (src: string) => /\/media\/([^/]+)\//.exec(src)?.[1]
  expect(mediaIdOf(await currentSrc())).not.toBe(mediaIdOf(desktopSrc))
  await page.setViewportSize({ width: 1280, height: 800 })

  // Trả về như cũ: bỏ slide vừa thêm.
  await openBanner(page, "Headbanner · Khoá học")
  await page.getByRole("button", { name: "Bỏ slide 1" }).click()
  await expect(slide(page, 2)).toHaveCount(0)
  await publishConfirmed(page, HEADBANNER_FIELDS.slides)
  expect(await (await request.get("/khoa-hoc")).text()).not.toContain(newAlt)
})

test("Banner nghề nghiệp: xem trước trực tiếp theo chế độ và cỡ chữ; Xuất bản → trang chủ đổi", async ({ page, request }) => {
  test.skip(!career, "Seed Banner nghề nghiệp không ở chế độ Hình + chữ")
  const label = `${career!.label} E2E`
  await openBanner(page, "Banner nghề nghiệp")
  const live = page.getByTestId("career-live-preview")
  await expect(live).toHaveAttribute("data-mode", "text")
  await expect(live).toContainText(career!.label)

  await page.getByRole("textbox", { name: CAREER_BANNER_FIELDS.label, exact: true }).fill(label)
  await expect(live).toContainText(label)
  // Cỡ tiêu đề: thanh trượt 70–140% → biến CSS của banner xem trước đổi theo.
  const slider = page.getByRole("slider", { name: /^Cỡ tiêu đề/ })
  await slider.fill("130")
  await expect(page.getByText("Cỡ tiêu đề: 130%")).toBeVisible()
  // Bản xem trước nằm trong vùng `inert` (bấm không mở link) nên không có trong cây truy cập: đọc thẳng thẻ <a>.
  await expect(live.locator("a")).toHaveAttribute("style", /--title-k:\s*1\.3/)

  // Chỉ hình: không còn chữ thật; thiếu alt thì không Xuất bản được.
  await page.getByRole("radio", { name: /Chỉ hình/ }).check()
  await expect(live).toHaveAttribute("data-mode", "image")
  await expect(live).not.toContainText(label)
  await page.getByRole("button", { name: M.buttons.publish, exact: true }).click()
  await expect(page.getByText(ALT_MISSING)).toBeVisible()
  await expect(page.getByRole("dialog", { name: M.publishDialog.title })).toHaveCount(0)

  // Về Hình + chữ, Xuất bản nhãn mới → trang chủ đổi ngay.
  await page.getByRole("radio", { name: /Hình \+ chữ/ }).check()
  await slider.fill("100")
  await publishConfirmed(page, CAREER_BANNER_FIELDS.label)
  expect(await (await request.get("/")).text()).toContain(label)

  await page.getByRole("textbox", { name: CAREER_BANNER_FIELDS.label, exact: true }).fill(career!.label)
  await publishConfirmed(page, CAREER_BANNER_FIELDS.label)
  expect(await (await request.get("/")).text()).not.toContain(label)
})
