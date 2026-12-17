// Phân quyền theo vai trò, dạng bảng: mỗi quyền liệt kê các vai trò có nó. Không biết gì về vai trò hay quyền
// cụ thể — nơi dùng truyền bảng vào (VTN: lib/admin/permissions.ts). Dùng chung cho sidebar (ẩn khu không có
// quyền), layout màn hình và Server Action.

export type PermissionTable<Role extends string, Permission extends string> = Record<Permission, readonly Role[]>

export function definePermissions<Role extends string, Permission extends string>(table: PermissionTable<Role, Permission>) {
  return {
    table,
    /** Vai trò này có quyền này không. Vai trò hay quyền lạ → không. */
    can(role: Role | null | undefined, permission: Permission): boolean {
      if (!role) return false
      return Object.hasOwn(table, permission) && table[permission].includes(role)
    },
  }
}
