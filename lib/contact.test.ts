import { describe, expect, it } from "vitest"

import { addressLines, phoneDigits, telHref } from "./contact"

describe("số điện thoại và địa chỉ của Cài đặt site", () => {
  it("link gọi chỉ giữ chữ số (và dấu + đầu)", () => {
    expect(telHref("038.260.2840")).toBe("tel:0382602840")
    expect(telHref(" +84 382 602 840 ")).toBe("tel:+84382602840")
    expect(phoneDigits("0785.427.056")).toBe("0785427056")
  })

  it("địa chỉ nhiều dòng bỏ dòng trống, cắt khoảng trắng", () => {
    expect(addressLines(" Block B \n\n528 Huỳnh Tấn Phát\n")).toEqual(["Block B", "528 Huỳnh Tấn Phát"])
  })
})
