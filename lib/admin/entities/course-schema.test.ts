import { randomUUID } from "node:crypto"

import { describe, expect, it } from "vitest"

import { validate } from "@/lib/admin-kit/publishing/data"
import { currentCohort } from "@/lib/course-catalog"
import { courses } from "@/lib/site-data"
import type { Course } from "@/lib/types"

import { type CourseData, cohortIssues, coursePublishSchema, courseDraftSchema, currentCohortOf, emptyCohort, isIsoDate } from "./course-schema"

const CATEGORY = "3f2c1b8e-2c43-4c1e-9a43-0d6f5b0f2a11"
const UNIVERSITY = "6a1d1c33-0f0e-4f6f-8c9c-3b1e2f9d7a01"
const MEDIA = "8b0f0c11-1111-4a2b-9c3d-0e1f2a3b4c5d"

/** Khoá trong lib/data như dữ liệu form đọc từ DB (lib/admin/entities/course.ts → toCourseData). */
const asData = (course: Course): CourseData => ({
  slug: course.slug,
  title: course.title,
  categoryId: CATEGORY,
  universityId: UNIVERSITY,
  status: "dang_tuyen",
  featured: course.featured ?? false,
  summary: course.summary,
  audience: course.audience,
  certificate: course.certificate,
  instructors: course.instructors,
  info: course.info,
  syllabus: course.syllabus,
  image: null,
  imagePath: course.image,
  cohorts: course.cohorts.map((cohort) => ({ id: randomUUID(), ...cohort, registrationDeadline: cohort.registrationDeadline ?? "" })),
})

const sample = () => asData(courses[0])

describe("Khoá học: schema Xuất bản", () => {
  it.each(courses.map((course) => [course.slug, course] as const))("khoá seed %s qua được, không bị đổi", (_slug, course) => {
    const data = asData(course)
    expect(validate(coursePublishSchema, data)).toEqual({ ok: true, data })
    expect(validate(courseDraftSchema, data)).toEqual({ ok: true, data })
  })

  it("thiếu ảnh (không ảnh Thư viện, không ảnh có sẵn) → lỗi ở trường ảnh", () => {
    expect(validate(coursePublishSchema, { ...sample(), imagePath: "" })).toEqual({ ok: false, errors: { image: "Chọn ảnh từ Thư viện ảnh." } })
  })

  it("ảnh Thư viện: bắt buộc alt; chọn ảnh thì bỏ ảnh có sẵn", () => {
    expect(validate(coursePublishSchema, { ...sample(), image: { mediaId: MEDIA, alt: " " } })).toEqual({
      ok: false,
      errors: { image: "Thiếu mô tả ảnh (alt).", "image.alt": "Thiếu mô tả ảnh (alt)." },
    })
    const result = validate(coursePublishSchema, { ...sample(), image: { mediaId: MEDIA, alt: "Lớp học" } })
    expect(result.ok && result.data.imagePath).toBe("")
  })

  it("khoá Ngừng tuyển không làm khoá đại diện", () => {
    expect(validate(coursePublishSchema, { ...sample(), status: "ngung_tuyen", featured: true })).toMatchObject({
      ok: false,
      errors: { featured: expect.stringContaining("Ngừng tuyển") },
    })
  })

  it("thiếu danh mục / trường / tên", () => {
    expect(validate(coursePublishSchema, { ...sample(), title: "", categoryId: "", universityId: "" })).toEqual({
      ok: false,
      errors: { title: "Nhập tên khoá học.", categoryId: "Chọn danh mục.", universityId: "Chọn trường cấp chứng chỉ." },
    })
  })

  it("lỗi Đợt nêu tên đợt", () => {
    const data = sample()
    data.cohorts[1] = { ...data.cohorts[1], startDate: "2026-02-30" }
    expect(validate(coursePublishSchema, data)).toEqual({
      ok: false,
      errors: { cohorts: `Đợt ${data.cohorts[1].code}: Ngày khai giảng không hợp lệ.` },
    })
  })
})

describe("Đợt", () => {
  it("báo lỗi từng ô: mã trống / trùng, ngày, số buổi, lịch học", () => {
    const a = { ...emptyCohort(randomUUID()), code: "K1", startDate: "2027-01-10", schedule: "Tối 2-4-6" }
    const b = { ...emptyCohort(randomUUID()), code: "K1", startDate: "", registrationDeadline: "2027-13-01", sessionCount: 0 }
    const c = emptyCohort(randomUUID())
    const issues = cohortIssues([a, b, c])
    expect(issues.has(a.id)).toBe(false)
    expect(issues.get(b.id)).toEqual({
      code: "Mã đợt trùng với đợt thứ 1.",
      startDate: "Nhập ngày khai giảng.",
      registrationDeadline: "Hạn đăng ký không hợp lệ.",
      sessionCount: "Số buổi phải từ 1 trở lên.",
      schedule: "Nhập lịch học.",
    })
    expect(issues.get(c.id)?.code).toBe("Nhập mã đợt, ví dụ K39.")
  })

  it("Xuất bản cắt khoảng trắng mã đợt và lịch học", () => {
    const data = sample()
    data.cohorts = [{ ...data.cohorts[0], code: " K99 ", schedule: " Tối thứ 7 " }]
    const result = validate(coursePublishSchema, data)
    expect(result.ok && result.data.cohorts[0]).toMatchObject({ code: "K99", schedule: "Tối thứ 7" })
  })

  it("ngày hợp lệ", () => {
    expect(isIsoDate("2028-02-29")).toBe(true)
    expect(isIsoDate("2027-02-29")).toBe(false)
    expect(isIsoDate("2027-1-01")).toBe(false)
  })

  it.each(["2026-01-01", "2026-12-17", "2027-03-01", "2030-01-01"])("Đợt đang tuyển khớp site (hôm nay %s)", (today) => {
    for (const course of courses) {
      const data = asData(course)
      expect(currentCohortOf(data.cohorts, today)?.code ?? null).toBe(currentCohort(course, today)?.code ?? null)
    }
  })

  it("Đợt đang tuyển bỏ qua đợt chưa có ngày hợp lệ", () => {
    const a = { ...emptyCohort(randomUUID()), code: "K1", startDate: "2027-05-01" }
    const b = { ...emptyCohort(randomUUID()), code: "K2", startDate: "" }
    const c = { ...emptyCohort(randomUUID()), code: "K3", startDate: "2027-02-01" }
    expect(currentCohortOf([a, b, c], "2026-12-17")?.id).toBe(c.id)
    expect(currentCohortOf([a, b, c], "2027-06-01")).toBeNull()
  })
})
