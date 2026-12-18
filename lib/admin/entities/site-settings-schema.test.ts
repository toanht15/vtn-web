import { describe, expect, it } from "vitest"

import { companyInfo } from "@/lib/site-data"

import { companyInfoPublishSchema, newBadge, partnerBadgesPublishSchema, socialLinksPublishSchema } from "./site-settings-schema"

/** Lỗi đầu tiên của mỗi trường (như form hiện). */
const errorsOf = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((result.error?.issues ?? []).map((issue) => [issue.path.join("."), issue.message]).reverse())

describe("Thông tin công ty — validate Xuất bản", () => {
  it("dữ liệu seed qua được, không đổi", () => {
    expect(companyInfoPublishSchema.parse(companyInfo)).toEqual(companyInfo)
  })

  it("số điện thoại: chỉ số, dấu chấm, khoảng trắng; 9–12 chữ số", () => {
    const check = (hotline: string) => errorsOf(companyInfoPublishSchema.safeParse({ ...companyInfo, hotline })).hotline
    expect(check("0909 123 456")).toBeUndefined()
    expect(check("+84 909 123 456")).toBeUndefined()
    expect(check("038.260.2840 (Phòng Đào tạo)")).toMatch(/Chỉ dùng số/)
    expect(check("1900")).toMatch(/9–12 chữ số/)
    expect(check("")).toBe("Nhập số điện thoại.")
  })

  it("email, link Zalo, website bắt buộc đúng dạng", () => {
    const errors = errorsOf(companyInfoPublishSchema.safeParse({ ...companyInfo, email: "hotro", zaloUrl: "zalo.me/1", website: "http://vtn.vn" }))
    expect(Object.keys(errors).sort()).toEqual(["email", "website", "zaloUrl"])
  })

  it("văn phòng nhận hồ sơ: tối đa 4 dòng, cắt khoảng trắng từng dòng", () => {
    const parsed = companyInfoPublishSchema.parse({ ...companyInfo, officeAddress: " Dòng 1 \r\n Dòng 2 " })
    expect(parsed.officeAddress).toBe("Dòng 1\nDòng 2")
    expect(errorsOf(companyInfoPublishSchema.safeParse({ ...companyInfo, officeAddress: "1\n2\n3\n4\n5" })).officeAddress).toBe("Tối đa 4 dòng.")
  })
})

describe("Thông tin công ty — pháp nhân ở footer (#198)", () => {
  it("seed có tên pháp nhân, mã số thuế, tên thương hiệu đang hiện ở footer", () => {
    expect(companyInfo).toMatchObject({
      legalName: "Công ty TNHH Giáo dục Việt Tinh Nguyên",
      taxCode: "0318813550",
      brandName: "Việt Tinh Nguyên",
    })
  })

  it("mã số thuế: 10 chữ số, hoặc 10 chữ số + mã chi nhánh 3 chữ số", () => {
    const check = (taxCode: string) => errorsOf(companyInfoPublishSchema.safeParse({ ...companyInfo, taxCode })).taxCode
    expect(check("0318813550")).toBeUndefined()
    expect(check("0318813550-001")).toBeUndefined()
    expect(check(" 0318813550 ")).toBeUndefined()
    expect(check("031881355")).toMatch(/10 chữ số/)
    expect(check("0318 813 550")).toMatch(/10 chữ số/)
    expect(check("")).toBe("Nhập mã số thuế.")
  })

  it("tên pháp nhân và tên thương hiệu bắt buộc", () => {
    const errors = errorsOf(companyInfoPublishSchema.safeParse({ ...companyInfo, legalName: " ", brandName: "" }))
    expect(errors).toEqual({ legalName: "Nhập tên pháp nhân.", brandName: "Nhập tên thương hiệu." })
  })
})

describe("Mạng xã hội, Huy hiệu đối tác", () => {
  it("mỗi mạng một link", () => {
    const link = { network: "facebook" as const, label: "Facebook", href: "", isPlaceholder: false }
    expect(errorsOf(socialLinksPublishSchema.safeParse({ links: [link, link] }))).toEqual({ "links.1.network": "Mạng này đã có ở trên." })
  })

  it("huy hiệu mới chưa có chữ thì chưa Xuất bản được", () => {
    expect(errorsOf(partnerBadgesPublishSchema.safeParse({ badges: [newBadge()] }))).toEqual({ "badges.0.label": "Nhập chữ trên huy hiệu." })
  })
})
