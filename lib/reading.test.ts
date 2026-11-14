import { describe, expect, it } from "vitest"

import { readingMinutes } from "@/lib/reading"

describe("readingMinutes — thời gian đọc (~200 từ/phút)", () => {
  it("làm tròn lên theo số từ", () => {
    expect(readingMinutes(Array(450).fill("từ").join(" "))).toBe(3)
  })

  it("bài rất ngắn vẫn tính 1 phút; bỏ ký hiệu Markdown", () => {
    expect(readingMinutes("## Tiêu đề\n\n**Ngắn** thôi")).toBe(1)
  })
})
