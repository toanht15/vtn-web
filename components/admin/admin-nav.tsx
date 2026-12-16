"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import type { AdminNavItem } from "@/lib/admin/nav"
import { cn } from "@/lib/utils"

export function AdminNav({ items }: { items: readonly AdminNavItem[] }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Trang quản trị">
      <ul className="space-y-1">
        {items.map((item) => {
          const active = pathname === item.href
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors",
                  active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted",
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
