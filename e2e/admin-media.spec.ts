import { existsSync } from "node:fs"

import { and, eq } from "drizzle-orm"
import sharp from "sharp"

import { processErrorMessage } from "@/lib/admin-kit/media/limits"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import * as s from "@/lib/db/schema"
import { categories } from "@/lib/site-data"

import { expect, test } from "./fixtures"
import { signInAdmin } from "./helpers"

// Thư viện ảnh (#162): upload → thấy trong lưới (có cảnh báo sai tỉ lệ) → ảnh phục vụ qua /media/<khoá> →
// ảnh đang được dùng không xoá được, nói rõ dùng ở đâu → bỏ dùng thì xoá được, URL ảnh hết.
// Chưa có màn nào chọn ảnh (Banner #166, Khoá học #164…): "đang được dùng" được ghi thẳng vào bảng
// media_usages, đúng như writePublished của các màn đó sẽ làm (setMediaUsages).

const category = categories.find((c) => c.id === "van-thu-luu-tru")!

if (existsSync(".env")) process.loadEnvFile(".env")

test("Thư viện ảnh: upload, tìm, cảnh báo tỉ lệ, chặn xoá ảnh đang dùng", async ({ page }) => {
  test.setTimeout(60_000)
  const filename = `e2e-headbanner-${Date.now()}.png`
  const png = await sharp({ create: { width: 1920, height: 720, channels: 3, background: { r: 82, g: 70, b: 242 } } }).png().toBuffer()

  await page.goto("/admin")
  await signInAdmin(page)
  await page.getByRole("navigation", { name: "Trang quản trị" }).getByRole("link", { name: "Thư viện ảnh" }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Thư viện ảnh" })).toBeVisible()

  // File không phải ảnh (đổi đuôi .jpg cũng vậy) bị từ chối, nói rõ tại chỗ.
  await page.getByLabel("Chọn ảnh để tải lên").setInputFiles({ name: "khong-phai-anh.jpg", mimeType: "image/jpeg", buffer: Buffer.from("MZ not an image") })
  await expect(page.getByRole("alert").filter({ hasText: "Không tải lên được" })).toContainText(
    `khong-phai-anh.jpg: ${processErrorMessage("not-image")}`,
  )

  await page.getByLabel("Chọn ảnh để tải lên").setInputFiles({ name: filename, mimeType: "image/png", buffer: png })
  await expect(page.getByText("Đã tải lên 1 ảnh.")).toBeVisible()

  // Tìm theo tên file; kiểm tra theo cỡ ảnh vuông → ảnh 1920 × 720 bị đánh dấu sai tỉ lệ.
  await page.getByRole("searchbox", { name: "Tìm theo tên file hoặc alt" }).fill(filename)
  await page.getByRole("searchbox", { name: "Tìm theo tên file hoặc alt" }).press("Enter")
  await page.getByLabel("Kiểm tra cỡ ảnh cho").selectOption({ label: "Ảnh vuông / banner điện thoại · 1080 × 1080" })
  const card = page.getByRole("list", { name: "Ảnh trong thư viện" }).getByRole("link", { name: new RegExp(filename) })
  await expect(card).toHaveCount(1)
  await expect(card).toContainText("1920 × 720")
  await expect(card).toContainText("Sai tỉ lệ")
  await expect(card).toContainText("Chưa dùng ở đâu")

  // Tab lọc cộng dồn với ô tìm và cỡ kiểm tra.
  const tabs = page.getByRole("navigation", { name: "Lọc ảnh" })
  for (const tab of ["Thiếu mô tả", "Chưa dùng"]) {
    await tabs.getByRole("link", { name: tab }).click()
    await expect(tabs.getByRole("link", { name: tab })).toHaveAttribute("aria-current", "page")
    await expect(tabs.getByRole("link", { name: tab })).toContainText("1")
    await expect(card).toContainText("Thiếu mô tả · Sai tỉ lệ")
  }

  // Trang chi tiết: các biến thể phục vụ qua đường dẫn ổn định.
  await card.click()
  await expect(page.getByRole("heading", { level: 1, name: filename })).toBeVisible()
  const mediaId = page.url().split("/").pop()!
  const avif = await page.request.get(`/media/${mediaId}/1920w.avif`)
  expect(avif.status()).toBe(200)
  expect(avif.headers()["content-type"]).toBe("image/avif")
  expect(avif.headers()["cache-control"]).toContain("immutable")
  await expect(page.locator("picture img")).toHaveJSProperty("complete", true)
  expect(await page.locator("picture img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)

  // Alt mặc định.
  await page.getByLabel("Alt mặc định").fill("Ảnh E2E Thư viện ảnh")
  await page.getByRole("button", { name: "Lưu alt" }).click()
  await expect(page.getByText("Đã lưu alt mặc định.")).toBeVisible()

  // Một Danh mục "dùng" ảnh này → xoá bị chặn, liệt kê nơi dùng kèm link.
  const { db, close } = createDb(databaseUrlFromEnv())
  try {
    const [row] = await db.select({ id: s.categories.id }).from(s.categories).where(eq(s.categories.slug, category.id))
    await db.insert(s.mediaUsages).values({ mediaId, entityType: "category", entityId: row.id, field: "image" })
    await page.reload()
    const usages = page.getByRole("region", { name: "Đang dùng ở" })
    await expect(usages.getByRole("link", { name: new RegExp(`Danh mục “${category.label}”`) })).toHaveAttribute("href", `/admin/danh-muc/${row.id}`)

    await page.getByRole("button", { name: "Xoá ảnh" }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Xoá ảnh" }).click()
    const blocked = page.getByRole("alert").filter({ hasText: "Ảnh đang được dùng ở 1 nơi" })
    await expect(blocked.getByRole("link", { name: new RegExp(category.label) })).toBeVisible()
    expect((await page.request.get(`/media/${mediaId}/480w.webp`)).status()).toBe(200)

    // Bỏ dùng → xoá được, file cũng mất.
    await db.delete(s.mediaUsages).where(and(eq(s.mediaUsages.mediaId, mediaId), eq(s.mediaUsages.entityId, row.id)))
    await page.getByRole("button", { name: "Xoá ảnh" }).first().click()
    await page.getByRole("dialog").getByRole("button", { name: "Xoá ảnh" }).click()
    await expect(page.getByText("Đã xoá ảnh.")).toBeVisible()
    await expect(page.getByRole("heading", { level: 1, name: "Thư viện ảnh" })).toBeVisible()
    expect((await page.request.get(`/media/${mediaId}/480w.webp`)).status()).toBe(404)
  } finally {
    await db.delete(s.mediaUsages).where(eq(s.mediaUsages.mediaId, mediaId))
    await close()
  }
})
