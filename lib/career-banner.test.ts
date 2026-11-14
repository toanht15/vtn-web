import { describe, expect, it } from "vitest"

import { textScale } from "@/lib/career-banner"

describe("textScale — hệ số cỡ chữ banner nghề nghiệp (70–140%)", () => {
  it("phần trăm → hệ số, mặc định 100%", () => {
    expect(textScale(120)).toBe(1.2)
    expect(textScale(undefined)).toBe(1)
  })

  it("giới hạn trong 70–140%", () => {
    expect(textScale(40)).toBe(0.7)
    expect(textScale(200)).toBe(1.4)
  })
})
