import { describe, expect, it } from "vitest"

import { pageInfo, wrapIndex } from "@/lib/carousel"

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

describe("pageInfo — trượt theo trang (\"1–3 / 27 khoá\")", () => {
  it("trang đầu, trang giữa, trang cuối thiếu", () => {
    expect(pageInfo(0, 3, 7)).toEqual({ from: 1, to: 3, total: 7, pageCount: 3, isLast: false })
    expect(pageInfo(2, 3, 7)).toEqual({ from: 7, to: 7, total: 7, pageCount: 3, isLast: true })
  })

  it("không có mục nào", () => {
    expect(pageInfo(0, 3, 0)).toEqual({ from: 0, to: 0, total: 0, pageCount: 1, isLast: true })
  })
})
