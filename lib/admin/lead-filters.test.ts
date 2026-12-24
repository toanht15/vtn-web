import { describe, expect, it } from "vitest"

import { DEFAULT_LEAD_STATUS, LEAD_STATUSES, leadStatusBySlug, leadStatusLabel } from "@/lib/lead-status"

import { EMPTY_LEAD_FILTERS, hasExtraFilters, hasFoldedFilters, leadFiltersToParams, leadListHref, parseLeadFilters, parseLeadPage, phoneQuery } from "./lead-filters"

describe("trạng thái Lead (O6)", () => {
  it("mặc định theo O6: Mới → Đã liên hệ → Đã đăng ký / Không liên lạc được / Không quan tâm", () => {
    expect(LEAD_STATUSES.map((s) => s.label)).toEqual(["Mới", "Đã liên hệ", "Đã đăng ký", "Không liên lạc được", "Không quan tâm"])
    expect(DEFAULT_LEAD_STATUS).toBe("moi")
    expect(leadStatusBySlug("khong-quan-tam")).toBe("khong_quan_tam")
    expect(leadStatusBySlug("la")).toBeNull()
    expect(leadStatusLabel("da_lien_he")).toBe("Đã liên hệ")
  })
})

describe("bộ lọc màn Lead trên query string", () => {
  it("đọc rồi ghi lại ra đúng query string (vòng tròn)", () => {
    const qs = "trang-thai=da-lien-he&khoa=NVSP+M%E1%BA%A7m+non&nguon=Trang+ch%E1%BB%A7+%C2%B7+Ch%C3%A2n+trang&tu=2026-12-01&den=2026-12-17&q=An&trang=3"
    const params = new URLSearchParams(qs)
    const filters = parseLeadFilters(params)
    expect(filters).toEqual({
      status: "da_lien_he",
      callback: false,
      course: "NVSP Mầm non",
      source: "Trang chủ · Chân trang",
      from: "2026-12-01",
      to: "2026-12-17",
      q: "An",
    })
    expect(parseLeadPage(params)).toBe(3)
    expect(leadFiltersToParams(filters, 3).toString()).toBe(qs)
  })

  it("tab Hẹn gọi lại: không phải một trạng thái, giữ được các ô lọc khác", () => {
    const filters = parseLeadFilters({ "trang-thai": "hen-goi-lai", khoa: "NVSP" })
    expect(filters).toMatchObject({ status: null, callback: true, course: "NVSP" })
    expect(leadFiltersToParams(filters).toString()).toBe("trang-thai=hen-goi-lai&khoa=NVSP")
    // Slug của tab không được trùng trạng thái nào.
    expect(leadStatusBySlug("hen-goi-lai")).toBeNull()
  })

  it("nhận cả searchParams của Next (object, có thể là mảng)", () => {
    expect(parseLeadFilters({ q: ["  0901 ", "x"], "trang-thai": "moi" })).toMatchObject({ q: "0901", status: "moi" })
  })

  it("giá trị lạ bị bỏ qua, không lỗi; ngày đảo ngược thì đổi chỗ", () => {
    expect(parseLeadFilters({ "trang-thai": "xoa-het", tu: "2026-13-40", den: "hôm qua", trang: "-2" })).toEqual(EMPTY_LEAD_FILTERS)
    expect(parseLeadPage({ trang: "abc" })).toBe(1)
    expect(parseLeadFilters({ tu: "2026-12-17", den: "2026-12-01" })).toMatchObject({ from: "2026-12-01", to: "2026-12-17" })
  })

  it("link danh sách bỏ ô trống và trang 1", () => {
    expect(leadListHref("/admin/lead", EMPTY_LEAD_FILTERS)).toBe("/admin/lead")
    expect(leadListHref("/admin/lead", { ...EMPTY_LEAD_FILTERS, status: "moi" }, 1)).toBe("/admin/lead?trang-thai=moi")
    expect(hasExtraFilters({ ...EMPTY_LEAD_FILTERS, status: "moi" })).toBe(false)
    expect(hasExtraFilters({ ...EMPTY_LEAD_FILTERS, q: "An" })).toBe(true)
  })

  it("phần \"Thêm bộ lọc\" chỉ mở sẵn khi đang lọc theo nguồn hoặc ngày", () => {
    expect(hasFoldedFilters({ ...EMPTY_LEAD_FILTERS, status: "moi", course: "NVSP", q: "An" })).toBe(false)
    expect(hasFoldedFilters({ ...EMPTY_LEAD_FILTERS, source: "Liên hệ" })).toBe(true)
    expect(hasFoldedFilters({ ...EMPTY_LEAD_FILTERS, from: "2026-12-01" })).toBe(true)
    expect(hasFoldedFilters({ ...EMPTY_LEAD_FILTERS, to: "2026-12-01" })).toBe(true)
  })

  it.each([
    ["0901 234 567", "0901234567"],
    ["090.123", "090123"],
    ["+84 901 234 567", "0901234567"],
    ["567", "567"],
    ["Nguyễn An", null],
    ["09", null],
  ])("ô tìm %s → SĐT %s", (q, phone) => {
    expect(phoneQuery(q)).toBe(phone)
  })
})
