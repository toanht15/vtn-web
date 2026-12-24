import { existsSync, readFileSync } from "node:fs"

import { and, eq, gte, inArray, isNull } from "drizzle-orm"

import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { insertLead } from "@/lib/db/leads"
import * as s from "@/lib/db/schema"
import { leadEmailDedupeKey } from "@/lib/lead-email"
import { LEAD_SHEET_TOPIC } from "@/lib/lead-sheet"
import { type LeadRecord, submitLead } from "@/lib/lead-service"

import { expect, test } from "./fixtures"
import { consultDialog, signInAdmin, siteFooter } from "./helpers"

// Màn Lead (#171): khách gửi Popup "Nhận tư vấn ngay" trên site → Lead hiện trong Trang quản trị (nhóm theo SĐT,
// cảnh báo gửi lại trong 24 giờ, cột Sheet) → đổi trạng thái + ghi chú (Lịch sử) → Xuất CSV đúng bộ lọc (và vào
// Nhật ký hoạt động, #199) → gửi lại sang Sheet một Lead chép lỗi.
//
// /api/lead vẫn bị chặn ở tầng mạng như mọi E2E (e2e/fixtures.ts) — server test không gọi Cloudflare. Test thay
// Route Handler bằng đúng logic của nó: `submitLead` (validate, bằng chứng đồng ý) + `insertLead` (Lead + việc
// outbox trong một transaction) trên DB của server test. Chỉ bỏ Turnstile và rate-limit (đã có test riêng).

if (existsSync(".env")) process.loadEnvFile(".env")

/**
 * `insertLead`, bỏ việc email báo Lead ngay trong cùng transaction. lead-email.spec chạy song song và xử lý MỌI việc email
 * trong outbox: để lại thì Lead của spec này thành lá thư thứ hai mà spec kia khẳng định không có.
 */
const saveLead = (db: Db, lead: LeadRecord) =>
  db.transaction(async (tx) => {
    const id = await insertLead(tx as unknown as Db, lead)
    await tx.delete(s.outbox).where(eq(s.outbox.dedupeKey, leadEmailDedupeKey(id)))
    return id
  })

test("Lead: gửi form trên site → thấy trong admin → đổi trạng thái, ghi chú → Xuất CSV → gửi lại Sheet", async ({ page }) => {
  test.setTimeout(60_000)
  const { db, close } = createDb(databaseUrlFromEnv())
  const stamp = Date.now().toString()
  const phone = `09${stamp.slice(-8)}`
  const name = `Nguyễn E2E ${stamp.slice(-6)}`
  const ids: string[] = []
  const startedAt = new Date()

  try {
    await page.route("**/api/lead", async (route) => {
      const result = await submitLead(route.request().postDataJSON(), {
        save: async (lead) => void ids.push(await saveLead(db, lead)),
        policyVersion: async () => "2026-12-16",
      })
      await route.fulfill({ status: result.ok ? 200 : 400, json: result })
    })

    // 1. Khách gửi Popup "Nhận tư vấn ngay" ở chân trang.
    await page.goto("/")
    await siteFooter(page).getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
    const dialog = consultDialog(page)
    await dialog.getByLabel("Họ và tên", { exact: true }).fill(name)
    await dialog.getByLabel("Số điện thoại", { exact: true }).fill(phone)
    await dialog.getByLabel("Khoá học đăng ký", { exact: true }).fill("NVSP Mầm non")
    await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
    await expect(dialog.getByRole("status")).toContainText("Đã nhận!")
    expect(ids).toHaveLength(1)

    // Vài phút sau cùng số đó gửi thêm form "Gọi lại cho tôi" ở trang khoá (D19: một Lead riêng, có cảnh báo).
    const againName = `${name} (lần 2)`
    const receivedAt = new Date()
    ids.push(
      await saveLead(db, {
        name: againName,
        phone,
        course: "NVSP Mầm non",
        source: "Khoá học · Gọi lại cho tôi · NVSP Mầm non",
        receivedAt,
        policyVersion: "2026-12-16",
        consentShownAt: receivedAt,
      }),
    )

    // 2. Admin thấy cả hai, tìm theo SĐT.
    await page.goto("/admin")
    await signInAdmin(page)
    await page.getByRole("navigation", { name: "Trang quản trị" }).getByRole("link", { name: "Lead" }).click()
    await expect(page.getByRole("heading", { level: 1, name: "Lead" })).toBeVisible()
    await page.getByRole("searchbox", { name: "Tìm theo tên hoặc SĐT" }).fill(phone)
    await page.getByRole("button", { name: "Lọc", exact: true }).click()
    const rows = page.getByRole("table").getByRole("row")
    await expect(rows).toHaveCount(3) // tiêu đề + 2 Lead
    const first = rows.filter({ hasText: name }).filter({ hasNotText: "lần 2" })
    const again = rows.filter({ hasText: againName })
    await expect(first).toContainText("Trang chủ · Chân trang")
    await expect(first).toContainText("Mới")
    await expect(first).toContainText("Đang chờ") // worker không chạy trong E2E: việc chép Sheet nằm chờ
    await expect(first).toContainText("2 lần gửi")
    await expect(first).not.toContainText("Gửi lại trong 24 giờ")
    await expect(again).toContainText("Gửi lại trong 24 giờ")

    // 3. Mở Lead gửi từ site: đủ thông tin + bằng chứng đồng ý; đổi trạng thái, ghi chú.
    await first.getByRole("link", { name }).click()
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible()
    const info = page.getByRole("region", { name: "Thông tin khách gửi" })
    await expect(info).toContainText(phone)
    await expect(info).toContainText("NVSP Mầm non")
    await expect(info).toContainText("2026-12-16")
    await expect(page.getByRole("region", { name: "Cùng số điện thoại (1)" })).toContainText(againName)

    // Chọn trạng thái là lưu ngay. Bấm lại cho tới khi trang đã hydrate (trước đó nút chưa có xử lý).
    const status = (label: string) => page.getByRole("group", { name: "Trạng thái" }).getByRole("button", { name: label })
    await expect(async () => {
      await status("Đã liên hệ").click()
      await expect(page.getByText("Đã đổi trạng thái thành Đã liên hệ.")).toBeVisible({ timeout: 2000 })
    }).toPass()
    await expect(status("Đã liên hệ")).toHaveAttribute("aria-pressed", "true")

    // Hoàn tác trong thông báo trả về trạng thái cũ, rồi đổi lại; cả ba lần đều nằm trong Lịch sử.
    await page.getByRole("button", { name: "Hoàn tác" }).click()
    await expect(page.getByText("Đã trả về Mới.")).toBeVisible()
    await expect(status("Mới")).toHaveAttribute("aria-pressed", "true")
    await expect(page.getByRole("region", { name: "Lịch sử" })).toContainText("Đổi trạng thái: Đã liên hệ → Mới")
    await status("Đã liên hệ").click()
    await expect(status("Đã liên hệ")).toHaveAttribute("aria-pressed", "true")
    await expect(page.getByRole("region", { name: "Lịch sử" })).toContainText("Đổi trạng thái: Mới → Đã liên hệ")

    await page.getByLabel("Ghi chú của Tư vấn viên").fill("Đã gọi, hẹn chiều mai gọi lại")
    // Ghi chú gõ dở: rời trang thì hỏi trước, chọn ở lại thì chữ còn nguyên.
    await page.getByRole("link", { name: /^Lead tiếp: / }).click()
    const leave = page.getByRole("dialog", { name: "Ghi chú chưa lưu" })
    await leave.getByRole("button", { name: "Ở lại" }).click()
    await expect(page.getByLabel("Ghi chú của Tư vấn viên")).toHaveValue("Đã gọi, hẹn chiều mai gọi lại")
    await page.getByRole("button", { name: "Lưu ghi chú" }).click()
    await expect(page.getByText("Đã lưu ghi chú.")).toBeVisible()
    const history = page.getByRole("region", { name: "Lịch sử" })
    await expect(history).toContainText("Sửa ghi chú: “Đã gọi, hẹn chiều mai gọi lại”")
    await expect(history).toContainText("Đổi trạng thái: Mới → Đã liên hệ")
    await expect(history).toContainText("Quản trị E2E")

    // Lead tiếp: Lead lần 2 còn Mới nên luôn có một Lead đang chờ để dẫn sang.
    await expect(page.getByRole("link", { name: /^Lead tiếp: / })).toBeVisible()

    // 4. Danh sách: tab Đã liên hệ (giữ ô tìm) chỉ còn Lead này; Xuất CSV đúng bộ lọc đó.
    await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Lead" }).click()
    await page.getByRole("searchbox", { name: "Tìm theo tên hoặc SĐT" }).fill(phone)
    await page.getByRole("button", { name: "Lọc", exact: true }).click()
    await page.getByRole("navigation", { name: "Lọc theo trạng thái" }).getByRole("link", { name: /^Đã liên hệ/ }).click()
    await expect(rows).toHaveCount(2)
    await expect(rows.nth(1)).toContainText(name)

    const downloading = page.waitForEvent("download")
    await page.getByRole("link", { name: "Xuất CSV" }).click()
    const download = await downloading
    expect(download.suggestedFilename()).toMatch(/^lead-\d{4}-\d{2}-\d{2}\.csv$/)
    const csv = readFileSync((await download.path())!, "utf8")
    expect(csv.charCodeAt(0)).toBe(0xfeff) // BOM: Excel mở đúng tiếng Việt
    const lines = csv.slice(1).trimEnd().split("\r\n")
    expect(lines).toHaveLength(2)
    expect(lines[0]).toContain('"Họ tên","Số điện thoại"')
    expect(lines[1]).toContain(`"${name}","${phone}","2"`)
    expect(lines[1]).toContain('"Đã liên hệ","Đã gọi, hẹn chiều mai gọi lại"')

    // Lần xuất vừa rồi vào Nhật ký hoạt động (#199): người xuất, bộ lọc — chuỗi tìm (SĐT) không được ghi —, số Lead.
    await page.goto("/admin/nhat-ky-hoat-dong?loai=lead")
    const exported = page.getByRole("row").filter({ hasText: "Xuất CSV Lead (1 dòng)" }).first()
    await expect(exported).toContainText("Quản trị E2E")
    await expect(exported).toContainText("Trạng thái: Đã liên hệ; Có tìm theo từ khoá")
    await expect(exported).not.toContainText(phone)
    await expect(exported.getByRole("link")).toHaveCount(0)

    // 5. Lead chép sang Sheet lỗi (hết lượt thử) → Gửi lại → về hàng chờ.
    await db
      .update(s.outbox)
      .set({ status: "dead", attempts: 12, lastError: "Apps Script trả HTTP 500" })
      .where(inArray(s.outbox.dedupeKey, [`${LEAD_SHEET_TOPIC}:${ids[1]}`]))
    await page.goto(`/admin/lead/${ids[1]}`)
    const sheet = page.getByRole("region", { name: "Chép sang Google Sheet" })
    await expect(sheet).toContainText("Lỗi")
    await expect(sheet).toContainText("Apps Script trả HTTP 500")
    await sheet.getByRole("button", { name: "Gửi lại sang Sheet" }).click()
    await expect(page.getByText("Đã đưa Lead vào hàng chờ chép sang Sheet.")).toBeVisible()
    await expect(sheet).toContainText("Đang chờ")
    await expect(sheet.getByRole("button", { name: "Gửi lại sang Sheet" })).toHaveCount(0)
  } finally {
    // Trả DB về như cũ: Lead của test, việc outbox và dòng nhật ký của chúng.
    await db
      .delete(s.auditLog)
      .where(and(eq(s.auditLog.action, "export"), isNull(s.auditLog.entityId), gte(s.auditLog.at, startedAt)))
    if (ids.length) {
      await db.delete(s.auditLog).where(inArray(s.auditLog.entityId, ids))
      const keys = ids.map((id) => `${LEAD_SHEET_TOPIC}:${id}`)
      await db.delete(s.outbox).where(inArray(s.outbox.dedupeKey, keys))
      await db.delete(s.leads).where(inArray(s.leads.id, ids))
    }
    await close()
  }
})

test("Lead: chưa đăng nhập thì không mở được danh sách, không Xuất CSV được", async ({ page }) => {
  const response = await page.request.get("/admin/lead/xuat-csv", { maxRedirects: 0 })
  expect(response.status()).toBeGreaterThanOrEqual(300)
  expect(response.status()).toBeLessThan(400)
  expect(response.headers()["location"]).toContain("/admin/dang-nhap")
  await page.goto("/admin/lead")
  await expect(page).toHaveURL(/\/admin\/dang-nhap/)
})
