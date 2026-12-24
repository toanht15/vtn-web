import { describe, expect, it } from "vitest"

import { ADMIN_NAV, isActiveNav, navFor, phoneNavFor } from "./nav"

const labels = (groups: ReturnType<typeof navFor>) => groups.map((g) => [g.title, ...g.items.map((i) => i.label)])

describe("menu Trang quản trị", () => {
  it("mục đang mở gồm cả trang con; Tổng quan chỉ khi đúng /admin", () => {
    const items = ADMIN_NAV.flatMap((g) => g.items)
    const home = items.find((i) => i.label === "Tổng quan")!
    const categories = items.find((i) => i.label === "Danh mục")!
    expect(isActiveNav(home, "/admin")).toBe(true)
    expect(isActiveNav(home, "/admin/danh-muc")).toBe(false)
    expect(isActiveNav(categories, "/admin/danh-muc/moi")).toBe(true)
    expect(isActiveNav(categories, "/admin/danh-muc-khac")).toBe(false)
  })

  it("chia nhóm; khu giới hạn vai trò bị ẩn hẳn với vai trò khác", () => {
    const common = [
      [null, "Tổng quan", "Lead"],
      ["Nội dung", "Khoá học", "Bài viết", "Lớp học thực tế", "Banner", "Thư viện ảnh"],
      ["Phân loại", "Danh mục", "Trường"],
    ]
    expect(labels(navFor("editor"))).toEqual([...common, ["Hệ thống", "Cài đặt site"]])
    expect(labels(navFor("admin"))).toEqual([...common, ["Hệ thống", "Cài đặt site", "Người dùng", "Nhật ký hoạt động"]])
  })

  it("điện thoại: ba khu hay dùng ở thanh đáy, mọi khu còn lại trong bảng Thêm", () => {
    for (const role of ["admin", "editor"] as const) {
      const { tabs, more } = phoneNavFor(role)
      expect(tabs.map((i) => i.label)).toEqual(["Tổng quan", "Lead", "Khoá học"])
      expect([...tabs, ...more].map((i) => i.label).sort()).toEqual(navFor(role).flatMap((g) => g.items.map((i) => i.label)).sort())
    }
  })
})
