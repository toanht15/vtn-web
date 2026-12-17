import { describe, expect, it } from "vitest"

import { SLUG_PATTERN } from "./entities/fields"
import { slugify } from "./slug"

describe("slugify", () => {
  it.each([
    ["Văn thư lưu trữ", "van-thu-luu-tru"],
    ["Trường Đại học Sư phạm Hà Nội", "truong-dai-hoc-su-pham-ha-noi"],
    ["Tiếng Anh (A1 - B2)", "tieng-anh-a1-b2"],
    ["  ", ""],
  ])("%s → %s", (text, slug) => {
    expect(slugify(text)).toBe(slug)
    if (slug) expect(slug).toMatch(SLUG_PATTERN)
  })
})
