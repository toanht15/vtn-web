import { USER_STATUS_LABELS, type UserStatus } from "@/lib/admin/user-status"
import { cn } from "@/lib/utils"

// Trạng thái tài khoản (#160) — luôn có chữ, không chỉ màu (docs/admin-ui.md §2).
const STYLES: Record<UserStatus, string> = {
  active: "bg-vtn-secondary text-vtn-ink border-transparent",
  invited: "bg-white text-vtn-primary border-vtn-primary",
  locked: "bg-white text-vtn-accent-ink border-vtn-accent-ink",
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium", STYLES[status])}>
      {USER_STATUS_LABELS[status]}
    </span>
  )
}
