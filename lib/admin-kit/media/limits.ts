// Giới hạn file ảnh upload và câu báo lỗi (#162). Tách khỏi process.ts (kéo theo sharp, chỉ chạy ở server)
// để component client import được (thuộc tính `accept`, câu báo lỗi).

/** Định dạng file gốc nhận vào (tên theo sharp). SVG, GIF, HEIC… bị từ chối. */
export const ACCEPTED_SOURCE_FORMATS = ["jpeg", "png", "webp", "avif"] as const
/** Cho thuộc tính `accept` của ô chọn file (chỉ để gợi ý; server vẫn kiểm tra nội dung). */
export const ACCEPT_ATTRIBUTE = "image/jpeg,image/png,image/webp,image/avif"

export type MediaLimits = {
  /** Dung lượng tối đa của file gốc (byte). */
  maxBytes: number
  /** Số điểm ảnh tối đa (rộng × cao) — chặn "bom giải nén". */
  maxPixels: number
}

export const DEFAULT_LIMITS: MediaLimits = { maxBytes: 10 * 1024 * 1024, maxPixels: 40_000_000 }

export type ProcessError = "empty" | "too-large" | "not-image" | "too-many-pixels"

/** Câu báo lỗi cho người dùng (docs/admin-ui.md §7: nói việc làm được, không đưa mã lỗi). */
export function processErrorMessage(reason: ProcessError, limits: MediaLimits = DEFAULT_LIMITS): string {
  switch (reason) {
    case "empty":
      return "File rỗng. Chọn lại file ảnh."
    case "too-large":
      return `Ảnh nặng quá ${Math.round(limits.maxBytes / 1024 / 1024)} MB. Nén nhỏ lại rồi thử lại.`
    case "not-image":
      return "File này không phải ảnh JPG, PNG, WebP hoặc AVIF."
    case "too-many-pixels":
      return `Ảnh quá lớn (trên ${Math.round(limits.maxPixels / 1_000_000)} triệu điểm ảnh). Thu nhỏ còn khoảng 4000 px chiều rộng rồi thử lại.`
  }
}
