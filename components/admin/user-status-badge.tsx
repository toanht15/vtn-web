import { StatusDot, type StatusTone } from "@/lib/admin-kit/ui/status-dot"
import { USER_STATUS_LABELS, type UserStatus } from "@/lib/admin/user-status"

const TONES: Record<UserStatus, StatusTone> = { active: "done", invited: "hollow", locked: "off" }

/** Trạng thái tài khoản (#160). */
export function UserStatusBadge({ status }: { status: UserStatus }) {
  return <StatusDot tone={TONES[status]}>{USER_STATUS_LABELS[status]}</StatusDot>
}
