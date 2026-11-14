import { describe, expect, it } from "vitest"

import { vnNoBreak } from "@/lib/vn-text"

const NBSP = " "

describe("vnNoBreak — ngắt dòng tiếng Việt", () => {
  it("không tách các cụm cố định", () => {
    expect(vnNoBreak("Học tập suốt đời cùng Việt Tinh Nguyên ngay hôm nay")).toContain(`Việt${NBSP}Tinh${NBSP}Nguyên`)
    expect(vnNoBreak("Nghiệp vụ văn thư lưu trữ cho cán bộ")).toContain(`lưu${NBSP}trữ`)
    expect(vnNoBreak("Đăng ký khóa bồi dưỡng ngay hôm nay")).toContain(`khóa${NBSP}bồi${NBSP}dưỡng`)
  })

  it("không tách \"Khóa 29\"", () => {
    expect(vnNoBreak("Văn thư (Khóa 29) khai giảng tháng sau")).toContain(`(Khóa${NBSP}29)`)
  })

  it("không để một từ đơn ở dòng cuối", () => {
    expect(vnNoBreak("Đăng ký dễ dàng, học tập an tâm").endsWith(`an${NBSP}tâm`)).toBe(true)
  })

  it("dấu – nằm cuối dòng trên (dính vào chữ đứng trước)", () => {
    expect(vnNoBreak("Văn thư – Lưu trữ cho người mới bắt đầu")).toContain(`Văn thư${NBSP}– Lưu`)
  })
})
