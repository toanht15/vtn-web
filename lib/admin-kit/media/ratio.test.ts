import { describe, expect, it } from "vitest"

import { sizeWarning } from "./ratio"

describe("sizeWarning", () => {
  const banner = { width: 1920, height: 720 }

  it("đúng cỡ hoặc lớn hơn cùng tỉ lệ → không cảnh báo", () => {
    expect(sizeWarning({ width: 1920, height: 720 }, banner)).toBeNull()
    expect(sizeWarning({ width: 3840, height: 1440 }, banner)).toBeNull()
    expect(sizeWarning({ width: 1919, height: 722 }, banner)).toBeNull()
  })

  it("sai tỉ lệ → ratio", () => {
    expect(sizeWarning({ width: 1080, height: 1080 }, banner)?.kind).toBe("ratio")
    expect(sizeWarning({ width: 1920, height: 340 }, banner)?.message).toContain("1920 × 720")
  })

  it("đúng tỉ lệ nhưng nhỏ → too-small", () => {
    expect(sizeWarning({ width: 960, height: 360 }, banner)?.kind).toBe("too-small")
  })
})
