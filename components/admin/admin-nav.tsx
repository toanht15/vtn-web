"use client"

import {
  BookOpen,
  Camera,
  GalleryHorizontal,
  GraduationCap,
  History,
  Images,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  Newspaper,
  Settings,
  Tags,
  Users,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { type AdminNavGroup, type AdminNavIcon, type AdminNavItem, isActiveNav } from "@/lib/admin/nav"
import { cn } from "@/lib/utils"

import { useLeadsToCall } from "./lead-pulse"
import { LinkPending } from "./link-pending"

export const NAV_ICONS: Record<AdminNavIcon, LucideIcon> = {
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

/** Số Lead cần gọi ngay (Mới, hoặc tới giờ hẹn), cạnh mục Lead; tự cập nhật. Từ 100 trở lên ghi "99+". */
export function LeadsToCallCount({ className }: { className?: string }) {
  const count = useLeadsToCall()
  if (!count) return null
  return (
    <span className={cn("rounded-[10px] bg-ad-p px-2 py-0.5 text-center text-[13px] leading-snug font-bold text-ad-pt tabular-nums", className)}>
      {count > 99 ? "99+" : count}
      <span className="sr-only"> Lead cần gọi</span>
    </span>
  )
}

export function AdminNavLink({ item, onNavigate, large }: { item: AdminNavItem; onNavigate?: () => void; large?: boolean }) {
  const active = isActiveNav(item, usePathname())
  const Icon = NAV_ICONS[item.icon]
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex items-center gap-3 rounded-[14px] px-3.5 text-[15px] whitespace-nowrap transition-colors duration-150",
        large ? "min-h-12.5" : "min-h-11 [@media(max-height:880px)]:min-h-9.5",
        active ? "bg-ad-soft font-bold text-ad-a" : "font-medium text-ad-t hover:bg-ad-s2",
      )}
    >
      <Icon aria-hidden className={cn("size-[19px] shrink-0", !active && "text-ad-m")} />
      <span className="flex-1">{item.label}</span>
      {item.icon === "leads" ? <LeadsToCallCount /> : null}
      <LinkPending />
    </Link>
  )
}

export function AdminNav({ groups }: { groups: readonly AdminNavGroup[] }) {
  return (
    <nav aria-label="Trang quản trị" className="space-y-3">
      {groups.map((group) => (
        <div key={group.title ?? "chinh"}>
          {group.title ? <p className="mb-0.5 pl-3.5 text-[13px] text-ad-m">{group.title}</p> : null}
          <ul className="space-y-px">
            {group.items.map((item) => (
              <li key={item.href}>
                <AdminNavLink item={item} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
