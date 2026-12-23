import { describe, expect, it } from "vitest"

import { isHoneypotFilled, LEAD_HONEYPOT, leadSource, validateLead } from "@/lib/lead"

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

describe("validateLead — giới hạn độ dài (báo cáo review P0-2)", () => {
  const long = (length: number, char = "a") => char.repeat(length)

  it("họ tên tối đa 100 ký tự (tính sau khi bỏ khoảng trắng hai đầu)", () => {
    expect(validateLead({ ...valid, name: `  ${long(100)}  ` }).ok).toBe(true)
    expect(validateLead({ ...valid, name: long(101) })).toEqual({ ok: false, errors: { name: "Họ và tên tối đa 100 ký tự" } })
  })

  it("email tối đa 254 ký tự — dài hơn thì không phải email hợp lệ", () => {
    const email = (length: number) => `${long(length - "@vtn.vn".length)}@vtn.vn`
    expect(validateLead({ ...valid, email: email(254) }).ok).toBe(true)
    expect(validateLead({ ...valid, email: email(255) })).toEqual({ ok: false, errors: { email: "Email chưa đúng định dạng" } })
  })

  // Khoá quan tâm thường do site điền sẵn: tên khoá (tới 200 ký tự) + " (Khóa …)". Form "Gọi lại cho tôi" không
  // cho khách sửa ô này, nên quá dài thì cắt chứ không chặn, nếu không khách không bao giờ gửi được.
  it("khoá quan tâm quá 200 ký tự thì cắt bớt chứ không làm mất Lead", () => {
    const course = (value: string) => {
      const result = validateLead({ ...valid, course: value })
      return result.ok ? result.lead.course : result.errors
    }
    expect(course(long(200))).toBe(long(200))
    expect(course(`${long(200)} (Khóa 39)`)).toBe(long(200))
    expect(course(`${long(190)} (Khóa ${long(20, "K")})`)).toHaveLength(200)
  })

  it("cắt khoá không để sót nửa emoji hay khoảng trắng cuối (bộ lọc Lead so đúng nguyên văn, đã bỏ khoảng trắng)", () => {
    const emoji = validateLead({ ...valid, course: `${long(199)}🎓 (Khóa 39)` })
    expect(emoji.ok && emoji.lead.course).toBe(long(199))
    const space = validateLead({ ...valid, course: `${long(199)} (Khóa 39)` })
    expect(space.ok && space.lead.course).toBe(long(199))
  })

  it("Nguồn do site tự ghi, khách không thấy: quá 200 ký tự thì cắt bớt chứ không làm mất Lead", () => {
    const result = validateLead({ ...valid, source: long(250, "s") })
    expect(result.ok ? result.lead.source : null).toBe(long(200, "s"))
  })

  it("cắt Nguồn trúng giữa emoji thì không để sót nửa ký tự", () => {
    const result = validateLead({ ...valid, source: `${long(199, "s")}🎓 thêm` })
    expect(result.ok ? result.lead.source : null).toBe(long(199, "s"))
  })

  it("ngày sinh và giới tính không phải ô gõ tự do: sai dạng thì bỏ trống", () => {
    const kept = validateLead({ ...valid, birthday: "1990-03-15", gender: "Nữ" })
    expect(kept.ok && kept.lead).toMatchObject({ birthday: "1990-03-15", gender: "Nữ" })

    const dropped = validateLead({ ...valid, birthday: `=${long(5000)}`, gender: "=HYPERLINK(\"x\")" })
    expect(dropped.ok && dropped.lead).toEqual({ ...valid })
  })

  it("giá trị không phải chuỗi bị coi như để trống", () => {
    const result = validateLead({ ...valid, email: { $gt: "" }, course: ["x"] })
    expect(result).toEqual({ ok: true, lead: { ...valid } })
  })
})

describe("isHoneypotFilled — ô bẫy bot (báo cáo review P0-3)", () => {
  it("ô bẫy có tên riêng, không trùng trường Lead nào", () => {
    expect(LEAD_HONEYPOT).toBe("website")
  })

  it("để trống hoặc không gửi → khách thật", () => {
    expect(isHoneypotFilled({ ...valid })).toBe(false)
    expect(isHoneypotFilled({ ...valid, [LEAD_HONEYPOT]: "" })).toBe(false)
    expect(isHoneypotFilled({ ...valid, [LEAD_HONEYPOT]: null })).toBe(false)
  })

  it("có bất kỳ giá trị nào → bot", () => {
    for (const value of ["https://spam.example", " ", "0", 0, false, ["x"]]) {
      expect(isHoneypotFilled({ ...valid, [LEAD_HONEYPOT]: value }), JSON.stringify(value)).toBe(true)
    }
  })
})

describe("leadSource — Nguồn của Lead", () => {
  it("ghép trang · vị trí nút · bài", () => {
    expect(leadSource("/lop-hoc-thuc-te", "Cột phải", "Giới thiệu VTN")).toBe("Lớp học thực tế · Cột phải · Giới thiệu VTN")
  })

  it("trang bài viết lấy slug bài làm phần cuối khi không truyền bài", () => {
    expect(leadSource("/blog/giam-200k-khoa-hoc", "Nút Nhận tư vấn ngay")).toBe("Bài viết · Nút Nhận tư vấn ngay · giam-200k-khoa-hoc")
  })

  it("trang riêng của khoá (/khoa-hoc/<slug>) ghi là Khoá học, cùng nguồn như Course Detail View trên /khoa-hoc", () => {
    expect(leadSource("/khoa-hoc/nghiep-vu-su-pham-hcm", "Form gọi lại", "nghiep-vu-su-pham-hcm")).toBe(
      leadSource("/khoa-hoc", "Form gọi lại", "nghiep-vu-su-pham-hcm"),
    )
    expect(leadSource("/khoa-hoc/nghiep-vu-su-pham-hcm", "Nút Nhận tư vấn ngay")).toBe("Khoá học · Nút Nhận tư vấn ngay · nghiep-vu-su-pham-hcm")
  })

  it("trang chủ và đường dẫn lạ", () => {
    expect(leadSource("/", "Chân trang")).toBe("Trang chủ · Chân trang")
    expect(leadSource("/khac", "Nút")).toBe("/khac · Nút")
  })
})
