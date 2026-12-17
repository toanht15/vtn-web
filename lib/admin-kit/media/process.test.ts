import sharp from "sharp"
import { describe, expect, it } from "vitest"

import { processErrorMessage, processImage, variantWidths } from "./process"

const image = (width: number, height: number, format: "png" | "jpeg" | "webp" | "gif" = "png") =>
  sharp({ create: { width, height, channels: 3, background: { r: 82, g: 70, b: 242 } } })
    .toFormat(format)
    .toBuffer()

describe("variantWidths", () => {
  it("không phóng to quá ảnh gốc, tối đa 1920", () => {
    expect(variantWidths(4000)).toEqual([480, 960, 1440, 1920])
    expect(variantWidths(1920)).toEqual([480, 960, 1440, 1920])
    expect(variantWidths(1080)).toEqual([480, 960, 1080])
    expect(variantWidths(300)).toEqual([300])
  })
})

describe("processImage", () => {
  it("sinh WebP + AVIF cho từng chiều rộng, giữ tỉ lệ", async () => {
    const result = await processImage(await image(1200, 450, "jpeg"))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.image).toMatchObject({ sourceFormat: "jpeg", width: 1200, height: 450 })
    expect(result.image.variants.map((v) => `${v.width}x${v.height}.${v.format}`)).toEqual([
      "480x180.avif",
      "480x180.webp",
      "960x360.avif",
      "960x360.webp",
      "1200x450.avif",
      "1200x450.webp",
    ])
    for (const variant of result.image.variants) {
      const meta = await sharp(variant.data).metadata()
      expect(meta.format).toBe(variant.format === "avif" ? "heif" : "webp")
    }
  })

  it("xoay theo EXIF và bỏ metadata", async () => {
    const rotated = await sharp(await image(400, 200, "jpeg")).withMetadata({ orientation: 6 }).jpeg().toBuffer()
    const result = await processImage(rotated)
    if (!result.ok) throw new Error(result.reason)
    expect(result.image).toMatchObject({ width: 200, height: 400 })
    const meta = await sharp(result.image.variants[1].data).metadata()
    expect([meta.width, meta.height, meta.exif]).toEqual([200, 400, undefined])
  })

  it("từ chối file không phải ảnh, dù đặt tên .jpg", async () => {
    expect(await processImage(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toEqual({ ok: false, reason: "not-image" })
    expect(await processImage(new TextEncoder().encode("%PDF-1.7 hello"))).toEqual({ ok: false, reason: "not-image" })
  })

  it("từ chối định dạng ảnh không nhận (GIF)", async () => {
    expect(await processImage(await image(10, 10, "gif"))).toEqual({ ok: false, reason: "not-image" })
  })

  it("từ chối file rỗng, quá nặng, quá nhiều điểm ảnh", async () => {
    expect(await processImage(new Uint8Array())).toEqual({ ok: false, reason: "empty" })
    const png = await image(100, 100)
    expect(await processImage(png, { maxBytes: png.byteLength - 1, maxPixels: 1e9 })).toEqual({ ok: false, reason: "too-large" })
    expect(await processImage(png, { maxBytes: 1e9, maxPixels: 9_999 })).toEqual({ ok: false, reason: "too-many-pixels" })
  })

  it("ảnh hỏng giữa chừng → not-image", async () => {
    const png = await image(800, 800)
    expect(await processImage(png.subarray(0, 200))).toEqual({ ok: false, reason: "not-image" })
  })

  it("có câu báo lỗi tiếng Việt cho mọi lý do", () => {
    expect(processErrorMessage("too-large")).toBe("Ảnh nặng quá 10 MB. Nén nhỏ lại rồi thử lại.")
    expect(processErrorMessage("not-image")).toMatch(/không phải ảnh/)
  })
})
