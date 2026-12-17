import { AlertTriangle, Check } from "lucide-react"

import type { LeadSheetSync } from "@/lib/admin/leads"
import { type LeadStatus, leadStatusLabel } from "@/lib/lead-status"
import { cn } from "@/lib/utils"

// Badge của màn Lead (#171) — luôn có chữ, không chỉ màu (docs/admin-ui.md §2). Thêm trạng thái vào
// LEAD_STATUSES (lib/lead-status.ts) thì TypeScript buộc thêm kiểu badge ở đây.

const BADGE = "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium"

const STATUS_STYLES: Record<LeadStatus, string> = {
  // Mới = việc cần làm: viền tím như "Có thay đổi" của màn nội dung.
  moi: "bg-white text-vtn-primary border-vtn-primary",
  da_lien_he: "bg-neutral-200 text-neutral-700 border-transparent",
  da_dang_ky: "bg-vtn-secondary text-vtn-ink border-transparent",
  khong_lien_lac_duoc: "bg-white text-neutral-600 border-neutral-300",
  khong_quan_tam: "bg-white text-neutral-600 border-neutral-300",
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return <span className={cn(BADGE, STATUS_STYLES[status])}>{leadStatusLabel(status)}</span>
}

export const SHEET_SYNC_LABELS: Record<LeadSheetSync["state"], string> = {
  done: "Đã chép",
  pending: "Đang chờ",
  failed: "Lỗi",
  none: "Không có",
}

export function SheetSyncBadge({ sync }: { sync: LeadSheetSync }) {
  if (sync.state === "done")
    return (
      <span className={cn(BADGE, "border-transparent bg-transparent px-0 text-neutral-700")}>
        <Check aria-hidden className="size-3.5" />
        {SHEET_SYNC_LABELS.done}
      </span>
    )
  if (sync.state === "failed") return <span className={cn(BADGE, "border-vtn-accent-ink bg-white text-vtn-accent-ink")}>{SHEET_SYNC_LABELS.failed}</span>
  if (sync.state === "pending") return <span className={cn(BADGE, "border-neutral-300 bg-white text-neutral-700")}>{SHEET_SYNC_LABELS.pending}</span>
  return <span className="text-neutral-500">—</span>
}

/** Cảnh báo gửi lại trong 24 giờ (D19): cùng SĐT đã gửi một Lead trước đó, chưa quá 24 giờ. */
export function DuplicateBadge() {
  return (
    <span className={cn(BADGE, "border-vtn-accent-ink bg-white text-vtn-accent-ink")}>
      <AlertTriangle aria-hidden className="size-3.5" />
      Gửi lại trong 24 giờ
    </span>
  )
}
