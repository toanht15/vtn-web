"use client"

import { BookOpen, Camera, GalleryHorizontal, GraduationCap, History, Images, Inbox, LayoutDashboard, type LucideIcon, Newspaper, Settings, Tags, Users } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { type AdminNavIcon, type AdminNavItem, isActiveNav } from "@/lib/admin/nav"
import { cn } from "@/lib/utils"

const ICONS: Record<AdminNavIcon, LucideIcon> = {
  overview: LayoutDashboard,
  courses: BookOpen,
  categories: Tags,
  universities: GraduationCap,
  "blog-posts": Newspaper,
  journal: Camera,
  banners: GalleryHorizontal,
  media: Images,
  leads: Inbox,
  settings: Settings,
  users: Users,
  activity: History,
}

export function AdminNav({ items, onNavigate }: { items: readonly AdminNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Trang quản trị">
      <ul className="space-y-1">
        {items.map((item) => {
          const active = isActiveNav(item, pathname)
          const Icon = ICONS[item.icon]
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary",
                  active ? "bg-vtn-primary/10 font-bold text-vtn-primary" : "font-medium text-vtn-ink hover:bg-neutral-100",
                )}
              >
                <Icon aria-hidden className="size-4 shrink-0" />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
