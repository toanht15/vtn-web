import { existsSync } from "node:fs"

import { eq, inArray } from "drizzle-orm"

import { formatCallbackFull } from "@/lib/admin/lead-callback"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import * as s from "@/lib/db/schema"

import { expect, test } from "./fixtures"
import { signInAdmin } from "./helpers"

// Hẹn gọi lại: gọi từ Tổng quan → hẹn giờ → Lead rời "Lead chờ gọi" → tới ngày hẹn thì hiện ở "Hẹn gọi lại hôm nay" → gọi
// theo hẹn thì xong lịch. Trang một Lead: dời, bỏ, Hoàn tác. Lead mới tự hiện khi trang đang mở, không cần tải lại.
// Khung 375px: e2e/admin-leads.mobile.spec.ts.

if (existsSync(".env")) process.loadEnvFile(".env")

const HOUR = 3_600_000
const stamp = Date.now().toString()

/** Ghi thẳng vào bảng, không qua `insertLead`: không sinh việc outbox (lead-email.spec chạy cùng lúc). */
async function addLead(db: Db, lead: { name: string; phone: string; receivedAt: Date; status?: string; callBackAt?: Date }) {
  const [row] = await db
    .insert(s.leads)
    .values({ course: "NVSP Mầm non", source: "Liên hệ", policyVersion: "2026-12-16", consentShownAt: lead.receivedAt, ...lead })
    .returning({ id: s.leads.id })
  return row.id
}

async function removeLeads(db: Db, ids: string[]) {
  if (!ids.length) return
  await db.delete(s.auditLog).where(inArray(s.auditLog.entityId, ids))
  await db.delete(s.leads).where(inArray(s.leads.id, ids))
}

test("Hẹn gọi lại từ Tổng quan → tới hẹn thì hiện lại → gọi xong thì xong lịch → dời, bỏ, Hoàn tác ở trang Lead", async ({ page }) => {
  test.setTimeout(60_000)
  const { db, close } = createDb(databaseUrlFromEnv())
  const name = `Hẹn E2E ${stamp.slice(-6)}`
  const phone = `05${stamp.slice(-8)}`
  const ids: string[] = []
  const callBackAt = async () => (await db.select({ at: s.leads.callBackAt }).from(s.leads).where(eq(s.leads.id, ids[0])))[0].at
  try {
    // Cũ hơn mọi Lead khác trong DB test, nên nằm trong 5 dòng của Tổng quan.
    ids.push(await addLead(db, { name, phone, receivedAt: new Date("2019-06-01T02:00:00Z") }))
    await page.goto("/admin")
    await signInAdmin(page)
    const waiting = page.getByRole("region", { name: "Lead mới chờ gọi" })
    const today = page.getByRole("region", { name: "Hẹn gọi lại hôm nay" })
    const dialog = page.getByRole("dialog", { name: "Hẹn gọi lại" })
    const result = (tile: typeof waiting) => tile.getByRole("group", { name: `Kết quả cuộc gọi cho ${name}` })
    const call = (tile: typeof waiting) =>
      expect(async () => {
        await tile.getByRole("link", { name: `Gọi ${name}` }).click({ timeout: 2000 })
        await expect(result(tile)).toBeVisible({ timeout: 2000 })
      }).toPass()

    // 1. Gọi → Hẹn gọi lại sáng mai: trạng thái và lịch lưu cùng một lần bấm, Lead rời danh sách chờ.
    await call(waiting)
    await result(waiting).getByRole("button", { name: "Hẹn gọi lại" }).click()
    await expect(dialog.getByRole("radio", { name: "Không liên lạc được" })).toBeChecked()
    await dialog.getByRole("radio", { name: "Đã liên hệ" }).check()
    await dialog.getByRole("button", { name: /^Sáng mai/ }).click()
    await expect(page.getByText("Đã đổi trạng thái thành Đã liên hệ. Hẹn gọi lại lúc 09:00 ngày mai.")).toBeVisible()
    await expect(waiting).not.toContainText(name)
    await expect(today.getByText(name)).toHaveCount(0) // hẹn ngày mai, hôm nay chưa hiện

    // 2. Ở danh sách: tab Hẹn gọi lại có Lead này kèm giờ hẹn.
    await page.goto(`/admin/lead?q=${phone}`)
    await page.getByRole("navigation", { name: "Lọc theo trạng thái" }).getByRole("link", { name: /^Hẹn gọi lại/ }).click()
    await expect(page).toHaveURL(/trang-thai=hen-goi-lai/)
    const row = page.getByRole("table").getByRole("row").filter({ hasText: name })
    await expect(row).toContainText("Hẹn 09:00 ngày mai")

    // 3. Tới ngày hẹn (đã quá giờ): hiện ở ô "Hẹn gọi lại hôm nay"; gọi, vẫn "Đã liên hệ" → xong lịch.
    const due = new Date(Date.now() - 400 * 24 * HOUR)
    await db.update(s.leads).set({ callBackAt: due }).where(eq(s.leads.id, ids[0]))
    await page.goto("/admin")
    await expect(today.getByRole("listitem").filter({ hasText: name })).toContainText("Tới hẹn")
    await call(today)
    await result(today).getByRole("button", { name: "Đã liên hệ" }).click()
    await expect(page.getByText(/^Đã xong lịch hẹn /)).toBeVisible()
    await expect(today.getByText(name)).toHaveCount(0)
    expect(await callBackAt()).toBeNull()

    // 4. Trang Lead: hẹn một giờ tự chọn (giờ đã qua thì báo tại ô), bỏ hẹn, Hoàn tác trả lại lịch.
    await page.goto(`/admin/lead/${ids[0]}`)
    const card = page.getByRole("region", { name: "Hẹn gọi lại" })
    await expect(card).toContainText("Chưa hẹn")
    await expect(async () => {
      await card.getByRole("button", { name: "Chọn giờ hẹn" }).click({ timeout: 2000 })
      await expect(dialog).toBeVisible({ timeout: 2000 })
    }).toPass()
    await expect(dialog.getByRole("radio")).toHaveCount(0) // trạng thái đã đi cùng lịch được, không hỏi lại
    await dialog.getByLabel("Giờ khác").fill("2020-01-01T08:00")
    await dialog.getByRole("button", { name: "Hẹn giờ này" }).click()
    await expect(dialog.getByRole("alert")).toContainText("Giờ này đã qua")
    const chosen = new Date(Date.now() + 10 * 24 * HOUR)
    const day = formatCallbackFull(chosen).slice(-10) // dd/MM/yyyy giờ Việt Nam
    await dialog.getByLabel("Giờ khác").fill(`${day.split("/").reverse().join("-")}T15:45`)
    await dialog.getByRole("button", { name: "Hẹn giờ này" }).click()
    await expect(card).toContainText("Hẹn 15:45")
    const history = page.getByRole("region", { name: "Lịch sử" })
    await expect(history).toContainText(`Hẹn gọi lại 15:45 ${day}`)
    await expect(history).toContainText(/Đã gọi theo hẹn .+, vẫn Đã liên hệ/)

    await card.getByRole("button", { name: "Bỏ hẹn" }).click()
    await expect(page.getByText(/^Đã bỏ hẹn gọi lại /)).toBeVisible()
    await expect(card).toContainText("Chưa hẹn")
    // Vừa hẹn xong lại bỏ: chỉ còn nút Hoàn tác của lần cuối.
    await expect(page.getByRole("button", { name: "Hoàn tác" })).toHaveCount(1)
    await page.getByRole("button", { name: "Hoàn tác" }).click()
    await expect(page.getByText("Đã trả lịch hẹn về như cũ.")).toBeVisible()
    await expect(card).toContainText("Hẹn 15:45")

    // 5. Đã đăng ký: xong việc, lịch bỏ theo.
    await page.getByRole("group", { name: "Trạng thái" }).getByRole("button", { name: "Đã đăng ký" }).click()
    await expect(card).toContainText("Chưa hẹn")
    expect(await callBackAt()).toBeNull()
  } finally {
    await removeLeads(db, ids)
    await close()
  }
})

test("Lead mới tự hiện khi màn Lead đang mở; hết phiên thì trang đứng yên", async ({ page }) => {
  test.setTimeout(60_000)
  const { db, close } = createDb(databaseUrlFromEnv())
  const name = `Tự hiện E2E ${stamp.slice(-6)}`
  const phone = `08${stamp.slice(-8)}`
  const ids: string[] = []
  // Người dùng quay lại tab: trang hỏi server ngay, không chờ hết một phút.
  const comeBack = () => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")))
  try {
    await page.goto("/admin")
    await signInAdmin(page)
    await expect(page.getByRole("heading", { level: 1, name: "Tổng quan" })).toBeVisible()
    await page.goto(`/admin/lead?q=${phone}`)
    await expect(page.getByText("Không có Lead nào khớp bộ lọc.")).toBeVisible()
    await page.evaluate(() => Object.assign(window, { sameDocument: true }))

    ids.push(await addLead(db, { name, phone, receivedAt: new Date() }))
    const row = page.getByRole("table").getByRole("row").filter({ hasText: name })
    await expect(async () => {
      await comeBack()
      await expect(row).toBeVisible({ timeout: 3000 })
    }).toPass()
    expect(await page.evaluate(() => "sameDocument" in window), "không phải do trang tải lại").toBe(true)
    const menu = page.getByRole("navigation", { name: "Trang quản trị" }).getByRole("link", { name: "Lead" })
    await expect(menu).toContainText(/\d+\+? Lead cần gọi/)

    // Hết phiên: trang đang mở không bị đẩy đi, dữ liệu trên màn còn nguyên.
    await page.context().clearCookies()
    expect((await page.request.get("/admin/lead/nhip", { maxRedirects: 0 })).status()).toBe(307)
    const asked = page.waitForRequest((request) => request.url().endsWith("/admin/lead/nhip"))
    await comeBack()
    await asked
    await page.waitForTimeout(1000) // đủ để một lần chuyển trang (nếu có) kịp xảy ra
    await expect(row).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`/admin/lead\\?q=${phone}$`))
  } finally {
    await removeLeads(db, ids)
    await close()
  }
})
