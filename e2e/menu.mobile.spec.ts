import type { Page } from "@playwright/test"

import { expect, test } from "./fixtures"

// Chạy ở project "mobile-375": menu ngăn kéo đóng rồi thì trang phải cuộn lại được.

const menuDialog = (page: Page) => page.getByRole("dialog", { name: "Menu điều hướng" })

/** Vuốt lên bằng cử chỉ chạm thật (CDP): `mouse.wheel` không đáng tin ở khung giả lập điện thoại. */
async function swipeUp(page: Page) {
  const client = await page.context().newCDPSession(page)
  await client.send("Input.synthesizeScrollGesture", { x: 180, y: 500, yDistance: -350, gestureSourceType: "touch" })
  await client.detach()
}

const scrollY = (page: Page) => page.evaluate(() => window.scrollY)

async function openMenu(page: Page) {
  await page.getByRole("button", { name: "Mở menu điều hướng" }).click()
  await expect(menuDialog(page)).toBeVisible()
}

async function expectPageScrolls(page: Page) {
  const before = await scrollY(page)
  await swipeUp(page)
  await expect.poll(() => scrollY(page), { message: "trang phải cuộn được" }).toBeGreaterThan(before)
}

test("khung 375px: menu đang mở thì trang phía sau không cuộn; đóng bằng nút X → trang cuộn được, kể cả lần mở thứ hai", async ({ page }) => {
  await page.goto("/")
  for (let round = 1; round <= 2; round++) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }))
    await openMenu(page)
    await swipeUp(page)
    expect(await scrollY(page), `lần ${round}: trang phía sau menu`).toBe(0)

    await menuDialog(page).getByRole("button", { name: "Đóng menu" }).click()
    await expect(menuDialog(page)).toHaveCount(0)
    await expectPageScrolls(page)
  }
})

test("khung 375px: chọn một mục trong menu → trang mới cuộn được", async ({ page }) => {
  await page.goto("/")
  await openMenu(page)
  await menuDialog(page).getByRole("link", { name: "Khoá học", exact: true }).click()

  await expect(page).toHaveURL("/khoa-hoc")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Danh mục khoá học")
  await expect(menuDialog(page)).toHaveCount(0)
  await expectPageScrolls(page)
})
