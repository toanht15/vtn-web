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
            "rounded-full border px-4 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary",
            item.key === active ? "border-vtn-primary bg-vtn-primary text-white" : "border-neutral-300 bg-white text-vtn-ink hover:border-vtn-primary",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
