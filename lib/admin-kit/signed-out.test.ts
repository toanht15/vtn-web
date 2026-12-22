import { describe, expect, it } from "vitest"

import { isSignedOut } from "./signed-out"

const answer = (response: Partial<Response>) => (async () => response as Response) as typeof fetch

describe("isSignedOut", () => {
  it("trang đang mở trả về chuyển hướng → đã mất phiên", async () => {
    expect(await isSignedOut("/admin/x", answer({ type: "opaqueredirect", status: 0 }))).toBe(true)
  })

  it("trang trả lời bình thường hoặc lỗi server → không phải do phiên", async () => {
    expect(await isSignedOut("/admin/x", answer({ type: "basic", status: 200 }))).toBe(false)
    expect(await isSignedOut("/admin/x", answer({ type: "basic", status: 500 }))).toBe(false)
  })

  it("mất mạng → không phải do phiên", async () => {
    const offline = (async () => {
      throw new TypeError("Failed to fetch")
    }) as typeof fetch
    expect(await isSignedOut("/admin/x", offline)).toBe(false)
  })
})
