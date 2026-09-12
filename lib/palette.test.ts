import { describe, expect, it } from "vitest"

import { AA_LARGE_TEXT, AA_NORMAL_TEXT, BRAND_PALETTE, contrastRatio } from "@/lib/palette"

describe("contrastRatio", () => {
  it("trắng trên đen là 21:1 — tương phản tối đa", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 2)
  })
})

describe("bảng màu thương hiệu đạt WCAG AA", () => {
  const { primary, secondary, accent, accentInk, ink, bg, surface, white } = BRAND_PALETTE

  // Mọi cặp màu dùng cho CHỮ THƯỜNG phải đạt 4.5:1. Bảng này là bản thi hành
  // được của bảng tương phản trong AGENTS.md.
  it.each([
    ["chữ body trên nền trang", ink, bg],
    ["chữ body trên card trắng", ink, white],
    ["chữ body trên card surface", ink, surface],
    ["chữ đậm trên nền lime (nav hover, CTA phụ)", ink, secondary],
    ["chữ trắng trên nền tím", white, primary],
    ["heading tím trên nền trang", primary, bg],
    ["heading tím trên card trắng", primary, white],
    ["chữ đỏ (accent-ink) trên nền trang", accentInk, bg],
    ["chữ trắng trên nền đỏ đậm (accent-ink)", white, accentInk],
    ["lime trên nền tối", secondary, ink],
  ])("%s đạt ngưỡng chữ thường", (_label, fg, background) => {
    expect(contrastRatio(fg, background)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT)
  })

  // Các cặp DƯỚI ĐÂY cố tình không đạt — chúng là lý do tồn tại của accent-ink
  // và của quy tắc "lime không bao giờ là chữ trên nền tím". Nếu một ngày chúng
  // đạt ngưỡng, hãy xem lại AGENTS.md thay vì xoá test.
  it("accent #F24535 KHÔNG đủ tương phản làm chữ thường — phải dùng accent-ink", () => {
    expect(contrastRatio(accent, bg)).toBeLessThan(AA_NORMAL_TEXT)
    expect(contrastRatio(white, accent)).toBeLessThan(AA_NORMAL_TEXT)
    expect(contrastRatio(accentInk, bg)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT)
  })

  it("lime KHÔNG được dùng làm chữ trên nền tím", () => {
    expect(contrastRatio(secondary, primary)).toBeLessThan(AA_NORMAL_TEXT)
  })

  it("accent vẫn hợp lệ khi dùng làm nền cho chữ lớn (số đếm ngược)", () => {
    expect(contrastRatio(white, accent)).toBeGreaterThanOrEqual(AA_LARGE_TEXT)
  })
})
