import { describe, expect, it } from "vitest"

import { appBaseUrl } from "./mailer"
import { isAdminPublicPath, setPasswordUrl } from "./paths"

describe("đường dẫn Trang quản trị", () => {
  it("vào được khi chưa đăng nhập: đăng nhập, quên mật khẩu, đặt mật khẩu — không gì khác", () => {
    for (const path of ["/admin/dang-nhap", "/admin/quen-mat-khau", "/admin/dat-mat-khau"]) expect(isAdminPublicPath(path)).toBe(true)
    for (const path of ["/admin", "/admin/nguoi-dung", "/admin/dat-mat-khau-gia", "/admin/dang-nhapx"]) {
      expect(isAdminPublicPath(path)).toBe(false)
    }
  })

  it("link đặt mật khẩu trong email: theo URL gốc của app, lời mời có loai=moi", () => {
    expect(setPasswordUrl("http://localhost:3000", "abc", "invite")).toBe("http://localhost:3000/admin/dat-mat-khau?token=abc&loai=moi")
    expect(setPasswordUrl("https://vtn.vn/", "abc", "reset")).toBe("https://vtn.vn/admin/dat-mat-khau?token=abc")
  })

  it("URL gốc lấy từ BETTER_AUTH_URL, không có thì địa chỉ site", () => {
    expect(appBaseUrl({ BETTER_AUTH_URL: "https://staging.vtn.vn" })).toBe("https://staging.vtn.vn")
    expect(appBaseUrl({})).toMatch(/^https:\/\//)
  })
})
