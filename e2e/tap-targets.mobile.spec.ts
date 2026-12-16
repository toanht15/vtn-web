import type { Page } from "@playwright/test"

import { blogPosts, classJournal } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { chatDialog, consultDialog, siteFooter, siteSearch } from "./helpers"
import { smallTargets } from "./tap-targets"

// #159 · WCAG 2.2 Target Size: ở khung 375px mọi phần tử bấm được có vùng chạm ≥ 24×24px.
// Đo vùng bấm thật (tính cả pseudo-element nới vùng) — xem e2e/tap-targets.ts.

async function expectNoSmallTargets(page: Page, scope?: string) {
  await expect.poll(() => smallTargets(page, scope), { message: `Vùng chạm < 24px ở ${page.url()}` }).toEqual([])
}

const ROUTES = [
  "/",
  "/khoa-hoc",
  "/blog",
  `/blog/${blogPosts[0].slug}`,
  "/lop-hoc-thuc-te",
  `/lop-hoc-thuc-te/${classJournal[0].slug}`,
  "/lien-he",
  "/gioi-thieu",
  "/chinh-sach-bao-mat",
  "/dieu-khoan-su-dung",
]

for (const route of ROUTES) {
  test(`vùng chạm ≥ 24px: ${route}`, async ({ page }) => {
    await page.goto(route)
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeAttached()
    await expectNoSmallTargets(page)
  })
}

test("vùng chạm ≥ 24px: chấm phân trang và nút tìm kiếm", async ({ page }) => {
  await page.goto("/")
  // Các phần tử chính phải có mặt — để phép quét ở trên không "đạt" vì chẳng có gì để đo.
  await expect(siteSearch(page)).toBeVisible()
  await expect(page.getByRole("search").getByRole("button", { name: "Tìm kiếm" })).toBeVisible()
  await expect(page.getByRole("tab", { name: "Bước 2" })).toBeAttached()
  await expect(page.getByRole("tab", { name: "Trang 2" }).first()).toBeAttached()

  // Bấm cách tâm chấm 10px theo chiều dọc (ngoài hình 12px nhìn thấy) vẫn chọn được chấm đó.
  // Dùng chuột: với cảm ứng, Chrome tự "hút" cú chạm vào nút gần đó nên không kiểm được vùng chạm.
  // Thử lại vì ảnh tải muộn có thể làm chấm xê dịch, hoặc trang chưa hydrate.
  const dot = page.getByRole("tab", { name: "Bước 3" })
  await expect(async () => {
    await dot.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }))
    const box = (await dot.boundingBox())!
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2 + 10)
    await expect(dot).toHaveAttribute("aria-selected", "true", { timeout: 500 })
  }).toPass()
})

test("vùng chạm ≥ 24px: chân trang khi mở các mục thu gọn", async ({ page }) => {
  await page.goto("/lien-he")
  const footer = siteFooter(page)
  for (const name of ["Tư vấn hỗ trợ", "Hợp tác tuyển sinh", "Thông tin doanh nghiệp"]) {
    await footer.getByRole("button", { name }).click()
  }
  await expect(footer.getByRole("link", { name: /Phòng Đào tạo/ })).toBeVisible()
  await expectNoSmallTargets(page, "footer:has(.footer-grid)")
})

test("vùng chạm ≥ 24px: menu ngăn kéo, Popup tư vấn và Trợ lý", async ({ page }) => {
  await page.route("**/api/chat", (route) => route.fulfill({ json: { reply: "Xem [khoá học](/khoa-hoc)." } }))
  await page.goto("/")

  await page.getByRole("button", { name: "Mở menu điều hướng" }).click()
  await expect(page.getByRole("dialog", { name: "Menu điều hướng" })).toBeVisible()
  await expectNoSmallTargets(page, "[role='dialog']")

  await page.goto("/lien-he")
  await siteFooter(page).getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
  await expect(consultDialog(page)).toBeVisible()
  await expectNoSmallTargets(page, "[role='dialog']")

  await page.goto("/")
  await siteSearch(page).fill("học phí bao nhiêu vậy")
  await siteSearch(page).press("Enter")
  await expect(chatDialog(page)).toBeVisible()
  await expectNoSmallTargets(page, "[role='dialog']")
})
