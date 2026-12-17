import { describe, expect, it } from "vitest"

import { ADMIN_NAV, isActiveNav, navFor } from "./nav"

describe("sidebar Trang quản trị", () => {
  it("mục đang mở gồm cả trang con; Tổng quan chỉ khi đúng /admin", () => {
    const [home, , categories] = ADMIN_NAV
    expect(isActiveNav(home, "/admin")).toBe(true)
    expect(isActiveNav(home, "/admin/danh-muc")).toBe(false)
    expect(isActiveNav(categories, "/admin/danh-muc/moi")).toBe(true)
    expect(isActiveNav(categories, "/admin/danh-muc-khac")).toBe(false)
  })

  it("khu giới hạn vai trò bị ẩn hẳn với vai trò khác", () => {
    expect(navFor("editor").map((i) => i.label)).toEqual([
      "Tổng quan",
      "Khoá học",
      "Danh mục",
      "Trường",
      "Bài viết",
      "Lớp học thực tế",
      "Banner",
      "Thư viện ảnh",
      "Lead",
      "Cài đặt site",
    ])
    expect(navFor("admin").map((i) => i.label)).toEqual([
      "Tổng quan",
      "Khoá học",
      "Danh mục",
      "Trường",
      "Bài viết",
      "Lớp học thực tế",
      "Banner",
      "Thư viện ảnh",
      "Lead",
      "Cài đặt site",
      "Người dùng",
      "Nhật ký hoạt động",
    ])
  })
})
