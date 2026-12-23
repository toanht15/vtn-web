import { describe, expect, it } from "vitest"

import type { Category, Course, University } from "@/lib/types"
import { getCourseKnowledge as build, type CourseKnowledgeOptions } from "@/lib/course-knowledge"

// Trước mọi đợt trong các test chung; quy tắc theo ngày có nhóm test riêng ở cuối.
const TODAY = "2026-06-01"
const getCourseKnowledge = (options: CourseKnowledgeOptions, today = TODAY) => build(options, today)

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

describe("getCourseKnowledge — chỉ đợt sắp khai giảng, theo ngày hôm nay", () => {
  const cohort = (code: string, startDate: string, registrationDeadline?: string) => ({
    code, startDate, registrationDeadline, sessionCount: 14, schedule: `lịch ${code}`,
  })
  const digest = (cohorts: Course["cohorts"], today: string) =>
    getCourseKnowledge({ courses: [course("van-thu", { cohorts })], categories, universities }, today)
  // Cố ý không theo thứ tự ngày.
  const cohorts = [cohort("K41", "2027-03-01", "2027-02-20"), cohort("K38", "2026-10-05", "2026-09-30"), cohort("K40", "2027-01-10", "2027-01-05")]

  it("bỏ đợt đã khai giảng, đánh dấu Đợt đang tuyển là đợt gần nhất, giữ đợt sau theo thứ tự ngày", () => {
    const text = digest(cohorts, "2026-12-23")
    expect(text).not.toContain("K38")
    expect(text).toContain("Đợt đang tuyển (đợt khai giảng gần nhất sắp tới): K40: khai giảng 2027-01-10, hạn đăng ký 2027-01-05, lịch K40")
    expect(text).toContain("Các đợt sau đó:\n- K41: khai giảng 2027-03-01, hạn đăng ký 2027-02-20, lịch K41")
  })

  it("đợt khai giảng đúng hôm nay không còn là đợt sắp tới (cùng quy tắc currentCohort)", () => {
    expect(digest(cohorts, "2027-01-10")).not.toContain("K40")
    expect(digest(cohorts, "2027-01-09")).toContain("K40")
  })

  it("không còn đợt nào sắp tới → nói rõ chưa có lịch khai giảng, không nhắc đợt cũ", () => {
    for (const text of [digest(cohorts, "2027-06-01"), digest([], "2026-12-23")]) {
      expect(text).toContain("Chưa có lịch khai giảng đợt mới")
      expect(text).not.toMatch(/K\d\d/)
    }
  })

  it("hạn đăng ký đã qua thì ghi là đã hết hạn; đúng ngày hạn vẫn còn hạn", () => {
    expect(digest(cohorts, "2027-01-05")).toContain("hạn đăng ký 2027-01-05")
    expect(digest(cohorts, "2027-01-05")).not.toContain("đã hết hạn")
    expect(digest(cohorts, "2027-01-06")).toContain("K40: khai giảng 2027-01-10, đã hết hạn đăng ký (hạn cũ 2027-01-05)")
  })
})
