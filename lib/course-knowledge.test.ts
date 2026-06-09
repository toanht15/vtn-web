import { describe, expect, it } from "vitest"

import type { Category, Course, University } from "@/lib/types"
import { getCourseKnowledge } from "@/lib/course-knowledge"

function course(slug: string, overrides: Partial<Course> = {}): Course {
  return {
    slug,
    title: slug,
    categoryId: "van-thu",
    universityId: "nhan-van-hcm",
    summary: "",
    image: "",
    registrationDeadline: "2099-01-01",
    instructors: "",
    info: "",
    syllabus: "",
    cohorts: [],
    ...overrides,
  }
}

const categories: Category[] = [
  { id: "van-thu", label: "Văn thư lưu trữ" },
  { id: "tam-ly", label: "Tâm lý học đường" },
]

const universities: University[] = [
  { id: "nhan-van-hcm", shortName: "Đại học Nhân văn\nHồ Chí Minh", fullName: "Trường ĐH KHXH&NV, ĐHQG-HCM" },
  { id: "noi-vu", shortName: "Đại học Nội vụ\nHà Nội", fullName: "Trường Đại học Nội vụ Hà Nội" },
]

describe("getCourseKnowledge", () => {
  it("đưa title, nhãn Category, tên University đã resolve và summary của mỗi khoá vào digest", () => {
    const digest = getCourseKnowledge({
      courses: [
        course("van-thu", {
          title: "Nghiệp vụ Văn thư Lưu trữ",
          summary: "Khoá luyện chứng chỉ văn thư",
          categoryId: "van-thu",
          universityId: "nhan-van-hcm",
        }),
      ],
      categories,
      universities,
    })

    expect(digest).toContain("Nghiệp vụ Văn thư Lưu trữ")
    expect(digest).toContain("Văn thư lưu trữ")
    expect(digest).toContain("Trường ĐH KHXH&NV, ĐHQG-HCM")
    expect(digest).toContain("Khoá luyện chứng chỉ văn thư")
  })

  it("liệt kê tất cả các khoá", () => {
    const digest = getCourseKnowledge({
      courses: [
        course("van-thu", { title: "Văn thư", categoryId: "van-thu", universityId: "nhan-van-hcm" }),
        course("tam-ly", { title: "Tâm lý học đường", categoryId: "tam-ly", universityId: "noi-vu" }),
      ],
      categories,
      universities,
    })

    expect(digest).toContain("Văn thư")
    expect(digest).toContain("Tâm lý học đường")
    expect(digest).toContain("Trường Đại học Nội vụ Hà Nội")
  })

  it("không vỡ khi category/university không resolve được", () => {
    const digest = getCourseKnowledge({
      courses: [course("la", { title: "Khoá lạ", categoryId: "khong-co", universityId: "khong-co" })],
      categories,
      universities,
    })

    expect(digest).toContain("Khoá lạ")
  })

  it("trả về chuỗi rỗng khi không có khoá nào", () => {
    expect(getCourseKnowledge({ courses: [], categories, universities })).toBe("")
  })
})
