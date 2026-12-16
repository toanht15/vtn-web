import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import type { AdminUser } from "@/lib/admin/auth"
import { ADMIN_HOME } from "@/lib/admin/paths"
import { ADMIN_NAV } from "@/lib/admin/nav"
import { roleLabel } from "@/lib/admin/roles"
import { signOut } from "@/lib/admin/session-actions"

import { AdminNav } from "./admin-nav"

/** Khung chung của các màn admin sau khi đăng nhập: menu trái, người đang đăng nhập, nút Đăng xuất. */
export function AdminShell({ user, children }: { user: AdminUser; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex flex-col gap-6 border-b border-border bg-white p-4 md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <Link href={ADMIN_HOME} className="flex items-center gap-2">
          <Image src="/navigation/logo-nav.svg" alt="Việt Tinh Nguyên" width={120} height={22} className="h-6 w-auto" />
          <span className="sr-only">Trang quản trị</span>
        </Link>
        <AdminNav items={ADMIN_NAV} />
        <div className="mt-auto space-y-3 border-t border-border pt-4">
          <div className="text-sm">
            <p className="font-semibold">{user.name}</p>
            <p className="text-muted-foreground">{roleLabel(user.role)}</p>
            <p className="truncate text-muted-foreground">{user.email}</p>
          </div>
          <form action={signOut}>
            <Button type="submit" variant="outline" className="min-h-11 w-full">
              Đăng xuất
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10">{children}</main>
    </div>
  )
}
