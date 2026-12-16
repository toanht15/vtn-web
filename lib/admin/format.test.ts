import { describe, expect, it } from "vitest"

import { formatAdminDateTime, formatAdminTime } from "./format"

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
})
