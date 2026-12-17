import { describe, expect, it, vi } from "vitest"

import { errorMessage, OUTBOX_LEASE_MS, OUTBOX_MAX_ATTEMPTS, retryDelayMs, runOutboxBatch, type OutboxJob, type OutboxStore } from "@/lib/outbox"
import { runOutboxWorker } from "@/lib/outbox-worker"

const t0 = new Date("2026-12-16T09:00:00.000Z")
const quiet = { warn: vi.fn(), error: vi.fn() }

function fakeStore(jobs: OutboxJob[]) {
  const calls: string[] = []
  const store: OutboxStore & { calls: string[]; claimInput?: Parameters<OutboxStore["claim"]>[0] } = {
    calls,
    claim: vi.fn(async (input) => {
      store.claimInput = input
      return jobs.filter((job) => input.topics.includes(job.topic)).slice(0, input.limit)
    }),
    complete: vi.fn(async (id) => void calls.push(`complete ${id}`)),
    retry: vi.fn(async (id, runAt) => void calls.push(`retry ${id} ${runAt.toISOString()}`)),
    bury: vi.fn(async (id) => void calls.push(`bury ${id}`)),
  }
  return store
}

const job = (id: string, attempts = 1, topic = "lead.sheet"): OutboxJob => ({ id, topic, payload: { leadId: id }, attempts })

describe("retryDelayMs — backoff", () => {
  it("30 giây, gấp đôi mỗi lần, tối đa 6 giờ", () => {
    expect([1, 2, 3, 4, 5].map((n) => retryDelayMs(n))).toEqual([30_000, 60_000, 120_000, 240_000, 480_000])
    expect(retryDelayMs(11)).toBe(6 * 60 * 60_000)
    expect(retryDelayMs(1000)).toBe(6 * 60 * 60_000)
  })

  it("jitter cộng thêm tối đa 20%", () => {
    expect(retryDelayMs(1, 0.5)).toBe(33_000)
    expect(retryDelayMs(1, 0.999)).toBeLessThan(36_000)
  })

  it("12 lần thử trải trên khoảng 15 giờ (qua một đêm)", () => {
    const total = Array.from({ length: OUTBOX_MAX_ATTEMPTS - 1 }, (_, i) => retryDelayMs(i + 1)).reduce((a, b) => a + b)
    expect(total / 3_600_000).toBeGreaterThan(12)
    expect(total / 3_600_000).toBeLessThan(30)
  })
})

describe("errorMessage", () => {
  it("một dòng, cắt ngắn, không rỗng", () => {
    expect(errorMessage(new Error("a\n  b"))).toBe("a b")
    expect(errorMessage("x".repeat(900))).toHaveLength(500)
    expect(errorMessage(new Error(""))).toBe("Lỗi không rõ")
  })
})

describe("runOutboxBatch", () => {
  it("chỉ nhận việc của topic có handler, khoá trong OUTBOX_LEASE_MS", async () => {
    const store = fakeStore([job("a"), job("b", 1, "lead.email")])
    const handler = vi.fn().mockResolvedValue(undefined)
    const result = await runOutboxBatch({ store, handlers: { "lead.sheet": handler }, now: () => t0, log: quiet })

    expect(store.claimInput).toEqual({ topics: ["lead.sheet"], limit: 10, now: t0, lockedUntil: new Date(t0.getTime() + OUTBOX_LEASE_MS) })
    expect(handler).toHaveBeenCalledOnce()
    expect(handler).toHaveBeenCalledWith({ leadId: "a" }, job("a"))
    expect(result).toEqual({ claimed: 1, done: 1, retried: 0, buried: 0 })
    expect(store.calls).toEqual(["complete a"])
  })

  it("không có handler nào (Sheet chưa cấu hình) → không nhận việc nào", async () => {
    const store = fakeStore([job("a")])
    expect(await runOutboxBatch({ store, handlers: {}, log: quiet })).toEqual({ claimed: 0, done: 0, retried: 0, buried: 0 })
    expect(store.claim).not.toHaveBeenCalled()
  })

  it("handler lỗi → thử lại theo backoff; việc khác trong mẻ vẫn chạy", async () => {
    const store = fakeStore([job("a", 3), job("b")])
    const handler = vi.fn(async (payload: unknown) => {
      if ((payload as { leadId: string }).leadId === "a") throw new Error("Apps Script trả HTTP 500")
    })
    const result = await runOutboxBatch({ store, handlers: { "lead.sheet": handler }, now: () => t0, random: () => 0, log: quiet })

    expect(result).toEqual({ claimed: 2, done: 1, retried: 1, buried: 0 })
    expect(store.calls).toEqual([`retry a ${new Date(t0.getTime() + 120_000).toISOString()}`, "complete b"])
    expect(store.retry).toHaveBeenCalledWith("a", expect.any(Date), "Apps Script trả HTTP 500")
  })

  it(`lần thứ ${OUTBOX_MAX_ATTEMPTS} vẫn lỗi → dead, ghi log lỗi`, async () => {
    const store = fakeStore([job("a", OUTBOX_MAX_ATTEMPTS)])
    const log = { warn: vi.fn(), error: vi.fn() }
    const result = await runOutboxBatch({ store, handlers: { "lead.sheet": vi.fn().mockRejectedValue(new Error("sai secret")) }, log })

    expect(result.buried).toBe(1)
    expect(store.bury).toHaveBeenCalledWith("a", "sai secret")
    expect(log.error).toHaveBeenCalledOnce()
  })
})

describe("runOutboxWorker", () => {
  it("chạy tới khi bị dừng; mẻ đầy thì chạy tiếp ngay, mẻ vơi thì nghỉ pollMs; DB lỗi không làm chết worker", async () => {
    const controller = new AbortController()
    const claims: number[] = []
    let round = 0
    const store: OutboxStore = {
      claim: async ({ limit }) => {
        round++
        claims.push(Date.now())
        if (round === 2) throw new Error("ECONNREFUSED")
        if (round === 4) controller.abort()
        return round === 1 ? Array.from({ length: limit }, (_, i) => job(`j${i}`)) : []
      },
      complete: async () => {},
      retry: async () => {},
      bury: async () => {},
    }
    const onAlive = vi.fn()
    const log = { warn: vi.fn(), error: vi.fn() }
    await runOutboxWorker({ store, handlers: { "lead.sheet": async () => {} }, pollMs: 5, limit: 2, signal: controller.signal, onAlive, log })

    expect(round).toBe(4)
    expect(onAlive).toHaveBeenCalledTimes(3) // mọi lượt trừ lượt DB lỗi
    expect(log.error).toHaveBeenCalledWith("[outbox] Lượt xử lý lỗi:", expect.any(Error))
  })
})
