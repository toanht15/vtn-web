import { describe, expect, it } from "vitest"

import { mediaListHref, parseMediaParams } from "./media-filters"
import { mediaPreset } from "./media-presets"

describe("bộ lọc Thư viện ảnh trên query string", () => {
  it("đọc rồi ghi lại giữ đủ tab, ô tìm, cỡ kiểm tra và trang", () => {
    const { filters, page } = parseMediaParams({ loc: "thieu-mo-ta", q: " lớp học ", co: "anh-vuong", trang: "3" })
    expect(filters).toEqual({ filter: "thieu-mo-ta", query: "lớp học", preset: mediaPreset("anh-vuong") })
    const href = new URL(mediaListHref(filters, page), "http://x")
    expect(Object.fromEntries(href.searchParams)).toEqual({ loc: "thieu-mo-ta", q: "lớp học", co: "anh-vuong", trang: "3" })
  })

  it("giá trị lạ về mặc định, và mặc định không nằm trên đường dẫn", () => {
    const { filters, page } = parseMediaParams({ loc: "xyz", q: ["a", "b"], co: "khong-co", trang: "-2" })
    expect(filters).toEqual({ filter: "tat-ca", query: "", preset: null })
    expect(mediaListHref(filters, page)).toBe("/admin/thu-vien-anh")
  })
})
