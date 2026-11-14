import { describe, expect, it } from "vitest"

import { isPhoneOrTablet } from "@/lib/device"

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148"
const ANDROID_TABLET = "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 Chrome/130 Safari/537.36"
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15"
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"

describe("isPhoneOrTablet — nhận theo loại thiết bị, không theo độ rộng màn", () => {
  it("điện thoại và máy tính bảng Android/iOS", () => {
    expect(isPhoneOrTablet(IPHONE, 5)).toBe(true)
    expect(isPhoneOrTablet(ANDROID_TABLET, 10)).toBe(true)
  })

  it("iPad đời mới báo user agent như Mac nhưng có cảm ứng", () => {
    expect(isPhoneOrTablet(MAC, 5)).toBe(true)
  })

  it("máy tính để bàn / laptop", () => {
    expect(isPhoneOrTablet(MAC, 0)).toBe(false)
    expect(isPhoneOrTablet(WINDOWS, 0)).toBe(false)
  })
})
