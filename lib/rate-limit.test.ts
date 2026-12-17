import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  DEFAULT_RATE_LIMITS,
  clientKey,
  createRateLimiter,
  hashClientKey,
  rateLimitRuleFromEnv,
  windowStart,
  type RateLimitHit,
  type RateLimitStore,
} from "@/lib/rate-limit"

/** Nơi lưu trong bộ nhớ, cùng ngữ nghĩa với bảng `rate_limits` (lib/db/rate-limit.ts). */
function memoryStore() {
  const rows = new Map<string, { hits: number; expiresAt: number }>()
  const hits: RateLimitHit[] = []
  const store: RateLimitStore = async (hit) => {
    hits.push(hit)
    for (const [id, row] of rows) if (row.expiresAt <= hit.now.getTime()) rows.delete(id)
    const id = `${hit.scope}|${hit.windowStart.getTime()}|${hit.key}`
    const count = (rows.get(id)?.hits ?? 0) + 1
    rows.set(id, { hits: count, expiresAt: hit.expiresAt.getTime() })
    return count
  }
  return { store, rows, hits }
}

const MINUTE = 60_000

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

describe("windowStart", () => {
  it("quy mọi thời điểm trong một cửa sổ về cùng đầu cửa sổ", () => {
    const start = Date.UTC(2026, 11, 16, 9, 0)
    expect(windowStart(start, 10 * MINUTE)).toBe(start)
    expect(windowStart(start + 10 * MINUTE - 1, 10 * MINUTE)).toBe(start)
    expect(windowStart(start + 10 * MINUTE, 10 * MINUTE)).toBe(start + 10 * MINUTE)
  })
})

describe("createRateLimiter", () => {
  function setup(max = 3, windowMs = 10 * MINUTE) {
    let now = Date.UTC(2026, 11, 16, 9, 0)
    const memory = memoryStore()
    const allow = createRateLimiter({ scope: "chat", rule: { max, windowMs }, store: memory.store, now: () => now })
    return { allow, memory, advance: (ms: number) => (now += ms) }
  }

  it("cho qua đúng `max` lượt trong một cửa sổ, chặn từ lượt max+1", async () => {
    const { allow } = setup(3)
    const results = []
    for (let i = 0; i < 5; i++) results.push(await allow("203.0.113.5"))
    expect(results).toEqual([true, true, true, false, false])
  })

  it("mỗi IP một bộ đếm riêng", async () => {
    const { allow } = setup(1)
    expect(await allow("203.0.113.5")).toBe(true)
    expect(await allow("203.0.113.5")).toBe(false)
    expect(await allow("203.0.113.6")).toBe(true)
  })

  it("sang cửa sổ mới thì đếm lại từ đầu và dòng của cửa sổ cũ bị xoá", async () => {
    const { allow, memory, advance } = setup(2)
    await allow("203.0.113.5")
    await allow("203.0.113.5")
    expect(await allow("203.0.113.5")).toBe(false)

    advance(10 * MINUTE)
    expect(await allow("203.0.113.5")).toBe(true)
    expect(memory.rows.size).toBe(1)
  })

  it("gửi nơi lưu đầu cửa sổ, hạn cửa sổ và thời điểm hiện tại để dọn dòng hết hạn", async () => {
    const { allow, memory, advance } = setup()
    advance(3 * MINUTE)
    await allow("203.0.113.5")
    const [hit] = memory.hits
    expect(hit.scope).toBe("chat")
    expect(hit.windowStart.getTime() % (10 * MINUTE)).toBe(0)
    expect(hit.expiresAt.getTime() - hit.windowStart.getTime()).toBe(10 * MINUTE)
    expect(hit.now.getTime() - hit.windowStart.getTime()).toBe(3 * MINUTE)
  })

  it("không lưu IP thô — chỉ mã băm", async () => {
    const { allow, memory } = setup()
    await allow("203.0.113.5")
    expect(memory.hits[0].key).toBe(hashClientKey("203.0.113.5"))
    expect(memory.hits[0].key).not.toContain("203.0.113.5")
  })

  it("các địa chỉ cùng một /64 IPv6 chung bộ đếm", async () => {
    const { allow } = setup(1)
    expect(await allow("2001:db8:1:2::a")).toBe(true)
    expect(await allow("2001:db8:1:2:ffff::b")).toBe(false)
    expect(await allow("2001:db8:1:3::a")).toBe(true)
  })

  it("không đọc được IP → cho qua, không đụng nơi lưu", async () => {
    const { allow, memory } = setup(1)
    expect(await allow(null)).toBe(true)
    expect(await allow("không-phải-ip")).toBe(true)
    expect(memory.hits).toHaveLength(0)
  })

  it("nơi lưu lỗi (DB sập, chưa migrate) → cho qua và log", async () => {
    const allow = createRateLimiter({
      scope: "lead",
      rule: DEFAULT_RATE_LIMITS.lead,
      store: async () => {
        throw new Error('relation "rate_limits" does not exist')
      },
    })
    expect(await allow("203.0.113.5")).toBe(true)
    expect(console.error).toHaveBeenCalled()
  })
})

describe("clientKey", () => {
  it("IPv4 giữ nguyên, bỏ khoảng trắng", () => {
    expect(clientKey(" 203.0.113.5 ")).toBe("203.0.113.5")
  })

  it("IPv6 gộp theo /64, mọi cách viết của cùng địa chỉ cho cùng khoá", () => {
    expect(clientKey("2001:db8:0:1::1")).toBe("2001:db8:0:1::/64")
    expect(clientKey("2001:0DB8:0000:0001:0000:0000:0000:0002")).toBe("2001:db8:0:1::/64")
    expect(clientKey("2001:db8::")).toBe("2001:db8:0:0::/64")
    expect(clientKey("::1")).toBe("0:0:0:0::/64")
  })

  it("IPv4 nhúng trong IPv6 quy về IPv4", () => {
    expect(clientKey("::ffff:203.0.113.5")).toBe("203.0.113.5")
    expect(clientKey("::ffff:cb00:7105")).toBe("203.0.113.5")
  })

  it("không phải IP → null", () => {
    for (const value of [null, undefined, "", "unknown", "203.0.113.5, 10.0.0.1", "1.2.3.4.5"]) {
      expect(clientKey(value)).toBeNull()
    }
  })
})

describe("rateLimitRuleFromEnv", () => {
  it("không đặt env → mức mặc định của issue (chat 20/10 phút, Lead 5/giờ)", () => {
    expect(rateLimitRuleFromEnv("chat", {})).toEqual({ max: 20, windowMs: 10 * MINUTE })
    expect(rateLimitRuleFromEnv("lead", {})).toEqual({ max: 5, windowMs: 60 * MINUTE })
    expect(rateLimitRuleFromEnv("sign-in", {})).toEqual({ max: 10, windowMs: 15 * MINUTE })
    expect(rateLimitRuleFromEnv("password-reset", {})).toEqual({ max: 5, windowMs: 60 * MINUTE })
  })

  it("đọc ngưỡng và cửa sổ (giây) theo từng scope", () => {
    const env = { CHAT_RATE_LIMIT_MAX: "40", CHAT_RATE_LIMIT_WINDOW_SECONDS: "300", LEAD_RATE_LIMIT_MAX: "2" }
    expect(rateLimitRuleFromEnv("chat", env)).toEqual({ max: 40, windowMs: 300_000 })
    expect(rateLimitRuleFromEnv("lead", env)).toEqual({ max: 2, windowMs: 60 * MINUTE })
  })

  it("MAX=0 tắt rate-limit của scope đó", () => {
    expect(rateLimitRuleFromEnv("lead", { LEAD_RATE_LIMIT_MAX: "0" })).toBeNull()
  })

  it("giá trị sai dạng → mặc định kèm cảnh báo", () => {
    const env = { CHAT_RATE_LIMIT_MAX: "nhiều", CHAT_RATE_LIMIT_WINDOW_SECONDS: "0" }
    expect(rateLimitRuleFromEnv("chat", env)).toEqual(DEFAULT_RATE_LIMITS.chat)
    expect(console.warn).toHaveBeenCalledTimes(2)
  })
})
