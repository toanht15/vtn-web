import { describe, expect, it } from "vitest"

import type { Cohort, Course } from "@/lib/types"
import { courseBySlug, courseDisplayTitle, coursePath, courseSchema, currentCohort, formatCountdown, relatedCourses, defaultCategoryId, featuredCourse, registrationDeadline } from "@/lib/course-catalog"

function cohort(code: string, startDate: string, overrides: Partial<Cohort> = {}): Cohort {
  return { code, startDate, schedule: "", sessionCount: 14, ...overrides }
}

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

const today = "2026-11-14"

describe("currentCohort — Đợt đang tuyển", () => {
  it("là đợt có ngày khai giảng gần nhất ở tương lai", () => {
    const vanThu = course("van-thu", {
      cohorts: [cohort("K38", "2026-11-02"), cohort("K40", "2027-01-11"), cohort("K39", "2026-12-07")],
    })
    expect(currentCohort(vanThu, today)?.code).toBe("K39")
  })

  it("chưa biết ngày hôm nay (lúc prerender) → chưa chọn đợt nào", () => {
    const vanThu = course("van-thu", { cohorts: [cohort("K39", "2026-12-07")] })
    expect(currentCohort(vanThu, "")).toBeNull()
  })
})

describe("courseDisplayTitle — tên khoá kèm số đợt", () => {
  it("gắn số đợt của đợt đang tuyển vào tên khoá", () => {
    const vanThu = course("van-thu", { title: "Nghiệp vụ Văn thư – Lưu trữ", cohorts: [cohort("K39", "2026-12-07")] })
    expect(courseDisplayTitle(vanThu, today)).toBe("Nghiệp vụ Văn thư – Lưu trữ (Khóa 39)")
  })

  it("không còn đợt sắp khai giảng thì chỉ hiện tên khoá", () => {
    const vanThu = course("van-thu", { title: "Báo chí", cohorts: [cohort("K8", "2026-01-05")] })
    expect(courseDisplayTitle(vanThu, today)).toBe("Báo chí")
  })
})

describe("registrationDeadline — hạn đăng ký của đợt đang tuyển", () => {
  it("lấy hạn của đợt đang tuyển, không phải của đợt khác", () => {
    const vanThu = course("van-thu", {
      cohorts: [
        cohort("K39", "2026-12-07", { registrationDeadline: "2026-11-30" }),
        cohort("K40", "2027-01-11", { registrationDeadline: "2027-01-04" }),
      ],
    })
    expect(registrationDeadline(vanThu, today)).toBe("2026-11-30")
  })

  it("đợt đang tuyển đã hết hạn đăng ký → không có đồng hồ", () => {
    const vanThu = course("van-thu", {
      cohorts: [cohort("K39", "2026-12-07", { registrationDeadline: "2026-11-10" })],
    })
    expect(registrationDeadline(vanThu, today)).toBeNull()
  })

  it("đợt đang tuyển không nhập hạn → không có đồng hồ", () => {
    const vanThu = course("van-thu", { cohorts: [cohort("K39", "2026-12-07")] })
    expect(registrationDeadline(vanThu, today)).toBeNull()
  })
})

describe("featuredCourse — Khoá đại diện của danh mục", () => {
  const catalog = [
    course("van-thu-hn", { categoryId: "van-thu" }),
    course("van-thu-hcm", { categoryId: "van-thu", featured: true }),
    course("tam-ly", { categoryId: "tam-ly" }),
  ]

  it("bấm danh mục hiện khoá được đánh dấu đại diện", () => {
    expect(featuredCourse("van-thu", catalog)?.slug).toBe("van-thu-hcm")
  })

  it("danh mục chưa đánh dấu khoá nào thì lấy khoá đầu tiên của danh mục", () => {
    expect(featuredCourse("tam-ly", catalog)?.slug).toBe("tam-ly")
  })

  it("danh mục chưa có khoá → null (trang hiện trạng thái trống)", () => {
    expect(featuredCourse("tin-hoc", catalog)).toBeNull()
  })
})

describe("defaultCategoryId — danh mục mở sẵn khi vào trang", () => {
  const categories = [
    { id: "van-thu", label: "Văn thư lưu trữ" },
    { id: "tam-ly", label: "Tâm lý học đường" },
    { id: "kns", label: "Kỹ năng sống" },
  ]

  it("là danh mục có khoá đại diện sắp hết hạn đăng ký nhất", () => {
    const catalog = [
      course("van-thu", { categoryId: "van-thu", cohorts: [cohort("K39", "2026-12-07", { registrationDeadline: "2026-12-01" })] }),
      course("tam-ly", { categoryId: "tam-ly", cohorts: [cohort("K22", "2026-11-25", { registrationDeadline: "2026-11-20" })] }),
      course("kns", { categoryId: "kns" }),
    ]
    expect(defaultCategoryId(categories, catalog, today)).toBe("tam-ly")
  })

  it("không khoá đại diện nào còn hạn → danh mục đầu tiên", () => {
    expect(defaultCategoryId(categories, [course("kns", { categoryId: "kns" })], today)).toBe("van-thu")
  })

  it("chỉ xét khoá đại diện — khoá khác cùng danh mục còn hạn không kéo danh mục lên", () => {
    const catalog = [
      course("kns", { categoryId: "kns", featured: true }),
      course("kns-hn", { categoryId: "kns", cohorts: [cohort("K5", "2026-11-25", { registrationDeadline: "2026-11-20" })] }),
    ]
    expect(defaultCategoryId(categories, catalog, today)).toBe("van-thu")
  })
})

describe("courseBySlug — trang /khoa-hoc/<slug>", () => {
  const catalog = [
    course("van-thu-hcm", { categoryId: "van-thu", featured: true }),
    course("van-thu-hn", { categoryId: "van-thu" }),
  ]

  it("trả đúng khoá theo slug, kể cả khi không phải khoá đại diện", () => {
    expect(courseBySlug("van-thu-hn", catalog)?.slug).toBe("van-thu-hn")
  })

  it("slug rỗng hoặc không tồn tại → null (giữ lựa chọn mặc định)", () => {
    expect(courseBySlug("", catalog)).toBeNull()
    expect(courseBySlug("khong-co", catalog)).toBeNull()
  })
})

describe("relatedCourses — Khoá học liên quan (COURSE-06)", () => {
  const catalog = [
    course("a", { categoryId: "van-thu" }),
    course("b", { categoryId: "tam-ly" }),
    course("c", { categoryId: "van-thu" }),
    course("d", { categoryId: "kns" }),
  ]

  it("mọi khoá khác, khoá cùng danh mục xếp trước", () => {
    expect(relatedCourses("a", catalog).map((item) => item.slug)).toEqual(["c", "b", "d"])
  })
})

describe("formatCountdown — \"Thời gian đăng ký còn lại\"", () => {
  const second = 1000
  const day = 86_400 * second

  it("ngày + giờ:phút:giây có số 0 đứng trước", () => {
    expect(formatCountdown(5 * day + 4 * 3600 * second + 59 * 60 * second + 55 * second)).toBe("5 ngày 04:59:55")
  })

  it("dưới một ngày thì bỏ phần ngày", () => {
    expect(formatCountdown(3 * 60 * second + 7 * second)).toBe("00:03:07")
  })

  it("hết giờ hoặc âm → 00:00:00", () => {
    expect(formatCountdown(-5 * second)).toBe("00:00:00")
  })
})

describe("coursePath — trang riêng của khoá (ADR-0011)", () => {
  it("trỏ tới /khoa-hoc/<slug>", () => {
    expect(coursePath("nghiep-vu-su-pham-hcm")).toBe("/khoa-hoc/nghiep-vu-su-pham-hcm")
  })
})

describe("courseSchema — JSON-LD schema.org Course", () => {
  const siteUrl = "https://www.viettinhnguyen.vn"
  const subject = course("van-thu-hcm", {
    title: "Văn thư lưu trữ",
    summary: "Khoá bồi dưỡng nghiệp vụ văn thư.",
    image: "/course/van-thu.jpg",
    certificate: "Chứng chỉ Văn thư lưu trữ",
    cohorts: [cohort("K36", "2026-11-01"), cohort("K37", "2027-01-10"), cohort("K38", "2027-03-01")],
  })

  it("đủ trường Google cần: name, description, provider; ảnh và url tuyệt đối", () => {
    expect(courseSchema(subject, { siteUrl, providerName: "Việt Tinh Nguyên", today: "2026-12-16" })).toEqual({
      "@context": "https://schema.org",
      "@type": "Course",
      name: "Văn thư lưu trữ",
      description: "Khoá bồi dưỡng nghiệp vụ văn thư.",
      url: `${siteUrl}/khoa-hoc/van-thu-hcm`,
      image: `${siteUrl}/course/van-thu.jpg`,
      provider: { "@type": "Organization", name: "Việt Tinh Nguyên", url: siteUrl },
      educationalCredentialAwarded: "Chứng chỉ Văn thư lưu trữ",
      hasCourseInstance: [{ "@type": "CourseInstance", name: "Khóa 37", startDate: "2027-01-10", url: `${siteUrl}/khoa-hoc/van-thu-hcm` }],
    })
  })

  it("khoá Ngừng tuyển hoặc chưa có đợt sắp khai giảng → không có hasCourseInstance", () => {
    const context = { siteUrl, providerName: "Việt Tinh Nguyên", today: "2026-12-16" }
    expect(courseSchema(subject, { ...context, stopped: true })).not.toHaveProperty("hasCourseInstance")
    expect(courseSchema({ ...subject, cohorts: [] }, context)).not.toHaveProperty("hasCourseInstance")
  })

  it("summary trống → description lấy tên khoá (description là trường bắt buộc)", () => {
    expect(courseSchema({ ...subject, summary: "" }, { siteUrl, providerName: "VTN", today: "2026-12-16" }).description).toBe("Văn thư lưu trữ")
  })
})
