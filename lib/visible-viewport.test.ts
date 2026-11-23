import { describe, expect, it } from "vitest"

import { keyboardInset, suggestMaxHeight } from "@/lib/visible-viewport"

// Màn hình điện thoại 390×800; bàn phím ảo che 320px dưới đáy.
const NO_KEYBOARD = { layoutHeight: 800, visibleTop: 0, visibleHeight: 800 }
const KEYBOARD = { layoutHeight: 800, visibleTop: 0, visibleHeight: 480 }

describe("keyboardInset — phần đáy màn hình bị bàn phím ảo che", () => {
  it("không có bàn phím → 0", () => {
    expect(keyboardInset(NO_KEYBOARD)).toBe(0)
  })

  it("bàn phím bật → chiều cao phần bị che", () => {
    expect(keyboardInset(KEYBOARD)).toBe(320)
  })

  it("trình duyệt đã cuộn phần nhìn thấy xuống (iOS) → trừ cả phần lệch phía trên", () => {
    expect(keyboardInset({ layoutHeight: 800, visibleTop: 100, visibleHeight: 480 })).toBe(220)
  })

  it("không bao giờ âm (thanh địa chỉ co giãn làm phần thấy cao hơn)", () => {
    expect(keyboardInset({ layoutHeight: 800, visibleTop: 0, visibleHeight: 820 })).toBe(0)
  })
})

describe("suggestMaxHeight — danh sách gợi ý không tràn khỏi phần màn hình còn thấy", () => {
  it("thanh nổi ở đáy, gợi ý mở lên trên: cao tối đa = từ mép trên phần thấy tới thanh, trừ khoảng hở", () => {
    // Thanh nằm ngay trên bàn phím: top 400, bottom 468.
    expect(suggestMaxHeight({ ...KEYBOARD, barTop: 400, barBottom: 468, placement: "above" })).toBe(400 - 10 - 12)
  })

  it("thanh trong Headbanner, gợi ý mở xuống dưới: cao tối đa = từ thanh tới mép dưới phần thấy", () => {
    expect(suggestMaxHeight({ ...KEYBOARD, barTop: 100, barBottom: 200, placement: "below" })).toBe(480 - 200 - 10 - 12)
  })

  it("không vượt quá chiều cao trần (26rem) khi màn hình còn rộng chỗ", () => {
    expect(suggestMaxHeight({ ...NO_KEYBOARD, barTop: 700, barBottom: 768, placement: "above" })).toBe(416)
  })

  it("còn quá ít chỗ thì vẫn giữ tối thiểu để đọc được vài dòng", () => {
    expect(suggestMaxHeight({ ...KEYBOARD, barTop: 100, barBottom: 400, placement: "below" })).toBe(160)
  })
})
