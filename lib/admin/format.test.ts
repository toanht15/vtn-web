import { describe, expect, it } from "vitest"

import { adminToday, daysBetween, formatAdminDate, formatAdminDateTime, formatAdminTime, formatWait } from "./format"

describe("ngày giờ Trang quản trị (giờ Việt Nam)", () => {
  const now = new Date("2026-12-17T10:00:00Z")

  it("HH:mm theo giờ Việt Nam", () => {
    expect(formatAdminTime(new Date("2026-12-17T02:05:00Z"))).toBe("09:05")
    expect(formatAdminTime(new Date("2026-12-17T17:30:00Z"))).toBe("00:30")
  })

  it("cùng năm → dd/MM HH:mm; khác năm → dd/MM/yyyy", () => {
    expect(formatAdminDateTime(new Date("2026-03-04T01:02:00Z"), now)).toBe("04/03 08:02")
    expect(formatAdminDateTime(new Date("2025-12-31T18:00:00Z"), now)).toBe("01/01 01:00")
    expect(formatAdminDateTime(new Date("2025-06-01T00:00:00Z"), now)).toBe("01/06/2025")
  })

  it("hôm nay theo giờ Việt Nam", () => {
    expect(adminToday(new Date("2026-12-17T16:59:00Z"))).toBe("2026-12-17")
    expect(adminToday(new Date("2026-12-17T17:00:00Z"))).toBe("2026-12-18")
  })

  it("ngày: dd/MM cùng năm, dd/MM/yyyy khác năm; đếm ngày", () => {
    expect(formatAdminDate("2026-03-04", "2026-12-17")).toBe("04/03")
    expect(formatAdminDate("2027-01-09", "2026-12-17")).toBe("09/01/2027")
    expect(formatAdminDate("", "2026-12-17")).toBe("")
    expect(daysBetween("2026-12-17", "2027-01-01")).toBe(15)
    expect(daysBetween("2026-12-17", "2026-12-16")).toBe(-1)
  })

  it("Lead đã chờ bao lâu; quá 24 giờ là quá hạn", () => {
    const ago = (minutes: number) => formatWait(new Date(now.getTime() - minutes * 60_000), now)
    expect(ago(0)).toEqual({ text: "dưới 1 phút", overdue: false })
    expect(ago(-5)).toEqual({ text: "dưới 1 phút", overdue: false }) // đồng hồ máy chủ lệch
    expect(ago(59)).toEqual({ text: "59 phút", overdue: false })
    expect(ago(24 * 60 - 1)).toEqual({ text: "23 giờ", overdue: false })
    expect(ago(24 * 60)).toEqual({ text: "1 ngày", overdue: false })
    expect(ago(24 * 60 + 1)).toEqual({ text: "1 ngày", overdue: true })
    expect(ago(27 * 60)).toEqual({ text: "1 ngày 3 giờ", overdue: true })
    expect(ago(48 * 60)).toEqual({ text: "2 ngày", overdue: true })
    expect(ago(50 * 60)).toEqual({ text: "2 ngày 2 giờ", overdue: true })
  })
})
