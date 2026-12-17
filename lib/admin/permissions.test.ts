import { describe, expect, it } from "vitest"

import { definePermissions } from "@/lib/admin-kit/auth/permissions"

import { can, PERMISSIONS } from "./permissions"
import { ROLES } from "./roles"

describe("phân quyền theo vai trò", () => {
  it("chỉ Quản trị viên xem Nhật ký hoạt động (#172)", () => {
    expect(can("admin", "audit.view")).toBe(true)
    expect(can("editor", "audit.view")).toBe(false)
  })

  it("chỉ Quản trị viên quản lý Người dùng và sửa trang pháp lý", () => {
    expect(can("admin", "users.manage")).toBe(true)
    expect(can("editor", "users.manage")).toBe(false)
    expect(can("admin", "legal.edit")).toBe(true)
    expect(can("editor", "legal.edit")).toBe(false)
  })

  it("mọi vai trò nhập liệu thường; không có vai trò → không có quyền", () => {
    for (const role of ROLES) expect(can(role, "content.edit")).toBe(true)
    // Lead (#171): Quản trị viên và Biên tập viên đều xem / xử lý được (plan §7.3).
    for (const role of ROLES) expect(can(role, "leads.manage")).toBe(true)
    expect(can(null, "content.edit")).toBe(false)
  })

  it("mỗi quyền đều có ít nhất Quản trị viên (không khoá nhầm ai cũng không làm được)", () => {
    for (const roles of Object.values(PERMISSIONS)) expect(roles).toContain("admin")
  })

  it("quyền lạ / khoá kế thừa từ Object → không", () => {
    const { can: check } = definePermissions<"a", "x">({ x: ["a"] })
    expect(check("a", "toString" as "x")).toBe(false)
  })
})
