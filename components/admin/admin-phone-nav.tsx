"use client"

import { LogOut, Menu } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/lib/admin-kit/ui/dialog"
import { isActiveNav, phoneNavFor } from "@/lib/admin/nav"
import { roleLabel, type Role } from "@/lib/admin/roles"
import { signOut } from "@/lib/admin/session-actions"
import { cn } from "@/lib/utils"

import { AdminNavLink, NAV_ICONS, NewLeadCount } from "./admin-nav"
import { ThemeOptions } from "./admin-theme"
import { LinkPending } from "./link-pending"

const TAB = "relative flex min-h-13 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[13px]"

/** Thanh dưới đáy cho màn dưới 1024px: ba khu hay dùng + bảng "Thêm" (khu còn lại, màu giao diện, Đăng xuất). */
export function AdminPhoneNav({ user, newLeads }: { user: { name: string; role: Role }; newLeads: number }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { tabs, more } = phoneNavFor(user.role)
  const inMore = more.some((item) => isActiveNav(item, pathname))
  return (
    <nav
      aria-label="Menu chính"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-ad-ln bg-ad-s px-2 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] lg:hidden"
    >
      {tabs.map((item) => {
        const active = isActiveNav(item, pathname)
        const Icon = NAV_ICONS[item.icon]
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn(TAB, active ? "font-bold text-ad-a" : "font-medium text-ad-m")}>
            <span className="relative">
              <Icon aria-hidden className="size-[22px]" />
              {item.icon === "leads" ? <NewLeadCount count={newLeads} className="absolute -top-2 left-3.5 rounded-[7px] px-1.5 py-0 text-xs leading-[18px]" /> : null}
            </span>
            {item.label}
            <LinkPending />
          </Link>
        )
      })}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className={cn(TAB, inMore ? "font-bold text-ad-a" : "font-medium text-ad-m")}>
          <Menu aria-hidden className="size-[22px]" />
          Thêm
        </DialogTrigger>
        <DialogContent sheet>
          <DialogHeader>
            <DialogTitle>Thêm</DialogTitle>
            <DialogDescription>
              {user.name} · {roleLabel(user.role)}
            </DialogDescription>
          </DialogHeader>
          <ul className="grid grid-cols-2 gap-x-2">
            {more.map((item) => (
              <li key={item.href}>
                <AdminNavLink item={item} newLeads={newLeads} onNavigate={() => setOpen(false)} large />
              </li>
            ))}
          </ul>
          <div>
            <p className="mb-1.5 px-3 text-sm font-medium text-ad-m">Màu giao diện</p>
            <ThemeOptions large />
          </div>
          <form action={signOut} data-leave-guard>
            <Button type="submit" variant="outline" className="w-full">
              <LogOut aria-hidden />
              Đăng xuất
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </nav>
  )
}
