import { describe, expect, it } from "vitest"

import { type MediaImage, mediaSrcSet, mediaUrl, mediaVariant } from "./media"

const image: MediaImage = {
  width: 1200,
  height: 450,
  variants: [
    { key: "m/1200w.webp", width: 1200, height: 450, format: "webp" },
    { key: "m/480w.webp", width: 480, height: 180, format: "webp" },
    { key: "m/480w.avif", width: 480, height: 180, format: "avif" },
    { key: "m/1200w.avif", width: 1200, height: 450, format: "avif" },
  ],
}

describe("ảnh Thư viện ảnh phía site", () => {
  it("đường dẫn công khai ổn định /media/<khoá>", () => expect(mediaUrl("m/480w.webp")).toBe("/media/m/480w.webp"))

  it("srcset theo định dạng, rộng tăng dần", () => {
    expect(mediaSrcSet(image, "avif")).toBe("/media/m/480w.avif 480w, /media/m/1200w.avif 1200w")
  })

  it("chọn biến thể nhỏ nhất đủ rộng, không có thì lớn nhất", () => {
    expect(mediaVariant(image, 400)?.key).toBe("m/480w.webp")
    expect(mediaVariant(image, 2000)?.key).toBe("m/1200w.webp")
  })
})
