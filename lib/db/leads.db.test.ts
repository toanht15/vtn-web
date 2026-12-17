// Chạy bằng `pnpm test:db` trên Postgres thật (xem vitest.db.config.ts, docs/db.md).
import { randomBytes } from "node:crypto"

import { eq } from "drizzle-orm"
import postgres from "postgres"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { createLeadSheetHandler, LEAD_SHEET_TOPIC, type SheetPayload } from "@/lib/lead-sheet"
import { submitLead } from "@/lib/lead-service"
import { OUTBOX_LEASE_MS, OUTBOX_MAX_ATTEMPTS, runOutboxBatch } from "@/lib/outbox"

import { createDb, databaseUrlFromEnv, type Db } from "./client"
import { insertLead, readLead } from "./leads"
import { runMigrations } from "./migrate"
import { createOutboxStore, enqueueOutbox } from "./outbox"
import { leads, outbox } from "./schema"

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
  await db.delete(outbox)
  await db.delete(leads)
})

const t0 = new Date("2026-12-16T09:00:00.000Z")
const quiet = { warn: () => {}, error: () => {} }
const form = { name: "Nguyễn Văn An", phone: "0382602840", source: "Trang chủ · Chân trang", website: "" }
const record = {
  name: "Nguyễn Văn An",
  phone: "0382602840",
  source: "Trang chủ · Chân trang",
  receivedAt: t0,
  policyVersion: "2026-12-16",
  consentShownAt: new Date(t0.getTime() - 60_000),
}

/** Việc chép Sheet (mỗi Lead còn có thể có việc email `lead.email`, #170 — lib/admin/lead-email.db.test.ts). */
const sheetJobs = () => db.select().from(outbox).where(eq(outbox.topic, LEAD_SHEET_TOPIC))

/** Như /api/lead (app/api/lead/route.ts), nhưng trên DB test. */
const submit = (body: unknown) =>
  submitLead(body, { save: async (lead) => void (await insertLead(db, lead)), policyVersion: async () => "2026-12-16", now: () => t0 })

/** Như worker (lib/db/scripts/worker.ts) với Apps Script giả. */
function sheetWorker(post: (url: string, payload: SheetPayload) => Promise<boolean>) {
  const handler = createLeadSheetHandler({ endpoint: "https://script.example/exec", secret: "s3cret", loadLead: (id) => readLead(db, id), post })
  return (now: Date) => runOutboxBatch({ store: createOutboxStore(db), handlers: { [LEAD_SHEET_TOPIC]: handler }, now: () => now, random: () => 0, log: quiet })
}

describe("bảng leads + outbox (#157, ADR-0010)", () => {
  it("gửi form → một dòng leads (đủ bằng chứng đồng ý, trạng thái mặc định) + một dòng outbox chép Sheet", async () => {
    const result = await submit({ ...form, email: "an@vtn.vn", consentShownAt: "2026-12-16T08:55:00.000Z" })

    expect(result).toEqual({ ok: true })
    const [lead] = await db.select().from(leads)
    expect(lead).toMatchObject({
      name: "Nguyễn Văn An",
      phone: "0382602840",
      email: "an@vtn.vn",
      birthday: null,
      source: "Trang chủ · Chân trang",
      status: "moi",
      policyVersion: "2026-12-16",
      consentShownAt: new Date("2026-12-16T08:55:00.000Z"),
      receivedAt: t0,
    })
    const jobs = await sheetJobs()
    expect(jobs).toEqual([
      expect.objectContaining({
        topic: LEAD_SHEET_TOPIC,
        payload: { leadId: lead.id },
        dedupeKey: `lead.sheet:${lead.id}`,
        status: "pending",
        attempts: 0,
      }),
    ])
  })

  it("cùng SĐT gửi hai lần → hai Lead riêng (D19), mỗi Lead một việc chép", async () => {
    await submit(form)
    await submit({ ...form, source: "Khoá học · Form gọi lại · van-thu" })

    expect(await db.select().from(leads)).toHaveLength(2)
    expect(await sheetJobs()).toHaveLength(2)
  })

  it("ghi outbox lỗi → không có dòng leads nào (cùng transaction)", async () => {
    await db.execute(`ALTER TABLE outbox ADD CONSTRAINT test_block CHECK (topic <> '${LEAD_SHEET_TOPIC}')`)
    try {
      vi.spyOn(console, "error").mockImplementation(() => {})
      expect(await submit(form)).toEqual({ ok: false, error: "unavailable" })
      expect(await db.select().from(leads)).toHaveLength(0)
    } finally {
      vi.restoreAllMocks()
      await db.execute("ALTER TABLE outbox DROP CONSTRAINT test_block")
    }
  })

  it("SĐT sai dạng bị DB chặn dù lọt qua validate", async () => {
    await expect(insertLead(db, { ...record, phone: "0382-602-840" })).rejects.toThrow()
  })

  it("enqueue trùng dedupe_key → bỏ qua, không lỗi", async () => {
    const message = { topic: "lead.email", payload: { leadId: "x" }, dedupeKey: "lead.email:x" }
    await enqueueOutbox(db, message)
    await enqueueOutbox(db, message)
    expect(await db.select().from(outbox)).toHaveLength(1)
  })
})

describe("worker chép Lead sang Sheet qua outbox", () => {
  it("chép một lần, kèm mã Lead + bọc chống công thức; lượt sau không chép lại", async () => {
    await submit({ ...form, name: "=1+1 An" })
    const post = vi.fn().mockResolvedValue(true)
    const run = sheetWorker(post)

    expect(await run(t0)).toMatchObject({ claimed: 1, done: 1 })
    expect(await run(new Date(t0.getTime() + 3_600_000))).toMatchObject({ claimed: 0 })

    const [lead] = await db.select().from(leads)
    expect(post).toHaveBeenCalledOnce()
    expect(post.mock.calls[0][1]).toMatchObject({ id: lead.id, name: "'=1+1 An", phone: "0382602840", receivedAt: t0.toISOString() })
    const [job] = await sheetJobs()
    expect(job).toMatchObject({ status: "done", attempts: 1, lockedUntil: null, lastError: null })
    expect(job.doneAt).toBeInstanceOf(Date)
  })

  it("Sheet lỗi → thử lại theo backoff tới khi được; hết lượt → dead", async () => {
    await submit(form)
    let up = false
    const post = vi.fn(async () => {
      if (!up) throw new Error("Apps Script trả HTTP 500")
      return true
    })
    const run = sheetWorker(post)

    expect(await run(t0)).toMatchObject({ retried: 1 })
    let [job] = await sheetJobs()
    expect(job).toMatchObject({ status: "pending", attempts: 1, lastError: "Apps Script trả HTTP 500", lockedUntil: null })
    expect(job.runAt).toEqual(new Date(t0.getTime() + 30_000))

    // Chưa tới giờ thử lại → không nhận.
    expect(await run(new Date(t0.getTime() + 10_000))).toMatchObject({ claimed: 0 })
    up = true
    expect(await run(new Date(t0.getTime() + 30_000))).toMatchObject({ done: 1 })
    ;[job] = await sheetJobs()
    expect(job).toMatchObject({ status: "done", attempts: 2 })

    // Lead khác, Sheet hỏng mãi → dead sau OUTBOX_MAX_ATTEMPTS lần.
    up = false
    await db.delete(outbox)
    await submit(form)
    let now = t0.getTime()
    for (let i = 0; i < OUTBOX_MAX_ATTEMPTS; i++) {
      await run(new Date(now))
      ;[job] = await sheetJobs()
      now = job.runAt.getTime()
    }
    expect(job).toMatchObject({ status: "dead", attempts: OUTBOX_MAX_ATTEMPTS })
    expect(await run(new Date(now + 86_400_000))).toMatchObject({ claimed: 0 })
  })

  it("hai worker song song không nhận trùng một việc (FOR UPDATE SKIP LOCKED)", async () => {
    for (let i = 0; i < 20; i++) await insertLead(db, record)
    const store = createOutboxStore(db)
    const claim = () => store.claim({ topics: [LEAD_SHEET_TOPIC], limit: 5, now: t0, lockedUntil: new Date(t0.getTime() + OUTBOX_LEASE_MS) })
    const batches = await Promise.all(Array.from({ length: 6 }, claim))

    const ids = batches.flat().map((job) => job.id)
    expect(ids).toHaveLength(20)
    expect(new Set(ids).size).toBe(20)
  })

  it("worker chết giữa chừng → việc bị khoá tới hết lease, sau đó worker khác nhận lại", async () => {
    await insertLead(db, record)
    const store = createOutboxStore(db)
    const claim = (now: Date) =>
      store.claim({ topics: [LEAD_SHEET_TOPIC], limit: 5, now, lockedUntil: new Date(now.getTime() + OUTBOX_LEASE_MS) })

    expect(await claim(t0)).toHaveLength(1) // worker 1 nhận rồi chết
    expect(await claim(new Date(t0.getTime() + 60_000))).toHaveLength(0)
    const [again] = await claim(new Date(t0.getTime() + OUTBOX_LEASE_MS))
    expect(again.attempts).toBe(2)
  })

  it("Lead đã bị xoá trước khi chép → việc xong, không gửi gì", async () => {
    await submit(form)
    await db.delete(leads)
    const post = vi.fn().mockResolvedValue(true)

    expect(await sheetWorker(post)(t0)).toMatchObject({ done: 1 })
    expect(post).not.toHaveBeenCalled()
  })

  it("topic chưa có handler → việc nằm chờ, không bị nhận", async () => {
    await submit(form)
    const result = await runOutboxBatch({ store: createOutboxStore(db), handlers: { "khac.viec": async () => {} }, now: () => t0, log: quiet })

    expect(result.claimed).toBe(0)
    const [job] = await db.select().from(outbox).where(eq(outbox.topic, LEAD_SHEET_TOPIC))
    expect(job).toMatchObject({ status: "pending", attempts: 0 })
  })
})
