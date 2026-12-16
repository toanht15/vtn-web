import type { Metadata } from "next"

import { ListHeader, ListTable } from "@/components/admin/list-page"
import { UserStatusBadge } from "@/components/admin/user-status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { formatAdminDateTime } from "@/lib/admin/format"
import { ADMIN_SECTIONS, editPath, newPath } from "@/lib/admin/paths"
import { ROLE_LABELS } from "@/lib/admin/roles"
import { listUsers } from "@/lib/admin/users"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Người dùng" }

export default async function UsersPage() {
  const me = await requirePermission("users.manage", ADMIN_SECTIONS.users)
  const rows = await listUsers(getContentDb())

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <ListHeader
        title="Người dùng"
        hint="Ai được vào Trang quản trị. Người được mời nhận email để tự đặt mật khẩu."
        addHref={newPath(ADMIN_SECTIONS.users)}
        addLabel="Mời người dùng"
      />
      <ListTable
        rows={rows}
        href={(row) => editPath(ADMIN_SECTIONS.users, row.id)}
        empty="Chưa có người dùng nào."
        columns={[
          { header: "Tên", cell: (row) => (row.id === me.id ? `${row.name} (bạn)` : row.name) },
          { header: "Email", cell: (row) => row.email },
          { header: "Vai trò", cell: (row) => ROLE_LABELS[row.role] },
          { header: "Trạng thái", cell: (row) => <UserStatusBadge status={row.status} /> },
          { header: "Ngày tạo", cell: (row) => <span className="whitespace-nowrap">{formatAdminDateTime(row.createdAt)}</span> },
        ]}
      />
    </div>
  )
}
