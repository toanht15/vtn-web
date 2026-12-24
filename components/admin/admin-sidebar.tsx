import { LogOut } from "lucide-react"
import Link from "next/link"

import type { AdminUser } from "@/lib/admin/auth"
import { navFor } from "@/lib/admin/nav"
import { ADMIN_HOME } from "@/lib/admin/paths"
import { roleLabel } from "@/lib/admin/roles"
import { signOut } from "@/lib/admin/session-actions"

import { AdminLogo } from "./admin-logo"
import { AdminNav } from "./admin-nav"
import { ThemeMenu } from "./admin-theme"

/** Hai chữ cái cho ô tên: chữ đầu của từ đầu và từ cuối ("Nguyễn Ngọc Minh" → "NM"). */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/)
  const letters = words.length > 1 ? [words[0], words.at(-1)!] : words
  return letters.map((word) => word.charAt(0).toUpperCase()).join("")
}

/** Menu trái trên màn từ 1024px (docs/admin-ui.md §1). Màn hẹp hơn dùng AdminPhoneNav. */
export function AdminSidebar({ user, newLeads }: { user: AdminUser; newLeads: number }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[262px] shrink-0 py-5 pl-5 lg:block">
      <div className="flex h-full flex-col rounded-3xl bg-ad-s px-3 pt-4 pb-3">
        <Link href={ADMIN_HOME} aria-label="Về Tổng quan" className="mb-2 flex min-h-11 items-center self-start rounded-[14px] px-3.5">
          <AdminLogo />
        </Link>
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-3">
          <AdminNav groups={navFor(user.role)} newLeads={newLeads} />
        </div>
        <div className="border-t border-ad-ln pt-2">
          <ThemeMenu />
          <div className="flex items-center gap-3 px-2.5 pt-1.5">
            <span aria-hidden className="flex size-9.5 shrink-0 items-center justify-center rounded-[13px] bg-ad-soft text-sm font-black text-ad-a">
              {initials(user.name)}
            </span>
            <div className="min-w-0 flex-1 text-sm leading-snug">
              <p className="truncate font-bold">{user.name}</p>
              <p className="text-[13px] text-ad-m">{roleLabel(user.role)}</p>
              <p className="truncate text-[13px] text-ad-m" title={user.email}>
                {user.email}
              </p>
            </div>
            <form action={signOut} data-leave-guard>
              <button
                type="submit"
                aria-label="Đăng xuất"
                title="Đăng xuất"
                className="flex size-11 items-center justify-center rounded-[14px] text-ad-m transition-colors duration-150 hover:bg-ad-s2 hover:text-ad-t"
              >
                <LogOut aria-hidden className="size-4.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </aside>
  )
}
