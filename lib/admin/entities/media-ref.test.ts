import { describe, expect, it } from "vitest"
import { z } from "zod"

import { validate } from "@/lib/admin-kit/publishing/data"

import { mediaRefDraft, mediaRefOptional, mediaRefRequired } from "./media-ref"

const id = "3f2c1b8e-2c43-4c1e-9a43-0d6f5b0f2a11"

describe("trường ảnh (MediaRef)", () => {
  const publish = z.object({ image: mediaRefRequired(), mobileImage: mediaRefOptional() })

  it("Xuất bản: bắt buộc có ảnh, alt cắt khoảng trắng", () => {
    expect(validate(publish, { image: { mediaId: id, alt: "  Lớp NVSP  " }, mobileImage: null })).toEqual({
      ok: true,
      data: { image: { mediaId: id, alt: "Lớp NVSP" }, mobileImage: null },
    })
  })

  it("Xuất bản: lỗi theo đúng tên trường để form hiện đúng chỗ", () => {
    expect(validate(publish, { image: null, mobileImage: { mediaId: id, alt: " " } })).toEqual({
      ok: false,
      errors: {
        image: "Chọn ảnh từ Thư viện ảnh.",
        mobileImage: "Thiếu mô tả ảnh (alt).",
        // Khoá đầy đủ của lỗi nằm sâu trong trường (form danh sách con báo đúng dòng — #168).
        "mobileImage.alt": "Thiếu mô tả ảnh (alt).",
      },
    })
  })

  it("Lưu nháp: cho phép chưa chọn ảnh và alt trống, chặn id lạ", () => {
    expect(mediaRefDraft().safeParse(null).success).toBe(true)
    expect(mediaRefDraft().safeParse({ mediaId: id, alt: "" }).success).toBe(true)
    expect(mediaRefDraft().safeParse({ mediaId: "../x", alt: "" }).success).toBe(false)
  })
})
