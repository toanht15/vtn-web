import { AlertTriangle, Check } from "lucide-react"

import { StatusDot, type StatusTone } from "@/lib/admin-kit/ui/status-dot"
import type { LeadSheetSync } from "@/lib/admin/leads"
import { type LeadStatus, leadStatusLabel } from "@/lib/lead-status"
import { cn } from "@/lib/utils"

// Badge của màn Lead (#171) — luôn có chữ, không chỉ màu (docs/admin-ui.md §2). Thêm trạng thái vào
// LEAD_STATUSES (lib/lead-status.ts) thì TypeScript buộc thêm chấm ở đây.

const BADGE = "inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium"

const STATUS_TONES: Record<LeadStatus, StatusTone> = {
  moi: "active",
  da_lien_he: "soft",
  da_dang_ky: "done",
  khong_lien_lac_duoc: "hollow",
  khong_quan_tam: "faint",
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return <StatusDot tone={STATUS_TONES[status]}>{leadStatusLabel(status)}</StatusDot>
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
      <span className={cn(BADGE, "text-ad-t")}>
        <Check aria-hidden className="size-3.5" />
        {SHEET_SYNC_LABELS.done}
      </span>
    )
  if (sync.state === "failed") return <span className={cn(BADGE, "text-ad-red")}>{SHEET_SYNC_LABELS.failed}</span>
  if (sync.state === "pending") return <span className={cn(BADGE, "text-ad-m")}>{SHEET_SYNC_LABELS.pending}</span>
  return <span className="text-ad-m">—</span>
}

/** Cảnh báo gửi lại trong 24 giờ (D19): cùng SĐT đã gửi một Lead trước đó, chưa quá 24 giờ. */
export function DuplicateBadge() {
  return (
    <span className={cn(BADGE, "text-ad-red")}>
      <AlertTriangle aria-hidden className="size-3.5" />
      Gửi lại trong 24 giờ
    </span>
  )
}
