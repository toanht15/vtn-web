import { describe, expect, it } from "vitest"

import { todayInVietnam } from "@/lib/vietnam-date"

describe("todayInVietnam — ngày theo giờ Việt Nam, không theo giờ server (container chạy UTC)", () => {
  it("17:00 UTC là đã sang ngày mới ở Việt Nam", () => {
    expect(todayInVietnam(new Date("2026-12-23T16:59:59Z"))).toBe("2026-12-23")
    expect(todayInVietnam(new Date("2026-12-23T17:00:00Z"))).toBe("2026-12-24")
  })
})
