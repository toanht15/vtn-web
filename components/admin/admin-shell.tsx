import type { AdminUser } from "@/lib/admin/auth"

import { AdminSidebar } from "./admin-sidebar"
import { AdminToaster } from "./admin-toaster"

/** Khung các màn admin sau khi đăng nhập (docs/admin-ui.md §1): sidebar trái + nội dung nền neutral-50. */
export function AdminShell({ user, children }: { user: AdminUser; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-neutral-50 text-vtn-ink md:flex-row">
      <AdminSidebar user={{ name: user.name, email: user.email, role: user.role }} />
      <main className="min-w-0 flex-1 px-4 pt-8 md:px-8">{children}</main>
      <AdminToaster />
    </div>
  )
}
