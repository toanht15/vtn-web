// Cảnh báo ảnh sai cỡ (#162, plan §7.1 Thư viện ảnh): mỗi chỗ đặt ảnh có một cỡ mong muốn (Headbanner
// 1920 × 720, ảnh vuông 1080 × 1080…). Ảnh khác tỉ lệ sẽ bị cắt hoặc méo; ảnh nhỏ hơn sẽ mờ. Chỉ cảnh báo,
// không chặn — người dùng có thể chủ ý dùng.

export type Size = { width: number; height: number }

export type SizeWarning = { kind: "ratio" | "too-small"; message: string }

/** Lệch tối đa coi là "đúng" (2%: 1919 × 722 vẫn ổn cho 1920 × 720), cho cả tỉ lệ lẫn chiều rộng. */
const RATIO_TOLERANCE = 0.02

export const formatSize = (size: Size) => `${size.width} × ${size.height}`

export function sizeWarning(actual: Size, expected: Size): SizeWarning | null {
  const actualRatio = actual.width / actual.height
  const expectedRatio = expected.width / expected.height
  if (Math.abs(actualRatio / expectedRatio - 1) > RATIO_TOLERANCE) {
    return {
      kind: "ratio",
      message: `Ảnh ${formatSize(actual)} sai tỉ lệ so với cỡ cần ${formatSize(expected)}: ảnh sẽ bị cắt bớt khi hiển thị.`,
    }
  }
  if (actual.width < expected.width * (1 - RATIO_TOLERANCE)) {
    return {
      kind: "too-small",
      message: `Ảnh ${formatSize(actual)} nhỏ hơn cỡ cần ${formatSize(expected)}: có thể bị mờ trên màn hình lớn.`,
    }
  }
  return null
}
