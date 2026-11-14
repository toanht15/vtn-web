import { describe, expect, it } from "vitest"

import { leadSource, validateLead } from "@/lib/lead"

const valid = { name: "Nguyễn Văn An", phone: "0382602840", source: "Trang chủ · Chân trang" }

describe("validateLead — kiểm tra Lead (CONTEXT.md → Lead)", () => {
  it("Lead hợp lệ chỉ cần họ tên + số điện thoại + nguồn", () => {
    const result = validateLead(valid)
    expect(result.ok).toBe(true)
  })
  it("họ tên dưới 2 ký tự → báo lỗi đúng câu nhắc", () => {
    const result = validateLead({ ...valid, name: " A " })
    expect(result).toEqual({ ok: false, errors: { name: "Vui lòng nhập họ và tên" } })
  })

  it("số điện thoại phải gồm 9–11 chữ số", () => {
    for (const phone of ["03826", "038260284012", "0382-602-840", ""]) {
      const result = validateLead({ ...valid, phone })
      expect(result.ok ? null : result.errors.phone, phone).toBe("Số điện thoại gồm 9–11 chữ số")
    }
  })

  it("email để trống thì bỏ qua, có nhập thì phải đúng dạng", () => {
    expect(validateLead({ ...valid, email: "" }).ok).toBe(true)
    const result = validateLead({ ...valid, email: "an@" })
    expect(result.ok ? null : result.errors.email).toBe("Email chưa đúng định dạng")
  })

  it("giữ các trường tuỳ chọn đã nhập, bỏ khoảng trắng thừa", () => {
    const result = validateLead({ ...valid, name: "  Nguyễn Văn An ", course: " Văn thư (Khóa 39) ", gender: "Nữ" })
    expect(result).toEqual({
      ok: true,
      lead: { name: "Nguyễn Văn An", phone: "0382602840", course: "Văn thư (Khóa 39)", gender: "Nữ", source: valid.source },
    })
  })

  it("báo cùng lúc mọi trường sai", () => {
    const result = validateLead({ name: "", phone: "1", source: "x" })
    expect(result.ok ? [] : Object.keys(result.errors).sort()).toEqual(["name", "phone"])
  })
})

describe("leadSource — Nguồn của Lead", () => {
  it("ghép trang · vị trí nút · bài", () => {
    expect(leadSource("/lop-hoc-thuc-te", "Cột phải", "Giới thiệu VTN")).toBe("Lớp học thực tế · Cột phải · Giới thiệu VTN")
  })

  it("trang bài viết lấy slug bài làm phần cuối khi không truyền bài", () => {
    expect(leadSource("/blog/giam-200k-khoa-hoc", "Nút Nhận tư vấn ngay")).toBe("Bài viết · Nút Nhận tư vấn ngay · giam-200k-khoa-hoc")
  })

  it("trang chủ và đường dẫn lạ", () => {
    expect(leadSource("/", "Chân trang")).toBe("Trang chủ · Chân trang")
    expect(leadSource("/khac", "Nút")).toBe("/khac · Nút")
  })
})
