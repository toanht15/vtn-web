import { existsSync } from "node:fs"

import { inArray } from "drizzle-orm"

import { nextWaitingLead } from "@/lib/admin/leads"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import * as s from "@/lib/db/schema"

import { expect, test } from "./fixtures"
import { signInAdmin } from "./helpers"

// Màn Lead ở khung 375px: gọi và ghi kết quả bằng một tay (docs/admin-ui.md §9). Bấm Gọi → bảng "Cuộc gọi thế nào?"
// → chọn kết quả là lưu ngay → Hoàn tác; "Lead tiếp" dẫn sang Lead chờ lâu nhất. Trang không trượt ngang.

if (existsSync(".env")) process.loadEnvFile(".env")

test("khung 375px: từ danh sách bấm Gọi → ghi kết quả → Hoàn tác → trang Lead, Lead tiếp", async ({ page }) => {
  test.setTimeout(60_000)
  const { db, close } = createDb(databaseUrlFromEnv())
  const stamp = Date.now().toString()
  const phone = `07${stamp.slice(-8)}`
  const name = `Phạm E2E Gọi ${stamp.slice(-6)}`
  const ids: string[] = []
  // Ghi thẳng vào bảng, không qua `insertLead`: không sinh việc outbox, nên lead-email.spec chạy cùng lúc không gửi nhầm thư.
  const add = async (lead: { name: string; phone: string; hoursAgo: number }) => {
    const receivedAt = new Date(Date.now() - lead.hoursAgo * 3_600_000)
    const [row] = await db
      .insert(s.leads)
      .values({
        name: lead.name,
        phone: lead.phone,
        course: "NVSP Mầm non",
        source: "Liên hệ",
        receivedAt,
        policyVersion: "2026-12-16",
        consentShownAt: receivedAt,
      })
      .returning({ id: s.leads.id })
    ids.push(row.id)
  }
  const expectNoSideScroll = async () =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), "trang trượt ngang").toBeLessThanOrEqual(0)

  // Máy chạy test không có ứng dụng gọi: chặn việc mở `tel:`, phần xử lý của nút Gọi vẫn chạy.
  await page.addInitScript(() =>
    document.addEventListener("click", (event) => (event.target as Element).closest('a[href^="tel:"]') && event.preventDefault(), true),
  )

  try {
    await add({ name, phone, hoursAgo: 30 })
    await add({ name: `${name} (khách khác)`, phone: `03${stamp.slice(-8)}`, hoursAgo: 2 })

    await page.goto("/admin/lead")
    await signInAdmin(page)
    await expect(page.getByRole("heading", { level: 1, name: "Lead" })).toBeVisible()
    await page.getByRole("searchbox", { name: "Tìm theo tên hoặc SĐT" }).fill(phone)
    await page.getByRole("button", { name: "Lọc", exact: true }).click()

    // 1. Danh sách điện thoại thay cho bảng; mỗi Lead chỉ có một lần.
    const items = page.getByRole("list", { name: "Danh sách Lead" }).getByRole("listitem")
    await expect(items).toHaveCount(1)
    await expect(page.getByRole("table")).toHaveCount(0)
    await expect(items).toContainText("NVSP Mầm non")
    await expect(items).toContainText("Mới")
    await expect(items).toContainText("Chờ 1 ngày 6 giờ")
    await expectNoSideScroll()

    // 2. Gọi → bảng hỏi kết quả, còn nguyên khi trình duyệt tải lại trang trong lúc gọi.
    const call = items.getByRole("link", { name: `Gọi ${name}` })
    const result = page.getByRole("dialog", { name: "Cuộc gọi thế nào?" })
    await expect(call).toHaveAttribute("href", `tel:${phone}`)
    const startCall = () =>
      expect(async () => {
        await call.click({ timeout: 2000 })
        await expect(result).toBeVisible({ timeout: 2000 })
      }).toPass()
    await startCall()
    await page.reload()
    await expect(result).toContainText(name)
    await expectNoSideScroll()
    await result.getByRole("button", { name: "Không liên lạc được" }).click()
    await expect(page.getByText("Đã đổi trạng thái thành Không liên lạc được.")).toBeVisible()
    await expect(result).toBeHidden()
    await expect(items).toContainText("Không liên lạc được")
    await expect(items).not.toContainText("Chờ ")
    await expect(call).toHaveCount(0)

    // 3. Hoàn tác → lại là Lead Mới, gọi được tiếp.
    await page.getByRole("button", { name: "Hoàn tác" }).click()
    await expect(page.getByText("Đã trả về Mới.")).toBeVisible()
    await expect(items).toContainText("Chờ 1 ngày 6 giờ")

    // Hẹn gọi lại ngay trong bảng: hai chạm, Lead còn nút Gọi vì còn phải gọi tiếp.
    await startCall()
    await result.getByRole("button", { name: "Hẹn gọi lại" }).click()
    const schedule = page.getByRole("dialog", { name: "Hẹn gọi lại" })
    await expectNoSideScroll()
    await schedule.getByRole("button", { name: "Quay lại" }).click()
    await result.getByRole("button", { name: "Hẹn gọi lại" }).click()
    await schedule.getByRole("button", { name: /^Chiều mai/ }).click()
    await expect(items).toContainText("Không liên lạc được")
    await expect(items).toContainText("Hẹn 14:00 ngày mai")
    await expectNoSideScroll()

    // Khách gọi tới trước giờ hẹn: ghi "Đã liên hệ" thì lịch của ngày mai vẫn còn.
    await startCall()
    await result.getByRole("button", { name: "Đã liên hệ" }).click()
    await expect(items).toContainText("Đã liên hệ")
    await expect(items).toContainText("Hẹn 14:00 ngày mai")

    // 4. Trang Lead đã gọi: không còn nói "chưa ai gọi"; Trạng thái đứng trước Thông tin khách gửi.
    await items.getByRole("link", { name, exact: true }).click() // còn hẹn nên dòng vẫn có nút "Gọi …"
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible()
    const callBox = page.getByRole("region", { name: "Gọi khách" })
    await expect(callBox).toContainText(phone)
    await expect(callBox).not.toContainText("chưa ai gọi")
    await expect(page.getByRole("region", { name: "Lịch sử" })).toContainText("Đổi trạng thái: Không liên lạc được → Mới")
    const top = async (region: string) => (await page.getByRole("region", { name: region }).boundingBox())!.y
    expect(await top("Trạng thái")).toBeLessThan(await top("Thông tin khách gửi"))
    await expectNoSideScroll()

    // 5. Lead tiếp là Lead Mới chờ lâu nhất. Spec khác cũng thêm, bớt Lead cùng lúc nên đọc DB và trang lại tới khi khớp.
    await expect(async () => {
      const next = await nextWaitingLead(db, ids[0])
      await page.reload()
      await expect(page.getByRole("link", { name: `Lead tiếp: ${next!.name}`, exact: true })).toHaveAttribute("href", `/admin/lead/${next!.id}`, { timeout: 1000 })
    }).toPass()
  } finally {
    if (ids.length) {
      await db.delete(s.auditLog).where(inArray(s.auditLog.entityId, ids))
      await db.delete(s.leads).where(inArray(s.leads.id, ids))
    }
    await close()
  }
})
