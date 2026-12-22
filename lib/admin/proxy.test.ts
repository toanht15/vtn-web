import { NextRequest } from "next/server"
import { describe, expect, it } from "vitest"

import { proxy } from "@/proxy"

import { ADMIN_REQUEST_PATH_HEADER } from "./paths"

// proxy.ts: đích quay lại (?next=) khi chưa đăng nhập và khi phiên hết hạn (#231).

const COOKIE = "better-auth.session_token=het.han"
const run = (path: string, headers: Record<string, string> = {}) =>
  proxy(new NextRequest(`http://localhost:3000${path}`, { headers }))
/** Header mà app nhận được (Next chuyển qua response header `x-middleware-request-*`). */
const forwarded = (response: Response) => response.headers.get(`x-middleware-request-${ADMIN_REQUEST_PATH_HEADER}`)

describe("proxy: đích quay lại của Trang quản trị", () => {
  it("không có cookie phiên → về trang đăng nhập kèm next", () => {
    const location = new URL(run("/admin/lead?trang=2").headers.get("location")!)
    expect(location.pathname).toBe("/admin/dang-nhap")
    expect(location.searchParams.get("next")).toBe("/admin/lead?trang=2")
  })

  it("có cookie phiên → đi tiếp, kèm đường dẫn đang mở", () => {
    const response = run("/admin/lead?trang=2", { cookie: COOKIE })
    expect(response.headers.get("location")).toBeNull()
    expect(forwarded(response)).toBe("/admin/lead?trang=2")
  })

  it("client tự gửi header → bị ghi đè", () => {
    const response = run("/admin/lead", { cookie: COOKIE, [ADMIN_REQUEST_PATH_HEADER]: "https://evil.example" })
    expect(forwarded(response)).toBe("/admin/lead")
  })
})
