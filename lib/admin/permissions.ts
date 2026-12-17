import { definePermissions } from "@/lib/admin-kit/auth/permissions"

import type { Role } from "./roles"

// Quyền trong Trang quản trị theo vai trò (plan §7.3, O5: Quản trị viên + Biên tập viên). Màn mới cần giới hạn
// thì thêm một quyền ở đây, rồi:
//   - sidebar: `permission` trong ADMIN_NAV (lib/admin/nav.ts) — khu không có quyền bị ẩn hẳn;
//   - trang + Server Action: `await requirePermission("…")` (lib/admin/auth.ts).
// Ví dụ đã biết: trang pháp lý chỉ Quản trị viên sửa (#169); Lead (#171) quyết định khi làm màn đó.

const ALL_ROLES: readonly Role[] = ["admin", "editor"]

export const PERMISSIONS = {
  /** Nhập liệu thường: Khoá học, Danh mục, Trường, Bài viết… */
  "content.edit": ALL_ROLES,
  /** Màn Người dùng: mời, đổi vai trò, khoá tài khoản (#160). */
  "users.manage": ["admin"],
  /** Sửa Chính sách bảo mật / Điều khoản sử dụng (#169). */
  "legal.edit": ["admin"],
} as const satisfies Record<string, readonly Role[]>

export type Permission = keyof typeof PERMISSIONS

export const { can } = definePermissions<Role, Permission>(PERMISSIONS)
