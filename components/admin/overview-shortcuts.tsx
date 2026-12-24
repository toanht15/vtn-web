import { BookOpen, type LucideIcon, PenLine, Upload } from "lucide-react"
import Link from "next/link"

import { ADMIN_SECTIONS, newPath } from "@/lib/admin/paths"
import { cn } from "@/lib/utils"

import { LinkPending } from "./link-pending"

const SHORTCUTS: readonly { href: string; label: string; icon: LucideIcon }[] = [
  { href: newPath(ADMIN_SECTIONS.courses), label: "Thêm khoá học", icon: BookOpen },
  { href: newPath(ADMIN_SECTIONS.blogPosts), label: "Viết bài", icon: PenLine },
  // Ảnh chọn từ máy ngay trên màn Thư viện ảnh, không có trang tạo riêng.
  { href: ADMIN_SECTIONS.media, label: "Tải ảnh", icon: Upload },
]

/** Ba việc nhập liệu hay làm; cần quyền `content.edit`. */
export function OverviewShortcuts({ className }: { className?: string }) {
  return (
    <nav aria-label="Lối tắt" className={cn("grid grid-cols-3 gap-3", className)}>
      {SHORTCUTS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="relative flex flex-col gap-2.5 rounded-3xl bg-ad-s p-4 leading-snug font-bold transition-colors duration-150 hover:bg-ad-soft hover:text-ad-a sm:p-4.5"
        >
          <Icon aria-hidden className="size-6 text-ad-a" />
          {label}
          <LinkPending />
        </Link>
      ))}
    </nav>
  )
}
