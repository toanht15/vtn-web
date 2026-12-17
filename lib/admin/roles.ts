import { userRole } from "@/lib/db/schema"

// Vai trò trong Trang quản trị (plan §7.3). Mặc định theo O5: Quản trị viên + Biên tập viên, chưa có bước
// duyệt — owner trả lời khác thì sửa enum `user_role` (lib/db/schema.ts, kèm migration) và bảng nhãn này.

export type Role = (typeof userRole.enumValues)[number]

export const ROLES: readonly Role[] = userRole.enumValues

/** Nhãn hiển thị, đúng thuật ngữ CONTEXT.md. */
export const ROLE_LABELS: Record<Role, string> = {
  admin: "Quản trị viên",
  editor: "Biên tập viên",
}

/** Người dùng mới (được mời, #160) mặc định là Biên tập viên. */
export const DEFAULT_ROLE: Role = "editor"

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}

export function roleLabel(value: unknown): string {
  return isRole(value) ? ROLE_LABELS[value] : "Không rõ vai trò"
}
