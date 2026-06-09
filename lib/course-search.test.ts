import { describe, expect, it } from "vitest"

import type { Course } from "@/lib/types"
import { searchCourses } from "@/lib/course-search"

function course(slug: string, title: string): Course {
  return {
    slug,
    title,
    categoryId: "cat",
    universityId: "uni",
    summary: "",
    image: "",
    registrationDeadline: "2099-01-01",
    instructors: "",
    info: "",
    syllabus: "",
    cohorts: [],
  }
}

const courses: Course[] = [
  course("van-thu", "Nghiệp vụ Văn thư Lưu trữ"),
  course("bao-chi", "Nghiệp vụ Báo chí"),
  course("tam-ly", "Tâm lý học đường"),
]

describe("searchCourses (tracer bullet — title only)", () => {
  it("trả về rỗng khi query rỗng", () => {
    expect(searchCourses("", { courses })).toEqual([])
  })

  it("trả về rỗng khi query chỉ có khoảng trắng", () => {
    expect(searchCourses("   ", { courses })).toEqual([])
  })

  it("khớp theo title", () => {
    const result = searchCourses("Báo chí", { courses })
    expect(result.map((c) => c.slug)).toEqual(["bao-chi"])
  })

  it("khớp title không phân biệt hoa/thường", () => {
    const result = searchCourses("tâm lý", { courses })
    expect(result.map((c) => c.slug)).toEqual(["tam-ly"])
  })

  it("khớp một phần (substring) của title", () => {
    const result = searchCourses("nghiệp vụ", { courses })
    expect(result.map((c) => c.slug)).toEqual(["van-thu", "bao-chi"])
  })

  it("trả về rỗng khi không khớp khoá nào", () => {
    expect(searchCourses("không tồn tại xyz", { courses })).toEqual([])
  })
})
