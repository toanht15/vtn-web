import { describe, expect, it } from "vitest"

import { COURSE_STATUS_FILTERS, filterList, matchesQuery, statusFilter } from "./status"

describe("màn danh sách: tab trạng thái + ô tìm", () => {
  const rows = [
    { name: "Văn thư lưu trữ", status: "published" as const },
    { name: "Báo chí", status: "changed" as const },
    { name: "Tin học", status: "draft" as const },
  ]

  it("tìm không phân biệt dấu, hoa thường; đ = d", () => {
    expect(matchesQuery("Văn thư lưu trữ", "VAN THU")).toBe(true)
    expect(matchesQuery("Đại học Vinh", "dai hoc")).toBe(true)
    expect(matchesQuery("Báo chí", "tin")).toBe(false)
  })

  it("đếm theo tab và lọc theo tab đang mở", () => {
    const result = filterList(rows, { filter: statusFilter("co-thay-doi"), query: "", name: (r) => r.name })
    expect(result.counts).toEqual({ "tat-ca": 3, "co-thay-doi": 1, nhap: 1, "da-xuat-ban": 1 })
    expect(result.rows.map((r) => r.name)).toEqual(["Báo chí"])
  })

  it("tab lạ → Tất cả; số đếm theo ô tìm", () => {
    const result = filterList(rows, { filter: statusFilter("?"), query: "a", name: (r) => r.name })
    expect(result.rows.map((r) => r.name)).toEqual(["Văn thư lưu trữ", "Báo chí"])
    expect(result.counts["tat-ca"]).toBe(2)
  })

  it("Khoá học có thêm tab Ngừng tuyển", () => {
    const courses = [...rows, { name: "Kế toán", status: "stopped" as const }]
    const filter = statusFilter("ngung-tuyen", COURSE_STATUS_FILTERS)
    const result = filterList(courses, { filter, query: "", name: (r) => r.name, filters: COURSE_STATUS_FILTERS })
    expect(result.counts).toEqual({ "tat-ca": 4, "co-thay-doi": 1, nhap: 1, "da-xuat-ban": 1, "ngung-tuyen": 1 })
    expect(result.rows.map((r) => r.name)).toEqual(["Kế toán"])
    expect(statusFilter("ngung-tuyen").slug).toBe("tat-ca")
  })
})
