import { StatusDot, type StatusTone } from "@/lib/admin-kit/ui/status-dot"
import { type AdminStatus, STATUS_LABELS } from "@/lib/admin/status"

const TONES: Record<AdminStatus, StatusTone> = {
  published: "done",
  draft: "hollow",
  changed: "active",
  stopped: "off",
  unpublished: "off",
}

/** Trạng thái nội dung (docs/admin-ui.md §2). */
export function StatusBadge({ status, size = "short" }: { status: AdminStatus; size?: "short" | "full" }) {
  return <StatusDot tone={TONES[status]}>{STATUS_LABELS[status][size]}</StatusDot>
}
