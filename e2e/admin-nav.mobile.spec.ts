import { ADMIN_NAV, phoneNavFor } from "@/lib/admin/nav"
import { ROLES } from "@/lib/admin/roles"

import { createE2eAccount } from "./admin-account"
import { expect, test } from "./fixtures"
import { expectNoHorizontalScroll, signInAs } from "./helpers"

// Thanh dưới đáy ở điện thoại (docs/admin-ui.md §1): ba khu hay dùng của vai trò đó + bảng "Thêm" có mọi khu còn lại,
// màu giao diện, Đăng xuất. Hợp của hai chỗ phải đủ mọi khu người đó được vào, không thừa khu bị cấm.

for (const role of ROLES) {
  test(`thanh dưới đáy của vai trò ${role}: đủ khu, mở được khu trong bảng Thêm, đăng xuất được`, async ({ page }) => {
    const { tabs, more } = phoneNavFor(role)
    const account = await createE2eAccount(`nav-${role}`, role)
    await page.goto("/admin")
    await signInAs(page, account.email, account.password)
    await expect(page.getByRole("heading", { level: 1, name: "Tổng quan" })).toBeVisible()

    const bar = page.getByRole("navigation", { name: "Menu chính" })
    for (const item of tabs) await expect(bar.getByRole("link", { name: new RegExp(`${item.label}$`) })).toHaveAttribute("href", item.href)
    await expect(bar.getByRole("link")).toHaveCount(tabs.length)
    await expect(bar.getByRole("link", { name: "Tổng quan" })).toHaveAttribute("aria-current", "page")
    // Menu trái của máy tính không chiếm chỗ, cũng không đọc lên lần nữa.
    await expect(page.getByRole("navigation", { name: "Trang quản trị" })).toBeHidden()

    const sheet = page.getByRole("dialog", { name: "Thêm" })
    const openSheet = async () => {
      await expect(async () => {
        await bar.getByRole("button", { name: "Thêm" }).click({ timeout: 1000 })
        await expect(sheet).toBeVisible({ timeout: 1000 })
      }).toPass()
    }
    await openSheet()
    for (const item of more) await expect(sheet.getByRole("link", { name: item.label })).toHaveAttribute("href", item.href)
    await expect(sheet.getByRole("link")).toHaveCount(more.length)
    const forbidden = ADMIN_NAV.flatMap((group) => group.items).filter((item) => ![...tabs, ...more].some((seen) => seen.href === item.href))
    if (role !== "admin") expect(forbidden.length).toBeGreaterThan(0)
    await expect(sheet.getByRole("group", { name: "Màu giao diện" })).toBeVisible()

    // Bấm một khu trong bảng: sang trang đó, bảng tự đóng, trang vừa màn 375px.
    const target = more.find((item) => item.icon === "blog-posts") ?? more[0]
    await sheet.getByRole("link", { name: target.label }).click()
    await expect(page).toHaveURL(new RegExp(`${target.href}$`))
    await expect(sheet).toBeHidden()
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expectNoHorizontalScroll(page, 375)

    await openSheet()
    await sheet.getByRole("button", { name: "Đăng xuất" }).click()
    await expect(page.getByRole("heading", { name: "Đăng nhập Trang quản trị" })).toBeVisible()
  })
}
