import { AdminShell } from "@/components/admin/admin-shell"
import { requireAdminUser } from "@/lib/admin/auth"
import { countNewLeads } from "@/lib/admin/leads"
import { can } from "@/lib/admin/permissions"
import { getContentDb } from "@/lib/db/server"

// Mọi màn admin cần đăng nhập nằm trong nhóm (khung). proxy.ts đã đẩy request không có cookie phiên về trang
// đăng nhập (kèm ?next=); đây là lớp kiểm tra thật: phiên phải còn hợp lệ trong DB.
// Server Action của từng màn vẫn phải tự gọi requireAdminUser() — layout không chặn được action.
export default async function AdminFrameLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireAdminUser()
  const newLeads = can(user.role, "leads.manage") ? await countNewLeads(getContentDb()) : 0
  return (
    <AdminShell user={user} newLeads={newLeads}>
      {children}
    </AdminShell>
  )
}
