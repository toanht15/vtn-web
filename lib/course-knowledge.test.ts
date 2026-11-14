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
    audience: "",
    certificate: "",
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

  it("đưa nguyên văn info và syllabus vào digest (không suy diễn)", () => {
    const digest = getCourseKnowledge({
      courses: [
        course("van-thu", {
          info: "**Đối tượng học:** cán bộ văn thư.\n\n**Chứng chỉ:** do trường cấp.",
          syllabus: "**Chuyên đề 1:** Tổng quan văn thư.",
        }),
      ],
      categories,
      universities,
    })

    expect(digest).toContain("**Đối tượng học:** cán bộ văn thư.")
    expect(digest).toContain("**Chứng chỉ:** do trường cấp.")
    expect(digest).toContain("**Chuyên đề 1:** Tổng quan văn thư.")
  })

  it("liệt kê các Cohort kèm code, startDate và schedule", () => {
    const digest = getCourseKnowledge({
      courses: [
        course("van-thu", {
          cohorts: [
            { code: "K34", startDate: "2026-06-29", sessionCount: 14, schedule: "14 buổi, học thứ 2 – 4 – 6." },
            { code: "K35", startDate: "2026-08-10", sessionCount: 14, schedule: "14 buổi, học thứ 3 – 5 – 7." },
          ],
        }),
      ],
      categories,
      universities,
    })

    expect(digest).toContain("K34")
    expect(digest).toContain("2026-06-29")
    expect(digest).toContain("14 buổi, học thứ 2 – 4 – 6.")
    expect(digest).toContain("K35")
    expect(digest).toContain("2026-08-10")
  })

  it("đưa hạn đăng ký của từng đợt vào digest", () => {
    const digest = getCourseKnowledge({
      courses: [
        course("van-thu", {
          cohorts: [{ code: "K40", startDate: "2027-02-10", registrationDeadline: "2027-02-03", sessionCount: 14, schedule: "tối 2-4-6" }],
        }),
      ],
      categories,
      universities,
    })

    expect(digest).toContain("2027-02-03")
  })

  it("đưa Đối tượng học và Chứng chỉ vào digest (không còn nằm trong info)", () => {
    const digest = getCourseKnowledge({
      courses: [course("van-thu", { audience: "cán bộ văn thư chưa có chứng chỉ", certificate: "do Trường ĐH KHXH&NV cấp" })],
      categories,
      universities,
    })

    expect(digest).toContain("Đối tượng học: cán bộ văn thư chưa có chứng chỉ")
    expect(digest).toContain("Chứng chỉ: do Trường ĐH KHXH&NV cấp")
  })

  it("khoá không có cohort vẫn xử lý gọn, không lỗi", () => {
    const digest = getCourseKnowledge({
      courses: [course("van-thu", { title: "Khoá chưa mở đợt", cohorts: [] })],
      categories,
      universities,
    })

    expect(digest).toContain("Khoá chưa mở đợt")
  })
})
