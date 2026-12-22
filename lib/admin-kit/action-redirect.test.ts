import { notFound, redirect } from "next/navigation"
import { describe, expect, it } from "vitest"

import { actionRedirectPath } from "./action-redirect"

const thrownBy = (fn: () => never) => {
  try {
    fn()
  } catch (error) {
    return error
  }
}

// Dùng lỗi thật của Next: nâng Next mà đổi định dạng thì test này báo.
describe("actionRedirectPath", () => {
  it("đọc đích từ lỗi redirect() của Next", () => {
    expect(actionRedirectPath(thrownBy(() => redirect("/admin/truong")))).toBe("/admin/truong")
    expect(actionRedirectPath(thrownBy(() => redirect("/admin/dang-nhap?next=a;b")))).toBe("/admin/dang-nhap?next=a;b")
  })

  it("lỗi khác → null", () => {
    expect(actionRedirectPath(thrownBy(() => notFound()))).toBeNull()
    expect(actionRedirectPath(new Error("mạng"))).toBeNull()
    expect(actionRedirectPath(null)).toBeNull()
  })
})
