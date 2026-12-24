// Màu giao diện của Trang quản trị. Giá trị màu nằm ở app/admin-theme.css; đây là danh sách để chọn. Thêm một theme:
// thêm dòng ở đây, khối màu trong CSS, và giá trị trong CHECK của users.admin_theme (lib/db/schema.ts + migration).

export const ADMIN_THEMES = [
  // ground / primary: hai màu của ô mẫu trong bảng chọn (vẽ cả theme KHÔNG đang dùng nên không lấy từ biến CSS được).
  { id: "tim", label: "Tím VTN", ground: "#f4f4f8", primary: "#5246f2" },
  { id: "bien", label: "Xanh biển", ground: "#f3f6f8", primary: "#0f6cbd" },
  { id: "la", label: "Xanh lá", ground: "#f4f7f4", primary: "#1f7a4d" },
  { id: "dem", label: "Ban đêm", ground: "#17171c", primary: "#8f87ff" },
] as const

export type AdminTheme = (typeof ADMIN_THEMES)[number]["id"]

export const DEFAULT_ADMIN_THEME: AdminTheme = "tim"

export function isAdminTheme(value: unknown): value is AdminTheme {
  return ADMIN_THEMES.some((theme) => theme.id === value)
}

/** Giá trị lạ (dữ liệu cũ, theme đã bỏ) → màu mặc định. */
export function toAdminTheme(value: unknown): AdminTheme {
  return isAdminTheme(value) ? value : DEFAULT_ADMIN_THEME
}
