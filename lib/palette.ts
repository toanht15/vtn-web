// Bảng màu thương hiệu VTN theo Dev Handoff v1.0 — xem AGENTS.md và ADR-0005.
// Hàm thuần, không phụ thuộc React/DOM.

/**
 * Token màu thương hiệu. Đặt tên **theo vai trò**, không theo màu sắc, để lần
 * đổi nhận diện sau chỉ phải sửa giá trị (ADR-0005). Đây là bản sao dùng cho
 * test/logic; nguồn sự thật khi render là `@theme` trong `app/globals.css`.
 */
export const BRAND_PALETTE = {
  primary: "#5246F2",
  secondary: "#C6E217",
  accent: "#F24535",
  accentInk: "#bf372a",
  ink: "#333333",
  bg: "#f0efff",
  surface: "#ECECF5",
  white: "#ffffff",
  /** Chữ phụ (ngày · loại trên thẻ nhật ký) — chỉ trên card trắng. */
  muted: "#6b6b80",
} as const

/** Ngưỡng WCAG AA cho chữ thường (< 24px, hoặc < 18.66px bold). */
export const AA_NORMAL_TEXT = 4.5

/** Ngưỡng WCAG AA cho chữ lớn (≥ 24px, hoặc ≥ 18.66px bold). */
export const AA_LARGE_TEXT = 3

/** Độ sáng tương đối theo WCAG 2.1. */
function relativeLuminance(hex: string): number {
  const value = hex.replace("#", "")
  const channels = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Màu nhìn thấy khi phủ `top` với độ đục `alpha` (0–1) lên `bottom` — cho lớp trắng mờ trên nền tím. */
export function blend(top: string, alpha: number, bottom: string): string {
  const channel = (hex: string, i: number) => parseInt(hex.replace("#", "").slice(i, i + 2), 16)
  const mixed = [0, 2, 4].map((i) => Math.round(channel(top, i) * alpha + channel(bottom, i) * (1 - alpha)))
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`
}

/** Tỉ lệ tương phản WCAG giữa hai màu, từ 1:1 đến 21:1. Không phụ thuộc thứ tự. */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground)
  const b = relativeLuminance(background)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}
