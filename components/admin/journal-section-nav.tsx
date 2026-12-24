import Link from "next/link"

import { PILL_CLASS, PILL_OFF, PILL_ON } from "@/lib/admin-kit/ui/pill"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { cn } from "@/lib/utils"

import { LinkPending } from "./link-pending"

// Khu Lớp học thực tế (#167) có hai danh sách: Nhật ký lớp học (kèm bộ ảnh) và Cảm nhận học viên. "Thư viện ảnh" của
// trang Lớp học thực tế không phải mục riêng (CONTEXT.md) — ảnh nằm trong từng nhật ký.

const ITEMS = [
  { key: "journal", label: "Nhật ký lớp học", href: ADMIN_SECTIONS.journal },
  { key: "reviews", label: "Cảm nhận học viên", href: ADMIN_SECTIONS.reviews },
] as const

/** Hai tab của khu, trong một khay trắng để không lẫn với hàng tab lọc trạng thái bên dưới. */
export function JournalSectionNav({ active }: { active: (typeof ITEMS)[number]["key"] }) {
  return (
    <nav aria-label="Lớp học thực tế" className="mb-5 flex w-fit max-w-full gap-1 rounded-full bg-ad-s p-1">
      {ITEMS.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={item.key === active ? "page" : undefined}
          className={cn(PILL_CLASS, "max-sm:px-3.5", item.key === active ? PILL_ON : PILL_OFF)}
        >
          {item.label}
          <LinkPending />
        </Link>
      ))}
    </nav>
  )
}
