import { describe, expect, it } from "vitest"

import { addDays, dayLabel, leadTrend, trendChange, trendStart } from "./lead-trend"

const TODAY = "2026-12-23"

describe("leadTrend", () => {
  it("đủ 30 ngày liền nhau tới hôm nay, ngày không có Lead bằng 0", () => {
    const { days, total, today } = leadTrend(new Map([["2026-12-23", 5], ["2026-12-01", 2]]), TODAY)
    expect(days).toHaveLength(30)
    expect(days[0].date).toBe("2026-11-24")
    expect(days.at(-1)).toEqual({ date: TODAY, label: "Thứ Tư, 23/12", count: 5, recent: true })
    days.slice(1).forEach((day, i) => expect(day.date).toBe(addDays(days[i].date, 1)))
    expect(days.filter((day) => day.count === 0)).toHaveLength(28)
    expect({ total, today }).toEqual({ total: 7, today: 5 })
  })

  it("7 ngày gần nhất tính cả hôm nay, so với đúng 7 ngày liền trước", () => {
    const counts = new Map([
      ["2026-12-23", 1], // hôm nay
      ["2026-12-17", 10], // ngày đầu của 7 ngày gần nhất
      ["2026-12-16", 100], // ngày cuối của 7 ngày trước đó
      ["2026-12-10", 1000], // ngày đầu của 7 ngày trước đó
      ["2026-12-09", 10_000], // ngoài cả hai
    ])
    const trend = leadTrend(counts, TODAY)
    expect(trend).toMatchObject({ recent: 11, previous: 1100 })
    expect(trend.days.filter((day) => day.recent).map((day) => day.date)).toEqual(Array.from({ length: 7 }, (_, i) => addDays("2026-12-17", i)))
  })

  it("ngày ngoài khoảng 30 ngày không tính; qua năm mới vẫn liền ngày", () => {
    expect(leadTrend(new Map([["2026-11-23", 9]]), TODAY).total).toBe(0)
    expect(trendStart("2027-01-05")).toBe("2026-12-07")
    expect(dayLabel("2026-12-27", "2027-01-05")).toBe("Chủ Nhật, 27/12/2026")
  })
})

describe("trendChange", () => {
  it("Tăng / Giảm / Bằng", () => {
    expect(trendChange({ recent: 28, previous: 22 })).toBe("Tăng 6 so với 7 ngày trước đó")
    expect(trendChange({ recent: 3, previous: 10 })).toBe("Giảm 7 so với 7 ngày trước đó")
    expect(trendChange({ recent: 4, previous: 4 })).toBe("Bằng 7 ngày trước đó")
  })
})
