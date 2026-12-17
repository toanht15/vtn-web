// Chạy bằng `pnpm test:db` trên Postgres thật (xem vitest.db.config.ts, docs/db.md).
// Email báo Lead mới (#170): việc `lead.email` ghi cùng transaction với Lead, tối đa một email / SĐT / 24 giờ
// (D19), gửi qua outbox (lỗi → thử lại, không mất), người nhận từ env hoặc người dùng có quyền Lead.
import { randomBytes } from "node:crypto"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import type { EmailMessage } from "@/lib/admin-kit/email/mailer"
import { createDb, databaseUrlFromEnv, type Db } from "@/lib/db/client"
import { insertLead, readLead } from "@/lib/db/leads"
import { runMigrations } from "@/lib/db/migrate"
import { createOutboxStore } from "@/lib/db/outbox"
import * as s from "@/lib/db/schema"
import { LEAD_EMAIL_TOPIC, LEAD_EMAIL_WINDOW_MS, leadEmailDedupeKey } from "@/lib/lead-email"
import { LEAD_SHEET_TOPIC } from "@/lib/lead-sheet"
import { runOutboxBatch } from "@/lib/outbox"

import { createLeadEmailHandler, leadEmailRecipients, leadManagerEmails } from "./lead-email"

const serverUrl = process.env.TEST_DATABASE_URL || databaseUrlFromEnv()
const testDbName = `vtn_test_${randomBytes(4).toString("hex")}`

let admin: postgres.Sql
let db: Db
let close: () => Promise<void>

beforeAll(async () => {
  admin = postgres(serverUrl, { onnotice: () => {} })
  await admin.unsafe(`CREATE DATABASE ${testDbName}`)
  const url = new URL(serverUrl)
  url.pathname = `/${testDbName}`
  ;({ db, close } = createDb(url.toString()))
  await runMigrations(db)
})

afterAll(async () => {
  await close?.()
  await admin?.unsafe(`DROP DATABASE IF EXISTS ${testDbName} WITH (FORCE)`)
  await admin?.end()
})

beforeEach(async () => {
  await db.delete(s.outbox)
  await db.delete(s.leads)
  await db.delete(s.users)
})

const t0 = new Date("2026-12-16T09:00:00.000Z")
const hours = (n: number) => new Date(t0.getTime() + n * 3_600_000)
const quiet = { warn: () => {}, error: () => {} }

function lead(phone: string, receivedAt: Date) {
  return {
    name: "Nguyễn Văn An",
    phone,
    course: "NVSP Mầm non",
    source: "Trang chủ · Chân trang",
    receivedAt,
    policyVersion: "2026-12-16",
    consentShownAt: receivedAt,
  }
}

const emailJobs = () => db.select().from(s.outbox).where(eq(s.outbox.topic, LEAD_EMAIL_TOPIC))

/** Như worker (lib/db/scripts/worker.ts), chỉ topic email, với mailer giả. */
function emailWorker(send: (message: EmailMessage) => Promise<void>, recipients = async () => ["tuvan@vtn.vn"]) {
  const handler = createLeadEmailHandler({ loadLead: (id) => readLead(db, id), recipients, send, baseUrl: "https://vtn.example" })
  return (now: Date) =>
    runOutboxBatch({ store: createOutboxStore(db), handlers: { [LEAD_EMAIL_TOPIC]: handler }, now: () => now, random: () => 0, log: quiet })
}

describe("việc lead.email ghi cùng Lead (#170)", () => {
  it("Lead mới → một việc email (cạnh việc chép Sheet), cùng transaction", async () => {
    const id = await insertLead(db, lead("0382602840", t0))

    const jobs = await db.select().from(s.outbox)
    expect(jobs.map((job) => job.topic).sort()).toEqual([LEAD_EMAIL_TOPIC, LEAD_SHEET_TOPIC])
    expect(await emailJobs()).toEqual([
      expect.objectContaining({ payload: { leadId: id }, dedupeKey: leadEmailDedupeKey(id), status: "pending", runAt: t0 }),
    ])
  })

  it("cùng SĐT gửi lại trong 24 giờ → Lead riêng, không có email thứ hai; SĐT khác vẫn được báo", async () => {
    await insertLead(db, lead("0382602840", t0))
    await insertLead(db, lead("0382602840", hours(1)))
    await insertLead(db, lead("0382602840", hours(23.9)))
    await insertLead(db, lead("0912345678", hours(2)))

    expect(await db.$count(s.leads)).toBe(4)
    expect(await db.$count(s.outbox, eq(s.outbox.topic, LEAD_SHEET_TOPIC))).toBe(4)
    const jobs = await emailJobs()
    expect(jobs).toHaveLength(2)
  })

  it("24 giờ tính từ lần đã báo, không từ lần gửi gần nhất", async () => {
    await insertLead(db, lead("0382602840", t0)) // báo
    await insertLead(db, lead("0382602840", hours(10))) // không báo
    await insertLead(db, lead("0382602840", new Date(t0.getTime() + LEAD_EMAIL_WINDOW_MS))) // đủ 24 giờ → báo
    await insertLead(db, lead("0382602840", hours(30))) // 6 giờ sau lần báo thứ hai → không

    const jobs = await emailJobs()
    const times = await Promise.all(jobs.map(async (job) => (await readLead(db, (job.payload as { leadId: string }).leadId))!.receivedAt))
    expect(times.sort((a, b) => a.getTime() - b.getTime())).toEqual([t0, hours(24)])
  })

  it("nhiều form cùng SĐT gửi cùng lúc → chỉ một email (khoá theo SĐT)", async () => {
    await Promise.all(Array.from({ length: 6 }, (_, i) => insertLead(db, lead("0382602840", new Date(t0.getTime() + i * 1000)))))

    expect(await db.$count(s.leads)).toBe(6)
    expect(await emailJobs()).toHaveLength(1)
  })
})

describe("worker gửi email báo Lead qua outbox", () => {
  it("gửi một lần, có link sang trang Lead; lượt sau không gửi lại", async () => {
    const id = await insertLead(db, lead("0382602840", t0))
    const send = vi.fn(async (message: EmailMessage) => void message)
    const run = emailWorker(send)

    expect(await run(t0)).toMatchObject({ claimed: 1, done: 1 })
    expect(await run(hours(1))).toMatchObject({ claimed: 0 })
    expect(send).toHaveBeenCalledOnce()
    expect(send.mock.calls[0][0]).toMatchObject({ to: ["tuvan@vtn.vn"] })
    expect(send.mock.calls[0][0].text).toContain(`https://vtn.example/admin/lead/${id}`)
    const [job] = await emailJobs()
    expect(job).toMatchObject({ status: "done", attempts: 1, lastError: null })
  })

  it("gửi lỗi → thử lại theo backoff tới khi được, không mất; last_error không chứa địa chỉ", async () => {
    await insertLead(db, lead("0382602840", t0))
    let up = false
    const send = vi.fn(async () => {
      if (!up) throw Object.assign(new Error("Greeting never received <tuvan@vtn.vn>"), { code: "ETIMEDOUT" })
    })
    const run = emailWorker(send)

    expect(await run(t0)).toMatchObject({ retried: 1 })
    let [job] = await emailJobs()
    expect(job).toMatchObject({ status: "pending", attempts: 1, lastError: "Gửi email báo Lead lỗi (ETIMEDOUT)" })
    expect(job.runAt).toEqual(new Date(t0.getTime() + 30_000))

    up = true
    expect(await run(new Date(t0.getTime() + 30_000))).toMatchObject({ done: 1 })
    ;[job] = await emailJobs()
    expect(job).toMatchObject({ status: "done", attempts: 2 })
    expect(send).toHaveBeenCalledTimes(2)
  })

  it("chưa có người nhận → việc nằm chờ thử lại", async () => {
    await insertLead(db, lead("0382602840", t0))
    const send = vi.fn(async () => {})

    expect(await emailWorker(send, async () => [])(t0)).toMatchObject({ retried: 1 })
    expect(send).not.toHaveBeenCalled()
    const [job] = await emailJobs()
    expect(job.status).toBe("pending")
  })
})

describe("người nhận email báo Lead", () => {
  async function user(email: string, role: "admin" | "editor", { password = true, locked = false } = {}) {
    const [row] = await db
      .insert(s.users)
      .values({ name: email, email, role, lockedAt: locked ? t0 : null })
      .returning()
    if (password) await db.insert(s.accounts).values({ accountId: row.id, providerId: "credential", userId: row.id, password: "hash" })
  }

  it("người dùng có quyền Lead, dùng được (chưa khoá, đã đặt mật khẩu)", async () => {
    await user("admin@vtn.vn", "admin")
    await user("bientap@vtn.vn", "editor")
    await user("moi@vtn.vn", "editor", { password: false })
    await user("khoa@vtn.vn", "editor", { locked: true })

    expect(await leadManagerEmails(db)).toEqual(["admin@vtn.vn", "bientap@vtn.vn"])
    expect(await leadEmailRecipients(db, {})).toEqual(["admin@vtn.vn", "bientap@vtn.vn"])
  })

  it("LEAD_NOTIFY_EMAILS đặt → chỉ gửi danh sách đó", async () => {
    await user("admin@vtn.vn", "admin")
    expect(await leadEmailRecipients(db, { LEAD_NOTIFY_EMAILS: "tuvan@vtn.vn, lan@vtn.vn" })).toEqual(["tuvan@vtn.vn", "lan@vtn.vn"])
  })
})
