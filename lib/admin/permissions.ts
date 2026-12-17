import { definePermissions } from "@/lib/admin-kit/auth/permissions"

import type { Role } from "./roles"

// Quyền trong Trang quản trị theo vai trò (plan §7.3, O5: Quản trị viên + Biên tập viên). Màn mới cần giới hạn
// thì thêm một quyền ở đây, rồi:
//   - sidebar: `permission` trong ADMIN_NAV (lib/admin/nav.ts) — khu không có quyền bị ẩn hẳn;
//   - trang + Server Action: `await requirePermission("…")` (lib/admin/auth.ts).
// Ví dụ đã biết: trang pháp lý chỉ Quản trị viên sửa (#169).

const ALL_ROLES: readonly Role[] = ["admin", "editor"]

export const PERMISSIONS = {
  /** Nhập liệu thường: Khoá học, Danh mục, Trường, Bài viết… */
  "content.edit": ALL_ROLES,
  /** Màn Người dùng: mời, đổi vai trò, khoá tài khoản (#160). */
  "users.manage": ["admin"],
  /**
   * Màn Lead (#171): xem, lọc, đổi trạng thái, ghi chú, gửi lại sang Sheet, Xuất CSV. Plan §7.3: Biên tập viên
   * "xem/xử lý Lead". Owner thêm vai Tư vấn viên (O5) thì vai đó chỉ cần quyền này.
   */
  "leads.manage": ALL_ROLES,
  /** Sửa Chính sách bảo mật / Điều khoản sử dụng (#169). */
  "legal.edit": ["admin"],
  /** Nhật ký hoạt động (#172): ai sửa / xuất bản gì, lúc nào — chỉ Quản trị viên (plan §7.1). */
  "audit.view": ["admin"],
} as const satisfies Record<string, readonly Role[]>

export type Permission = keyof typeof PERMISSIONS

export const { can } = definePermissions<Role, Permission>(PERMISSIONS)
