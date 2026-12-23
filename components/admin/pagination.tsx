import Link from "next/link"

import { Button } from "@/lib/admin-kit/ui/button"

import { LinkPending } from "./link-pending"

/** Phân trang dưới danh sách (Thư viện ảnh, Nhật ký hoạt động). `href` phải giữ bộ lọc đang chọn. */
export function Pagination({ page, pageCount, summary, href }: { page: number; pageCount: number; summary: string; href: (page: number) => string }) {
  if (pageCount <= 1) return null
  const step = (target: number, label: string) => (
    <Button asChild variant="outline">
      <Link href={href(target)} className="relative">
        {label}
        <LinkPending />
      </Link>
    </Button>
  )
  return (
    <nav aria-label="Phân trang" className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1.5 text-sm text-ad-m">
      <span>
        Trang {page}/{pageCount} · {summary}
      </span>
      <span className="flex gap-2.5">
        {page > 1 ? step(page - 1, "Trang trước") : null}
        {page < pageCount ? step(page + 1, "Trang sau") : null}
      </span>
    </nav>
  )
}
