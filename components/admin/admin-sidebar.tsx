"use client"

import { Menu, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { navFor } from "@/lib/admin/nav"
import { ADMIN_HOME } from "@/lib/admin/paths"
import { roleLabel, type Role } from "@/lib/admin/roles"
import { signOut } from "@/lib/admin/session-actions"
import { cn } from "@/lib/utils"

import { AdminNav } from "./admin-nav"

/**
 * Sidebar trái 240px, nền trắng (docs/admin-ui.md §1): tên "VTN · Quản trị", các khu, người đăng nhập +
 * Đăng xuất. Màn hẹp: thu thành nút menu.
 */
export function AdminSidebar({ user }: { user: { name: string; email: string; role: Role } }) {
  const [open, setOpen] = useState(false)
  return (
    <aside className="border-b border-neutral-200 bg-white md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-4 py-4 md:px-5 md:py-6">
        <Link href={ADMIN_HOME} className="text-base font-black text-vtn-ink">
          VTN · Quản trị
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-expanded={open}
          aria-controls="admin-sidebar-body"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
          <span className="sr-only">{open ? "Đóng menu" : "Mở menu"}</span>
        </Button>
      </div>
      <div
        id="admin-sidebar-body"
        className={cn("flex-1 flex-col gap-6 px-3 pb-4 md:flex md:overflow-y-auto", open ? "flex" : "hidden")}
      >
        <AdminNav items={navFor(user.role)} onNavigate={() => setOpen(false)} />
        <div className="mt-auto space-y-3 border-t border-neutral-200 px-2 pt-4">
          <div className="text-sm">
            <p className="font-medium text-vtn-ink">{user.name}</p>
            <p className="text-xs text-neutral-500">{roleLabel(user.role)}</p>
            <p className="truncate text-xs text-neutral-500">{user.email}</p>
          </div>
          <form action={signOut} data-leave-guard>
            <Button type="submit" variant="outline" className="min-h-11 w-full">
              Đăng xuất
            </Button>
          </form>
        </div>
      </div>
    </aside>
  )
}
