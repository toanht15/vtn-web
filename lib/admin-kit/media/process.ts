import sharp from "sharp"

import { ACCEPTED_SOURCE_FORMATS, DEFAULT_LIMITS, type MediaLimits, type ProcessError } from "./limits"

export { ACCEPT_ATTRIBUTE, ACCEPTED_SOURCE_FORMATS, DEFAULT_LIMITS, type MediaLimits, type ProcessError, processErrorMessage } from "./limits"

// Pipeline ảnh upload (#162, plan §4 + §8 mục 4): kiểm tra file là ảnh thật (đọc nội dung, không tin tên
// file hay MIME trình duyệt gửi), xoay theo EXIF, bỏ metadata (vị trí GPS…), rồi sinh WebP + AVIF ở vài
// chiều rộng. Không giữ file gốc. Không biết gì về nơi lưu: trả về các buffer, nơi gọi tự ghi qua MediaStorage.

export const MEDIA_FORMATS = ["avif", "webp"] as const
export type MediaFormat = (typeof MEDIA_FORMATS)[number]

/** Các chiều rộng sinh ra (px), không phóng to quá ảnh gốc. */
export const VARIANT_WIDTHS = [480, 960, 1440, 1920] as const

export type ProcessedVariant = { width: number; height: number; format: MediaFormat; data: Buffer }

export type ProcessedImage = {
  /** Định dạng gốc (jpeg, png, webp, avif). */
  sourceFormat: string
  /** Kích thước gốc sau khi xoay theo EXIF. */
  width: number
  height: number
  variants: ProcessedVariant[]
}

export type ProcessResult = { ok: true; image: ProcessedImage } | { ok: false; reason: ProcessError }

/** Chiều rộng các biến thể cho ảnh rộng `sourceWidth`: các mốc nhỏ hơn ảnh gốc + một bản lớn nhất ≤ 1920. */
export function variantWidths(sourceWidth: number): number[] {
  const largest = Math.min(sourceWidth, VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1])
  return [...VARIANT_WIDTHS.filter((w) => w < largest), largest]
}

async function readSource(data: Uint8Array, limits: MediaLimits) {
  try {
    const meta = await sharp(data, { limitInputPixels: false }).metadata()
    const format = meta.format === "heif" && meta.compression === "av1" ? "avif" : meta.format
    if (!format || !(ACCEPTED_SOURCE_FORMATS as readonly string[]).includes(format) || !meta.width || !meta.height) return null
    // Ảnh xoay 90° theo EXIF (orientation 5–8): rộng và cao đổi chỗ.
    const swap = (meta.orientation ?? 1) >= 5
    const width = swap ? meta.height : meta.width
    const height = swap ? meta.width : meta.height
    return { format, width, height, tooManyPixels: width * height > limits.maxPixels }
  } catch {
    return null
  }
}

export async function processImage(data: Uint8Array, limits: MediaLimits = DEFAULT_LIMITS): Promise<ProcessResult> {
  if (data.byteLength === 0) return { ok: false, reason: "empty" }
  if (data.byteLength > limits.maxBytes) return { ok: false, reason: "too-large" }
  const source = await readSource(data, limits)
  if (!source) return { ok: false, reason: "not-image" }
  if (source.tooManyPixels) return { ok: false, reason: "too-many-pixels" }

  try {
    const variants: ProcessedVariant[] = []
    for (const width of variantWidths(source.width)) {
      for (const format of MEDIA_FORMATS) {
        const pipeline = sharp(data, { limitInputPixels: limits.maxPixels }).rotate().resize({ width, withoutEnlargement: true })
        const { data: out, info } = await (format === "avif" ? pipeline.avif({ quality: 55 }) : pipeline.webp({ quality: 80 })).toBuffer({
          resolveWithObject: true,
        })
        variants.push({ width: info.width, height: info.height, format, data: out })
      }
    }
    return { ok: true, image: { sourceFormat: source.format, width: source.width, height: source.height, variants } }
  } catch {
    // Đầu file đúng là ảnh nhưng phần sau hỏng (file cắt dở…).
    return { ok: false, reason: "not-image" }
  }
}
