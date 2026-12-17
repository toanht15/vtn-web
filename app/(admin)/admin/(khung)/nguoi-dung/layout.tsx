import { requirePermission } from "@/lib/admin/auth"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"

// Khu Người dùng (#160): chỉ Quản trị viên. Biên tập viên mở link trực tiếp → về Tổng quan kèm lời báo.
// Server Action của khu vẫn tự kiểm quyền (lib/admin/user-actions.ts).
export default async function UsersLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requirePermission("users.manage", ADMIN_SECTIONS.users)
  return children
}
