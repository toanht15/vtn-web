import { type AdminStatus, STATUS_LABELS } from "@/lib/admin/status"
import { cn } from "@/lib/utils"

// Badge trạng thái nội dung (docs/admin-ui.md §2) — luôn có chữ, không chỉ màu.
const STYLES: Record<AdminStatus, string> = {
  published: "bg-vtn-secondary text-vtn-ink border-transparent",
  draft: "bg-neutral-200 text-neutral-700 border-transparent",
  changed: "bg-white text-vtn-primary border-vtn-primary",
  stopped: "bg-white text-vtn-accent-ink border-vtn-accent-ink",
  unpublished: "bg-white text-vtn-accent-ink border-vtn-accent-ink",
}

export function StatusBadge({ status, size = "short" }: { status: AdminStatus; size?: "short" | "full" }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium", STYLES[status])}>
      {STATUS_LABELS[status][size]}
    </span>
  )
}
