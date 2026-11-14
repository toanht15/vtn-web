import { describe, expect, it } from "vitest"

import { classJournal, studentReviews } from "@/lib/data/class-journal"
import { courses } from "@/lib/data/courses"

// Bất biến: mỗi nhật ký/cảm nhận trỏ tới một khoá và một đợt có thật (CONTEXT.md → Nhật ký lớp học).
describe("dữ liệu Lớp học thực tế", () => {
  it("mỗi nhật ký trỏ tới khoá + đợt có thật", () => {
    for (const entry of [...classJournal, ...studentReviews]) {
      const course = courses.find((item) => item.slug === entry.courseSlug)
      expect(course, entry.courseSlug).toBeDefined()
      expect(course?.cohorts.map((item) => item.code), `${entry.courseSlug} ${entry.cohortCode}`).toContain(entry.cohortCode)
    }
  })

  it("slug nhật ký là duy nhất", () => {
    const slugs = classJournal.map((item) => item.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})
