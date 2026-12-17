// Trạng thái tài khoản ở màn Người dùng (#160). Tách khỏi users.ts (chạm DB) để component client import được.

export type UserStatus = "active" | "invited" | "locked"

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  active: "Đang hoạt động",
  invited: "Chờ đặt mật khẩu",
  locked: "Đã khoá",
}
