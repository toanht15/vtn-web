import type { Locator, Page } from "@playwright/test"

import { PUBLISHING_MESSAGES } from "@/lib/admin-kit/publishing/messages"
import { coursePath } from "@/lib/course-catalog"
import { LEAD_MESSAGES } from "@/lib/lead"
import { contrastRatio } from "@/lib/palette"
import { blogPosts } from "@/lib/site-data"

import { expect } from "./fixtures"
import { STOPPED_COURSE_SLUG } from "./stopped-course"

// Locator dùng chung — bám theo role/tên hiển thị, không bám cấu trúc DOM, để các thay đổi giao diện
// nhỏ (thêm dòng nhắc, thêm ô honeypot ẩn…) không làm vỡ test.

/** Ô tìm kiếm duy nhất của site (form role="search"). */
export function siteSearch(page: Page) {
  return page.getByRole("search").getByRole("combobox")
}

/**
 * Chân trang chung (SiteFooter). Không dùng getByRole("contentinfo") được vì footer hiện nằm
 * trong <main> (mất landmark); trang còn có <footer> khác (thẻ nhật ký lớp học, Giới thiệu)
 * nên lọc theo cột "Hợp tác tuyển sinh" chỉ chân trang chung mới có.
 */
export function siteFooter(page: Page) {
  return page.locator("footer").filter({ hasText: "Hợp tác tuyển sinh" })
}

/** Menu điều hướng chính trên thanh đầu trang (desktop; điện thoại dùng menu ngăn kéo). */
export function mainNav(page: Page) {
  return page.getByRole("navigation", { name: "Điều hướng chính" })
}

/** Khung chat của Trợ lý tư vấn AI. */
export function chatDialog(page: Page) {
  return page.getByRole("dialog", { name: "Trợ lý Việt Tinh Nguyên" })
}

/** Popup "Nhận tư vấn ngay". */
export function consultDialog(page: Page) {
  return page.getByRole("dialog", { name: "Nhận tư vấn ngay" })
}

/** Câu hỏi cuối của người dùng trong body POST /api/chat ({ messages: [{ role, text }] }). */
export function askedQuestion(body: unknown): string | undefined {
  const messages = (body as { messages?: { role: string; text: string }[] } | null)?.messages ?? []
  return messages.filter((message) => message.role === "user").at(-1)?.text
}

/**
 * Quản trị viên dùng cho E2E (Trang quản trị, #155). e2e/global-setup.ts tạo bằng `pnpm admin:create`
 * (idempotent) trên DB của server test — chỉ là DB dev/CI, không bao giờ staging/production.
 */
export const E2E_ADMIN = {
  email: "e2e-admin@vtn.test",
  name: "Quản trị E2E",
  password: "e2e-mat-khau-dai",
} as const

/** Đăng nhập Trang quản trị bằng tài khoản E2E (đang đứng ở trang đăng nhập). */
export async function signInAdmin(page: Page, password: string = E2E_ADMIN.password) {
  await signInAs(page, E2E_ADMIN.email, password)
}

/** Đăng nhập Trang quản trị bằng một tài khoản bất kỳ (đang đứng ở trang đăng nhập). */
export async function signInAs(page: Page, email: string, password: string) {
  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Mật khẩu").fill(password)
  await page.getByRole("button", { name: "Đăng nhập" }).click()
}

// ---- Trang quản trị: Nháp / Xuất bản (#161, #163) ----

/** Dòng trạng thái ở thanh hành động (một trong 4 câu của docs/admin-ui.md §5). */
export const adminStatus = (page: Page) => page.getByTestId("publishing-status")
export const adminNav = (page: Page) => page.getByRole("navigation", { name: "Trang quản trị" })

/** Đăng nhập (nếu chưa) rồi mở trang sửa `row` trong khu `section`. */
export async function openAdmin(page: Page, section: "Trường" | "Danh mục" | "Khoá học", row: string) {
  await page.goto("/admin")
  if (new URL(page.url()).pathname.startsWith("/admin/dang-nhap")) await signInAdmin(page)
  await adminNav(page).getByRole("link", { name: section }).click()
  await expect(page.getByRole("heading", { level: 1, name: section })).toBeVisible()
  await page.getByRole("link", { name: row, exact: true }).click()
  await expect(page.getByRole("heading", { level: 1, name: row })).toBeVisible()
}

/** Bấm Xuất bản, kiểm hộp xác nhận có `changedLabel`, xác nhận, chờ toast + dòng trạng thái. */
export async function publishConfirmed(page: Page, changedLabel: string) {
  await page.getByRole("button", { name: PUBLISHING_MESSAGES.buttons.publish, exact: true }).click()
  const dialog = page.getByRole("dialog", { name: PUBLISHING_MESSAGES.publishDialog.title })
  await expect(dialog.getByRole("list", { name: "Các trường đã đổi" })).toContainText(changedLabel)
  await dialog.getByRole("button", { name: PUBLISHING_MESSAGES.publishDialog.confirm }).click()
  // `.first()`: Xuất bản liền nhau thì toast cũ có thể chưa tắt; dòng trạng thái bên dưới mới là mốc chờ.
  await expect(page.getByText(PUBLISHING_MESSAGES.toast.published).first()).toBeVisible()
  await expect(adminStatus(page)).toHaveText(PUBLISHING_MESSAGES.status.published)
}

/**
 * `from` trả 308 sang đúng `to` (một bước, không theo chuyển hướng). Một request, không thử lại: gọi sau
 * `publishConfirmed` (Server Action đã xong, tag đã hết hạn) thì request đầu tiên đã thấy bản mới (#196).
 */
export async function expectRedirect(page: Page, from: string, to: string) {
  const response = await page.request.get(from, { maxRedirects: 0 })
  expect(`${response.status()} ${response.headers().location ?? ""}`, `${from} → ${to}`).toBe(`308 ${to}`)
}

// ---- Form thu Lead ----

/** Form "Gọi lại cho tôi" (/khoa-hoc, trang khoá, Lớp học thực tế). */
export function callbackForm(page: Page) {
  return page.locator("form").filter({ has: page.getByRole("button", { name: "GỌI LẠI CHO TÔI" }) })
}

/** Vị trí của phần tử sau khi trang đã cuộn mượt xong (đứng yên 300ms). */
async function settledBox(target: Locator) {
  let box = await target.boundingBox()
  await expect
    .poll(
      async () => {
        const previous = box
        box = await target.boundingBox()
        return box !== null && box.y === previous?.y
      },
      { intervals: [300] },
    )
    .toBe(true)
  return box!
}

/**
 * Ô Họ tên đang báo lỗi → gõ cho đúng rồi bấm gửi MỘT lần, bằng chuột hoặc chạm thật vào đúng chỗ khách đang
 * thấy nút (#213). Không dùng `locator.click()`: Playwright tự cuộn và chờ nút đứng yên trước khi bấm.
 * `at`: bấm ở đâu trên chiều cao nút (0 = mép trên, 1 = mép dưới).
 */
export async function fixNameThenPressOnce(page: Page, form: Locator, buttonName: string, press: "mouse" | "touch", at: number) {
  const name = form.getByLabel("Họ và tên", { exact: true })
  const button = form.getByRole("button", { name: buttonName })
  await name.fill("A")
  await form.getByLabel("Số điện thoại", { exact: true }).fill("0901234567")
  await button.click()
  await expect(form.getByText(LEAD_MESSAGES.name)).toBeVisible()
  await expect(name).toBeFocused()

  // Con trỏ đang ở cuối ô sau fill(). Đừng nhấn End: trên macOS phím này cuộn cả trang xuống đáy.
  await name.pressSequentially("n E2E")
  // Popup: cuộn vừa đủ thấy nút, như khách đi từ ô Họ tên xuống. Form trong trang: nút ở giữa màn hình, còn thấy ô
  // Họ tên. Cuộn kịch đáy thì trình duyệt tự bù phần bố cục co lại, lỗi #213 không lộ ra.
  await button.evaluate((element) =>
    element.scrollIntoView({ block: element.closest("[role=dialog]") ? "end" : "center", behavior: "instant" }),
  )
  const box = await settledBox(button)
  const x = box.x + box.width / 2
  const y = box.y + box.height * at
  if (press === "touch") {
    await page.touchscreen.tap(x, y)
  } else {
    await page.mouse.move(x, y)
    await page.mouse.down()
    // Khách nhấn giữ một nhịp rồi mới nhả: đủ lâu để trang vẽ lại nếu ô mất focus làm bố cục đổi.
    await page.waitForTimeout(100)
    await page.mouse.up()
  }
}

/** Tỉ lệ tương phản thật của chữ trong `target`: màu chữ trên các lớp nền (kể cả nền mờ) chồng nhau. */
export async function renderedContrast(target: Locator): Promise<number> {
  const [text, background] = await target.evaluate((element) => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 1
    const context = canvas.getContext("2d", { willReadFrequently: true })!
    const paint = (color: string) => {
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      return `#${[...context.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`
    }
    const layers: string[] = []
    for (let node: Element | null = element; node; node = node.parentElement) layers.unshift(getComputedStyle(node).backgroundColor)
    let behind = paint("#fff")
    for (const layer of layers) behind = paint(layer)
    return [paint(getComputedStyle(element).color), behind]
  })
  return contrastRatio(text, background)
}

// ---- Bố cục ----

/** Tiêu đề của trang không nhảy cấp (h1 → h2 → h3), kể cả chân trang. `where`: nơi kiểm, hiện khi lỗi. */
export async function expectHeadingsInOrder(page: Page, where: string) {
  const levels = await page.getByRole("heading").evaluateAll((all) => all.map((element) => Number(element.tagName[1])))
  levels.forEach((level, index) => expect(level, `${where}: ${levels.join(" ")}`).toBeLessThanOrEqual((levels[index - 1] ?? 0) + 1))
}

/** Các trang có dãy "liên quan" trượt theo trang (`PagedSlider`, #221). */
export const RELATED_SLIDER_PAGES = ["/khoa-hoc", "/khoa-hoc/nghiep-vu-su-pham-hcm", `/blog/${blogPosts[0].slug}`, coursePath(STOPPED_COURSE_SLUG)]

/** Trang không rộng hơn khung nhìn `width` (không trượt ngang được). */
export async function expectNoHorizontalScroll(page: Page, width: number) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: `scrollWidth ở khung ${width}px` }).toBe(width)
}
