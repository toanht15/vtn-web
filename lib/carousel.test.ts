import { describe, expect, it } from "vitest"

import { wrapIndex } from "@/lib/carousel"

describe("wrapIndex — chuyển slide vòng lặp", () => {
  it("sang slide kế, hết thì quay về đầu", () => {
    expect(wrapIndex(1, 3)).toBe(1)
    expect(wrapIndex(3, 3)).toBe(0)
  })

  it("lùi từ slide đầu thì về slide cuối", () => {
    expect(wrapIndex(-1, 3)).toBe(2)
  })

  it("không có slide nào → 0", () => {
    expect(wrapIndex(5, 0)).toBe(0)
  })
})
