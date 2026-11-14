import { describe, expect, it } from "vitest"

import type { ClassJournalEntry } from "@/lib/types"
import { journalCourseFilters, journalFeed } from "@/lib/class-journal"

function entry(slug: string, courseSlug: string, date: string): ClassJournalEntry {
  return {
    slug,
    type: "Bế giảng",
    courseSlug,
    cohortCode: "K1",
    date,
    place: "",
    mode: "",
    students: 0,
    certificate: "",
    title: slug,
    body: "",
    photos: [],
  }
}

const entries = [entry("a", "van-thu", "2026-09-01"), entry("b", "nvsp", "2026-10-01"), entry("c", "van-thu", "2026-10-20")]

describe("journalFeed — Bảng tin Lớp học thực tế", () => {
  it("mới nhất trước", () => {
    expect(journalFeed(entries).map((item) => item.slug)).toEqual(["c", "b", "a"])
  })

  it("lọc theo khoá", () => {
    expect(journalFeed(entries, "van-thu").map((item) => item.slug)).toEqual(["c", "a"])
  })
})

describe("journalCourseFilters — nút lọc theo khoá", () => {
  it("mỗi khoá có nhật ký một nút, kèm số bài, theo thứ tự xuất hiện mới nhất", () => {
    expect(journalCourseFilters(entries)).toEqual([
      { courseSlug: "van-thu", count: 2 },
      { courseSlug: "nvsp", count: 1 },
    ])
  })
})
