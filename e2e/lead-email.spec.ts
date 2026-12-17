import { existsSync } from "node:fs"

import { and, eq, inArray } from "drizzle-orm"

import { createLeadEmailHandler, NEW_LEAD_EMAIL_SUBJECT } from "@/lib/admin/lead-email"
import { createMailer } from "@/lib/admin-kit/email/mailer"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import { insertLead, readLead } from "@/lib/db/leads"
import { createOutboxStore } from "@/lib/db/outbox"
import * as s from "@/lib/db/schema"
import { LEAD_EMAIL_TOPIC, leadEmailDedupeKey } from "@/lib/lead-email"
import { LEAD_SHEET_TOPIC } from "@/lib/lead-sheet"
import { submitLead } from "@/lib/lead-service"
import { runOutboxBatch } from "@/lib/outbox"

import { expect, test } from "./fixtures"
import { consultDialog, signInAdmin, siteFooter } from "./helpers"
import { MAILPIT_URL, waitForEmail } from "./mailpit"

// Email báo Lead mới cho Tư vấn viên (#170): khách gửi Popup "Nhận tư vấn ngay" → worker nền xử lý outbox → thư
// trong Mailpit, không lộ họ tên / SĐT đầy đủ, có link mở đúng trang Lead (sau khi đăng nhập). Cùng SĐT gửi lại
// ngay → Lead thứ hai không có thư (D19).
//
// Như e2e/admin-leads.spec.ts: /api/lead bị chặn ở tầng mạng, test thay Route Handler bằng `submitLead` +
// `insertLead` trên DB của server test. Worker không chạy trong E2E nên test chạy một lượt outbox như
// lib/db/scripts/worker.ts, gửi SMTP tới cùng Mailpit với server test (e2e/mailpit.ts).

if (existsSync(".env")) process.loadEnvFile(".env")

test("Lead mới → email báo Tư vấn viên trong Mailpit → link mở trang Lead; gửi lại trong 24 giờ → không thư thứ hai", async ({ page, baseURL }) => {
  test.setTimeout(60_000)
  const { db, close } = createDb(databaseUrlFromEnv())
  const stamp = Date.now().toString()
  const phone = `08${stamp.slice(-8)}`
  const name = `Trần E2E Email ${stamp.slice(-6)}`
  const counselor = `tuvan-${stamp}@vtn.test`
  const ids: string[] = []
  const since = new Date()

  const mailer = createMailer(
    { SMTP_HOST: "127.0.0.1", SMTP_PORT: process.env.MAILPIT_SMTP_PORT ?? "1025", EMAIL_FROM: "VTN E2E <e2e@vtn.test>" },
    { defaultFrom: "e2e@vtn.test" },
  )
  const runWorker = () =>
    runOutboxBatch({
      store: createOutboxStore(db),
      limit: 100,
      handlers: {
        [LEAD_EMAIL_TOPIC]: createLeadEmailHandler({
          loadLead: (id) => readLead(db, id),
          recipients: async () => [counselor],
          send: (message) => mailer.send(message),
          baseUrl: baseURL!,
        }),
      },
    })

  try {
    await page.route("**/api/lead", async (route) => {
      const result = await submitLead(route.request().postDataJSON(), {
        save: async (lead) => void ids.push(await insertLead(db, lead)),
        policyVersion: async () => "2026-12-16",
      })
      await route.fulfill({ status: result.ok ? 200 : 400, json: result })
    })

    // 1. Khách gửi Popup "Nhận tư vấn ngay" ở chân trang — hai lần, cùng SĐT.
    await page.goto("/")
    for (const attempt of [1, 2]) {
      await siteFooter(page).getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
      const dialog = consultDialog(page)
      await dialog.getByLabel("Họ và tên", { exact: true }).fill(attempt === 1 ? name : `${name} (lần 2)`)
      await dialog.getByLabel("Số điện thoại", { exact: true }).fill(phone)
      await dialog.getByLabel("Khoá học đăng ký", { exact: true }).fill("NVSP Mầm non")
      await dialog.getByRole("button", { name: "NHẬN TƯ VẤN NGAY" }).click()
      await expect(dialog.getByRole("status")).toContainText("Đã nhận!")
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()
    }
    expect(ids).toHaveLength(2)

    // Chỉ Lead đầu có việc email (D19: tối đa một email / SĐT / 24 giờ).
    const jobs = await db
      .select({ dedupeKey: s.outbox.dedupeKey })
      .from(s.outbox)
      .where(and(eq(s.outbox.topic, LEAD_EMAIL_TOPIC), inArray(s.outbox.dedupeKey, ids.map(leadEmailDedupeKey))))
    expect(jobs).toEqual([{ dedupeKey: leadEmailDedupeKey(ids[0]) }])

    // 2. Worker chạy một lượt → thư trong Mailpit.
    await expect(async () => {
      await runWorker()
      const [job] = await db.select({ status: s.outbox.status }).from(s.outbox).where(eq(s.outbox.dedupeKey, leadEmailDedupeKey(ids[0])))
      expect(job.status).toBe("done")
    }).toPass({ timeout: 15_000 })

    const message = await waitForEmail(counselor, NEW_LEAD_EMAIL_SUBJECT, { since })
    expect(message.Text).toContain("NVSP Mầm non")
    expect(message.Text).toContain("Trang chủ · Chân trang")
    expect(message.Text).toContain(`${phone.slice(0, 3)}****${phone.slice(-3)}`)
    for (const part of [message.Subject, message.Text, message.HTML]) {
      expect(part).not.toContain(name)
      expect(part).not.toContain(phone)
    }

    // 3. Link trong thư → đăng nhập → đúng trang Lead.
    const link = message.Text.match(/https?:\/\/\S+\/admin\/lead\/[0-9a-f-]{36}/)?.[0]
    expect(link).toBe(`${baseURL}/admin/lead/${ids[0]}`)
    await page.goto(link!)
    await expect(page).toHaveURL(/\/admin\/dang-nhap/)
    await signInAdmin(page)
    await expect(page).toHaveURL(new RegExp(`/admin/lead/${ids[0]}$`))
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible()
    await expect(page.getByRole("region", { name: "Thông tin khách gửi" })).toContainText(phone)

    // Thư chỉ có một: Lead thứ hai không sinh thư.
    await runWorker()
    const response = await fetch(`${MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(`to:"${counselor}"`)}`)
    expect(((await response.json()) as { messages_count: number }).messages_count).toBe(1)
  } finally {
    // Trả DB về như cũ: Lead của test và các việc outbox của chúng.
    if (ids.length) {
      const keys = ids.flatMap((id) => [`${LEAD_SHEET_TOPIC}:${id}`, leadEmailDedupeKey(id)])
      await db.delete(s.outbox).where(inArray(s.outbox.dedupeKey, keys))
      await db.delete(s.leads).where(inArray(s.leads.id, ids))
    }
    await close()
  }
})
