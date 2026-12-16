import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  CHAT_PASS_COOKIE,
  CHAT_PASS_TTL_MS,
  MAX_TOKEN_LENGTH,
  SITEVERIFY_URL,
  chatPassSetCookie,
  createChatPass,
  isValidChatPass,
  readCookie,
  turnstileConfig,
  verifyTurnstile,
} from "@/lib/turnstile"

// Khoá test chính thức của Cloudflare Turnstile (công khai, không phải bí mật) — docs/ops/turnstile.md.
const TEST_SITE_KEY = "1x00000000000000000000AA"
const TEST_SECRET = "1x0000000000000000000000000000000AA"

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

describe("turnstileConfig", () => {
  it("đủ cả sitekey lẫn secret → bật", () => {
    expect(turnstileConfig({ TURNSTILE_SITE_KEY: TEST_SITE_KEY, TURNSTILE_SECRET_KEY: ` ${TEST_SECRET} ` })).toEqual({
      siteKey: TEST_SITE_KEY,
      secret: TEST_SECRET,
    })
  })

  it("không đặt gì (hoặc để trống như .env.example) → tắt, không báo lỗi", () => {
    const onMisconfigured = vi.fn()
    expect(turnstileConfig({}, onMisconfigured)).toBeNull()
    expect(turnstileConfig({ TURNSTILE_SITE_KEY: "", TURNSTILE_SECRET_KEY: "  " }, onMisconfigured)).toBeNull()
    expect(onMisconfigured).not.toHaveBeenCalled()
  })

  it.each([
    [{ TURNSTILE_SITE_KEY: TEST_SITE_KEY }, "TURNSTILE_SECRET_KEY"],
    [{ TURNSTILE_SECRET_KEY: TEST_SECRET }, "TURNSTILE_SITE_KEY"],
  ])("chỉ đặt một biến → tắt và báo thiếu biến kia", (env, missing) => {
    const onMisconfigured = vi.fn()
    expect(turnstileConfig(env, onMisconfigured)).toBeNull()
    expect(onMisconfigured).toHaveBeenCalledWith(expect.stringContaining(missing))
  })
})

describe("verifyTurnstile", () => {
  const reply = (body: unknown, status = 200) => vi.fn<typeof fetch>().mockResolvedValue(Response.json(body, { status }))

  it("gửi secret + token + IP khách sang siteverify; success → true", async () => {
    const fetch = reply({ success: true })
    expect(await verifyTurnstile("tok", { secret: TEST_SECRET, remoteIp: "203.0.113.5", fetch })).toBe(true)

    const [url, init] = fetch.mock.calls[0]
    expect(url).toBe(SITEVERIFY_URL)
    expect(init?.method).toBe("POST")
    expect(Object.fromEntries(init?.body as URLSearchParams)).toEqual({
      secret: TEST_SECRET,
      response: "tok",
      remoteip: "203.0.113.5",
    })
  })

  it("Cloudflare trả success:false → false", async () => {
    const fetch = reply({ success: false, "error-codes": ["invalid-input-response"] })
    expect(await verifyTurnstile("tok", { secret: TEST_SECRET, fetch })).toBe(false)
  })

  it.each([undefined, null, "", 42, { token: "x" }, "a".repeat(MAX_TOKEN_LENGTH + 1)])(
    "token %j thiếu/sai kiểu/quá dài → false, không gọi mạng",
    async (token) => {
      const fetch = reply({ success: true })
      expect(await verifyTurnstile(token, { secret: TEST_SECRET, fetch })).toBe(false)
      expect(fetch).not.toHaveBeenCalled()
    },
  )

  it("Cloudflare lỗi (mạng, 5xx) → cho qua kèm log lỗi, khách thật không bị chặn", async () => {
    const down = vi.fn<typeof fetch>().mockRejectedValue(new Error("ECONNRESET"))
    expect(await verifyTurnstile("tok", { secret: TEST_SECRET, fetch: down })).toBe(true)
    expect(await verifyTurnstile("tok", { secret: TEST_SECRET, fetch: reply({}, 503) })).toBe(true)
    expect(console.error).toHaveBeenCalledTimes(2)
  })
})

describe("cookie 'đã kiểm' của Trợ lý (một lần mỗi phiên)", () => {
  const now = Date.UTC(2026, 11, 16, 9, 0)

  it("cookie vừa cấp hợp lệ tới hết hạn, sau đó hết giá trị", () => {
    const pass = createChatPass(TEST_SECRET, now)
    expect(isValidChatPass(pass, TEST_SECRET, now)).toBe(true)
    expect(isValidChatPass(pass, TEST_SECRET, now + CHAT_PASS_TTL_MS - 1)).toBe(true)
    expect(isValidChatPass(pass, TEST_SECRET, now + CHAT_PASS_TTL_MS)).toBe(false)
  })

  it("không giả được: sửa hạn, ký bằng secret khác hay giá trị rác đều bị từ chối", () => {
    const pass = createChatPass(TEST_SECRET, now)
    const [, signature] = pass.split(".")
    expect(isValidChatPass(`${now + 10 * CHAT_PASS_TTL_MS}.${signature}`, TEST_SECRET, now)).toBe(false)
    expect(isValidChatPass(createChatPass("secret-khac", now), TEST_SECRET, now)).toBe(false)
    for (const junk of [undefined, "", "abc", `${now}.`, `.${signature}`, `${pass}.x`, `x${pass}`]) {
      expect(isValidChatPass(junk, TEST_SECRET, now)).toBe(false)
    }
  })

  it("chữ ký không chứa secret gốc", () => {
    expect(createChatPass(TEST_SECRET, now)).not.toContain(TEST_SECRET)
  })

  it("Set-Cookie: HttpOnly, chỉ /api/chat, cookie phiên; Secure khi chạy https", () => {
    expect(chatPassSetCookie("v", false)).toBe(`${CHAT_PASS_COOKIE}=v; Path=/api/chat; HttpOnly; SameSite=Lax`)
    expect(chatPassSetCookie("v", true)).toContain("; Secure")
    expect(chatPassSetCookie("v", true)).not.toMatch(/Max-Age|Expires/)
  })

  it("readCookie lấy đúng cookie trong header", () => {
    expect(readCookie(`a=1; ${CHAT_PASS_COOKIE}=123.abc; b=2`, CHAT_PASS_COOKIE)).toBe("123.abc")
    expect(readCookie("a=1", CHAT_PASS_COOKIE)).toBeUndefined()
    expect(readCookie(null, CHAT_PASS_COOKIE)).toBeUndefined()
  })
})
