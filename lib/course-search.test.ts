import { describe, expect, it } from "vitest"

import type { Category, Course, University } from "@/lib/types"
import { normalizeVietnamese, searchCourses } from "@/lib/course-search"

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

const courses: Course[] = [
  course("van-thu", { title: "Nghiệp vụ Văn thư Lưu trữ", categoryId: "van-thu", universityId: "nhan-van-hcm" }),
  course("tam-ly", { title: "Tư vấn học đường", summary: "Khoá tâm lý cho giáo viên", categoryId: "tam-ly", universityId: "noi-vu" }),
]

const opts = { courses, categories, universities }

describe("normalizeVietnamese", () => {
  it("bỏ dấu và lowercase", () => {
    expect(normalizeVietnamese("Văn Thư")).toBe("van thu")
  })

  it("đổi đ/Đ thành d", () => {
    expect(normalizeVietnamese("Đại học")).toBe("dai hoc")
  })

  it("trim khoảng trắng đầu/cuối", () => {
    expect(normalizeVietnamese("  Báo chí  ")).toBe("bao chi")
  })
})

describe("searchCourses", () => {
  it("trả về rỗng khi query rỗng hoặc chỉ khoảng trắng", () => {
    expect(searchCourses("", opts)).toEqual([])
    expect(searchCourses("   ", opts)).toEqual([])
  })

  it("trả về rỗng khi không khớp khoá nào", () => {
    expect(searchCourses("xyz không tồn tại", opts)).toEqual([])
  })

  it("khớp theo title", () => {
    expect(searchCourses("Văn thư", opts).map((r) => r.course.slug)).toEqual(["van-thu"])
  })

  it("khớp theo summary", () => {
    expect(searchCourses("giáo viên", opts).map((r) => r.course.slug)).toEqual(["tam-ly"])
  })

  it("khớp theo nhãn Category", () => {
    expect(searchCourses("lưu trữ", opts).map((r) => r.course.slug)).toEqual(["van-thu"])
  })

  it("khớp theo tên University (shortName)", () => {
    expect(searchCourses("Nội vụ", opts).map((r) => r.course.slug)).toEqual(["tam-ly"])
  })

  it("khớp theo tên University (fullName)", () => {
    expect(searchCourses("KHXH&NV", opts).map((r) => r.course.slug)).toEqual(["van-thu"])
  })

  it("khớp không phân biệt dấu (van thu → Văn thư)", () => {
    expect(searchCourses("van thu", opts).map((r) => r.course.slug)).toEqual(["van-thu"])
  })

  it("khớp không phân biệt hoa/thường", () => {
    expect(searchCourses("VĂN THƯ", opts).map((r) => r.course.slug)).toEqual(["van-thu"])
  })

  it("mỗi kết quả mang đúng University đã giải", () => {
    const [result] = searchCourses("Văn thư", opts)
    expect(result.university?.id).toBe("nhan-van-hcm")
  })
})
