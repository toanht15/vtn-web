import Link from "next/link"

import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { cn } from "@/lib/utils"

// Khu Lớp học thực tế (#167) có hai danh sách: Nhật ký lớp học (kèm bộ ảnh) và Cảm nhận học viên. "Thư viện ảnh" của
// trang Lớp học thực tế không phải mục riêng (CONTEXT.md) — ảnh nằm trong từng nhật ký.

const ITEMS = [
  { key: "journal", label: "Nhật ký lớp học", href: ADMIN_SECTIONS.journal },
  { key: "reviews", label: "Cảm nhận học viên", href: ADMIN_SECTIONS.reviews },
] as const

export function JournalSectionNav({ active }: { active: (typeof ITEMS)[number]["key"] }) {
  return (
    <nav aria-label="Lớp học thực tế" className="mb-6 flex gap-2">
      {ITEMS.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={item.key === active ? "page" : undefined}
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm font-medium",
            item.key === active ? "border-ad-p bg-ad-p text-ad-pt" : "border-ad-in bg-ad-s text-ad-t hover:border-ad-p",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
