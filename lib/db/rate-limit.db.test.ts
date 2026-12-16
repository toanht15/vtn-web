// Chạy bằng `pnpm test:db` trên Postgres thật (xem vitest.db.config.ts, docs/db.md).
import { randomBytes } from "node:crypto"

import postgres from "postgres"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { createRateLimiter } from "@/lib/rate-limit"

import { createDb, databaseUrlFromEnv, type Db } from "./client"
import { runMigrations } from "./migrate"
import { hitRateLimit } from "./rate-limit"
import { rateLimits } from "./schema"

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

const MINUTE = 60_000
const t0 = Date.UTC(2026, 11, 16, 9, 0)

describe("bảng rate_limits (#130)", () => {
  it("upsert nguyên tử: 30 lượt song song đếm đủ 30, không trùng dòng", async () => {
    const hit = {
      scope: "chat" as const,
      key: "k-song-song",
      windowStart: new Date(t0),
      expiresAt: new Date(t0 + 10 * MINUTE),
      now: new Date(t0),
    }
    const counts = await Promise.all(Array.from({ length: 30 }, () => hitRateLimit(db, hit)))

    expect(counts.toSorted((a, b) => a - b)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1))
    const rows = await db.select().from(rateLimits)
    expect(rows).toEqual([expect.objectContaining({ scope: "chat", key: "k-song-song", hits: 30 })])
  })

  it("chặn từ lượt max+1, sang cửa sổ mới đếm lại; cửa sổ hết hạn bị xoá, cửa sổ còn hạn giữ nguyên", async () => {
    await db.delete(rateLimits)
    let now = t0
    const store = (hit: Parameters<typeof hitRateLimit>[1]) => hitRateLimit(db, hit)
    const chat = createRateLimiter({ scope: "chat", rule: { max: 2, windowMs: 10 * MINUTE }, store, now: () => now })
    const lead = createRateLimiter({ scope: "lead", rule: { max: 5, windowMs: 60 * MINUTE }, store, now: () => now })

    expect([await chat("203.0.113.5"), await chat("203.0.113.5"), await chat("203.0.113.5")]).toEqual([true, true, false])
    expect(await chat("203.0.113.6")).toBe(true)
    expect(await lead("203.0.113.5")).toBe(true)

    now += 10 * MINUTE
    expect(await chat("203.0.113.5")).toBe(true)

    const rows = await db.select().from(rateLimits)
    // Chat chỉ còn dòng của cửa sổ mới; dòng Lead (cửa sổ 1 giờ vẫn còn hiệu lực) không bị đụng.
    expect(rows.map((row) => [row.scope, row.windowStart.getTime(), row.hits]).toSorted()).toEqual(
      [
        ["chat", t0 + 10 * MINUTE, 1],
        ["lead", t0, 1],
      ].toSorted(),
    )
    expect(rows.every((row) => !row.key.includes("203.0.113"))).toBe(true)
  })

  it("lượt của scope này cũng dọn dòng hết hạn của scope khác (scope bị tắt không để rác lại)", async () => {
    await db.delete(rateLimits)
    let now = t0
    const store = (hit: Parameters<typeof hitRateLimit>[1]) => hitRateLimit(db, hit)
    const lead = createRateLimiter({ scope: "lead", rule: { max: 5, windowMs: 60 * MINUTE }, store, now: () => now })
    const chat = createRateLimiter({ scope: "chat", rule: { max: 20, windowMs: 10 * MINUTE }, store, now: () => now })
    await lead("203.0.113.5")

    now += 60 * MINUTE
    await chat("203.0.113.5")

    const rows = await db.select().from(rateLimits)
    expect(rows.map((row) => row.scope)).toEqual(["chat"])
  })
})
