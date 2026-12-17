import { randomUUID } from "node:crypto"

import { describe, expect, it } from "vitest"

import { registrationDeadline } from "@/lib/course-catalog"
import { courses } from "@/lib/site-data"

import { currentCohortLabel } from "./course-cohort-label"

const cohort = (code: string, startDate: string, registrationDeadline = "") => ({
  id: randomUUID(),
  code,
  startDate,
  registrationDeadline,
  sessionCount: 1,
  schedule: "Tối",
})

describe("nhãn Đợt đang tuyển", () => {
  const today = "2026-12-17"

  it("đợt khai giảng gần nhất ở tương lai, kèm hạn đăng ký và số ngày còn lại", () => {
    const label = currentCohortLabel([cohort("K1", "2026-12-01"), cohort("K3", "2027-03-01"), cohort("K2", "2027-01-15", "2027-01-10")], today)
    expect(label).toEqual({ code: "K2", detail: "hạn 10/01/2027 · còn 24 ngày", short: "còn 24 ngày", countdown: true })
  })

  it("hạn đã qua (vẫn là đợt đang tuyển) → không đếm ngược; không có hạn → ngày khai giảng", () => {
    expect(currentCohortLabel([cohort("K2", "2027-01-15", "2026-12-10")], today)).toEqual({ code: "K2", detail: "hết hạn đăng ký", short: "hết hạn đăng ký", countdown: false })
    expect(currentCohortLabel([cohort("K2", "2026-12-20")], today)).toEqual({ code: "K2", detail: "khai giảng 20/12", short: "chưa có hạn đăng ký", countdown: false })
    expect(currentCohortLabel([cohort("K2", "2026-12-20", "2026-12-17")], today)?.detail).toBe("hạn 17/12 · hết hạn hôm nay")
  })

  it("không có đợt nào ở tương lai → null", () => {
    expect(currentCohortLabel([cohort("K1", today)], today)).toBeNull()
  })

  it("đếm ngược khớp site với mọi khoá seed", () => {
    for (const course of courses) {
      const label = currentCohortLabel(
        course.cohorts.map((k) => ({ id: randomUUID(), ...k, registrationDeadline: k.registrationDeadline ?? "" })),
        today,
      )
      expect(label?.countdown ?? false).toBe(registrationDeadline(course, today) !== null)
    }
  })
})
