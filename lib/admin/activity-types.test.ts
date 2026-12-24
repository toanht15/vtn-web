import { describe, expect, it } from "vitest"

import { ACTIVITY_PARAMS, activityListHref, parseActivityParams } from "./activity"
import { ACTIVITY_TYPES, activityActionLabel, activityDetail, activityHref, activityType } from "./activity-types"
import { ENTITIES } from "./entities"
import { LEAD_ENTITY } from "./leads"
import { MEDIA_TYPE } from "./media"
import { USER_ENTITY } from "./users"

describe("loại nội dung của Nhật ký hoạt động / Tổng quan (#172)", () => {
  it("mọi loại mục Nháp / Xuất bản và mọi loại ghi nhật ký khác đều có tên + khu admin", () => {
    for (const type of [...Object.keys(ENTITIES), USER_ENTITY, LEAD_ENTITY, MEDIA_TYPE]) {
      expect(ACTIVITY_TYPES[type], type).toBeDefined()
      expect(ACTIVITY_TYPES[type].section, type).toMatch(/^\/admin\//)
    }
  })

  it("link tới trang của mục; mục đã xoá hoặc loại lạ thì không link", () => {
    expect(activityHref("course", "abc")).toBe("/admin/khoa-hoc/abc")
    expect(activityHref("lead", "abc", "status-change")).toBe("/admin/lead/abc")
    expect(activityHref("course", "abc", "delete")).toBeNull()
    expect(activityHref("la", "abc")).toBeNull()
    expect(activityType("la").label).toBe("la")
  })

  it("tên hành động: Xuất bản lần đầu khác Xuất bản thường; mã lạ giữ nguyên", () => {
    expect(activityActionLabel("publish", { changedFields: ["label"], created: false })).toBe("Xuất bản")
    expect(activityActionLabel("publish", { changedFields: [], created: true })).toBe("Xuất bản lần đầu")
    expect(activityActionLabel("role-change")).toBe("Đổi vai trò")
    expect(activityActionLabel("bi-an")).toBe("bi-an")
  })

  it("chi tiết: các trường đổi theo nhãn của form, vai trò, trạng thái Lead, ghi chú", () => {
    expect(activityDetail("category", "publish", { changedFields: ["label", "slug"], created: false })).toBe("Đổi: Tên danh mục, Đường dẫn")
    expect(activityDetail("category", "publish", { changedFields: ["label"], created: true })).toBe("")
    expect(activityDetail("la", "publish", { changedFields: ["x"] })).toBe("Đổi: x")
    expect(activityDetail("user", "role-change", { from: "editor", to: "admin" })).toBe("Biên tập viên → Quản trị viên")
    expect(activityDetail("user", "invite", { role: "editor" })).toBe("Vai trò: Biên tập viên")
    expect(activityDetail("lead", "status-change", { from: "moi", to: "da_lien_he" })).toBe("Mới → Đã liên hệ")
    expect(activityDetail("lead", "status-change", { from: "moi", to: "da_lien_he", callBackFrom: null, callBackTo: "2026-12-25T02:00:00.000Z" })).toBe(
      "Mới → Đã liên hệ, hẹn gọi lại 09:00 25/12/2026",
    )
    expect(activityDetail("lead", "callback", { from: null, to: "2026-12-25T02:00:00.000Z" })).toBe("Hẹn gọi lại 09:00 25/12/2026")
    expect(activityDetail("lead", "note", { note: "" })).toBe("Xoá ghi chú")
    expect(activityDetail("media", "upload", { width: 800, height: 600 })).toBe("800 × 600")
    expect(activityDetail("course", "delete", { published: false })).toMatch(/chưa từng xuất bản/)
    // detail hỏng (dữ liệu cũ) không làm vỡ trang
    expect(activityDetail("course", "publish", null)).toBe("")
    expect(activityDetail("course", "publish", "chuỗi")).toBe("")
  })

  it("Xuất CSV Lead (#199): không link tới mục nào; chi tiết là bộ lọc, chuỗi tìm chỉ còn \"có tìm\"", () => {
    expect(activityHref("lead", null, "export")).toBeNull()
    expect(activityActionLabel("export")).toBe("Xuất CSV")
    expect(activityDetail("lead", "export", { count: 3, filters: { course: "NVSP", to: "2026-12-31" } })).toBe("Khoá: NVSP; Đến 31/12/2026")
    expect(activityDetail("lead", "export", { count: 3, filters: { from: "2026-01-02", search: true } })).toBe("Từ 02/01/2026; Có tìm theo từ khoá")
    expect(activityDetail("lead", "export", { count: 0, filters: {} })).toBe("Toàn bộ Lead (không lọc)")
  })
})

describe("bộ lọc Nhật ký hoạt động trên query string", () => {
  const id = "5f0c2a8e-1b2c-4d3e-8f90-123456789abc"

  it("đọc người (uuid), loại, trang; giá trị lạ bị bỏ", () => {
    expect(parseActivityParams({ nguoi: id, loai: "blog-post", trang: "3" })).toEqual({ filters: { actorId: id, entityType: "blog-post" }, page: 3 })
    expect(parseActivityParams({ nguoi: "x' or 1=1", loai: "Bài viết", trang: "-2" })).toEqual({ filters: { actorId: null, entityType: null }, page: 1 })
    expect(parseActivityParams({ nguoi: [id, "khac"] }).filters.actorId).toBe(id)
  })

  it("link giữ bộ lọc, bỏ ô trống và trang 1", () => {
    expect(activityListHref("/admin/nhat-ky-hoat-dong", { actorId: null, entityType: null })).toBe("/admin/nhat-ky-hoat-dong")
    expect(activityListHref("/admin/nhat-ky-hoat-dong", { actorId: id, entityType: "lead" }, 2)).toBe(
      `/admin/nhat-ky-hoat-dong?${ACTIVITY_PARAMS.actor}=${id}&${ACTIVITY_PARAMS.type}=lead&${ACTIVITY_PARAMS.page}=2`,
    )
  })
})
