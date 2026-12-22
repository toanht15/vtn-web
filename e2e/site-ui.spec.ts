import { BRAND_PALETTE, contrastRatio } from "@/lib/palette"

import { expect, test } from "./fixtures"
import { expectHeadingsInOrder, expectNoHorizontalScroll, RELATED_SLIDER_PAGES, siteFooter, siteSearch } from "./helpers"

// Chống tái phát các lỗi giao diện của lượt kiểm thử R1 (#211). Phần ở khung 375px: mobile.mobile.spec.ts.

// #221: 1250 là khung vừa đủ chỗ cho nội dung 1200px nhưng không đủ cho nút nhô ra ngoài.
for (const width of [768, 1250, 1280]) {
  test(`khung ${width}px: trang có dãy "liên quan" không trượt ngang`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of RELATED_SLIDER_PAGES) {
      await page.goto(path)
      await expectNoHorizontalScroll(page, width)
    }
  })
}

// #212: tab mới đã có sẵn một mục lịch sử (about:blank) nên không thể dựa vào history.length.
test('/gioi-thieu mở thẳng ở tab mới: "Trang trước" về Trang chủ', async ({ page }) => {
  await page.goto("/gioi-thieu")
  await page.getByRole("button", { name: "Trang trước" }).click()
  await expect(page).toHaveURL("/")
})

test('/gioi-thieu mở từ trang khác của site: "Trang trước" quay lại trang đó', async ({ page }) => {
  await page.goto("/lien-he")
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", { name: "Giới thiệu" }).click()
  await expect(page).toHaveURL("/gioi-thieu")
  await page.getByRole("button", { name: "Trang trước" }).click()
  await expect(page).toHaveURL("/lien-he")
})

// #225
test("/lop-hoc-thuc-te: mọi link có tên, tiêu đề không nhảy cấp ở cả ba tab", async ({ page }) => {
  await page.goto("/lop-hoc-thuc-te")
  await expect(page.getByRole("link", { name: "Ảnh mới 1:" })).toBeVisible()
  await expect(page.getByRole("link", { name: /^$/ })).toHaveCount(0)

  for (const tab of ["Bảng tin", "Thư viện ảnh", "Cảm nhận học viên"]) {
    await page.getByRole("tab", { name: tab }).click()
    await expect(page.getByRole("heading", { level: 2, name: tab })).toHaveCount(1)
    await expectHeadingsInOrder(page, tab)
  }
})

// #243
test("trang 404: tiêu đề không nhảy cấp", async ({ page }) => {
  for (const path of ["/khong-co-trang-nay", "/blog/khong-co-bai-nay", "/khoa-hoc/khong-co-khoa-nay"]) {
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("404")
    await expect(siteFooter(page).getByRole("heading", { name: "Về chúng tôi" })).toBeVisible()
    await expectHeadingsInOrder(page, path)
  }
})

// #227: vòng focus đặc, đủ 3:1 với thanh lime bên trong lẫn nền trang bên ngoài.
test("Ô tìm kiếm có vòng focus rõ khi nhận focus", async ({ page }) => {
  await page.goto("/khoa-hoc")
  await siteSearch(page).focus()
  const ring = await page.getByRole("search").evaluate((element) => {
    const style = getComputedStyle(element)
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), color: style.outlineColor }
  })
  expect(ring.style).toBe("solid")
  expect(ring.width).toBeGreaterThanOrEqual(2)
  const [r, g, b] = ring.color.match(/\d+/g)!.map(Number)
  const hex = `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`
  expect(contrastRatio(hex, BRAND_PALETTE.secondary)).toBeGreaterThanOrEqual(3)
  expect(contrastRatio(hex, BRAND_PALETTE.bg)).toBeGreaterThanOrEqual(3)
})

// #229: ảnh chỉ được tải ngay khi nằm trong màn hình đầu ở ít nhất một khung (điện thoại, máy tính bảng, website).
for (const path of ["/", "/khoa-hoc", "/khoa-hoc/nghiep-vu-su-pham-hcm", "/blog", RELATED_SLIDER_PAGES[2], "/lop-hoc-thuc-te", "/lien-he", "/gioi-thieu"]) {
  test(`${path}: ảnh dưới màn hình đầu có loading="lazy"`, async ({ page }) => {
    let below: string[] | null = null
    for (const [width, height] of [[375, 812], [768, 1024], [1280, 800]]) {
      await page.setViewportSize({ width, height })
      await page.goto(path)
      const here = await page.locator("img").evaluateAll((images) =>
        images.flatMap((image, index) => {
          const box = image.getBoundingClientRect()
          const inFirstScreen = box.height > 0 && box.top < window.innerHeight
          return (image as HTMLImageElement).loading === "lazy" || inFirstScreen ? [] : [`${index} ${image.getAttribute("src")}`]
        }),
      )
      below = below ? below.filter((item) => here.includes(item)) : here
    }
    expect(below).toEqual([])
  })
}
