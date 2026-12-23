import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

// Trạng thái = chấm + chữ (docs/admin-ui.md §2). Chữ luôn có: màu và hình của chấm chỉ giúp lướt nhanh.

const TONES = {
  /** Việc đang chờ xử lý. */
  active: "border-ad-p bg-ad-p",
  /** Đã làm một phần. */
  soft: "border-ad-bar2 bg-ad-bar2",
  /** Xong, đang chạy. */
  done: "border-ad-t bg-ad-t",
  /** Chưa xong, chưa lên. */
  hollow: "border-ad-m",
  /** Đã đóng, không cần làm gì. */
  faint: "border-ad-in",
  /** Đã ngừng, đã khoá. */
  off: "border-ad-in bg-ad-in",
  /** Gấp, thiếu, lỗi. */
  alert: "border-ad-red bg-ad-red",
} as const

export type StatusTone = keyof typeof TONES

export function Dot({ tone, className }: { tone: StatusTone; className?: string }) {
  return <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full border-2", TONES[tone], className)} />
}

export function StatusDot({ tone, children, className }: { tone: StatusTone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 whitespace-nowrap text-[15px] font-medium text-ad-t", className)}>
      <Dot tone={tone} />
      {children}
    </span>
  )
}
