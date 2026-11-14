import { describe, expect, it } from "vitest"

import { categories, courses } from "@/lib/data/courses"
import { listedCategories } from "@/lib/course-catalog"

// Bất biến của dữ liệu khoá học thật (xem CONTEXT.md, ADR-0006).
describe("dữ liệu khoá học", () => {
  it("thanh danh mục có đúng 12 danh mục theo bản dựng v0.3, đúng thứ tự", () => {
    expect(listedCategories(categories).map((item) => item.label)).toEqual([
      "Văn thư lưu trữ",
      "Kế toán trưởng Hành chính sự nghiệp",
      "Báo chí",
      "Tâm lý học đường",
      "Kỹ năng sống",
      "Chuyên viên",
      "Chuyên viên chính",
      "NVSP các cấp",
      "CDNN Giáo viên",
      "Tiếng Anh (A1 - B2)",
      "Tin học",
      "Kế toán",
    ])
  })

  it("slug khoá là duy nhất", () => {
    const slugs = courses.map((item) => item.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it("mọi khoá trỏ tới một danh mục có thật", () => {
    const ids = new Set(categories.map((item) => item.id))
    for (const course of courses) expect(ids, course.slug).toContain(course.categoryId)
  })

  it("mỗi danh mục có tối đa một khoá đại diện", () => {
    for (const category of categories) {
      const featured = courses.filter((item) => item.categoryId === category.id && item.featured)
      expect(featured.length, category.id).toBeLessThanOrEqual(1)
    }
  })

  it("mã đợt trong một khoá là duy nhất", () => {
    for (const course of courses) {
      const codes = course.cohorts.map((item) => item.code)
      expect(new Set(codes).size, course.slug).toBe(codes.length)
    }
  })
})
