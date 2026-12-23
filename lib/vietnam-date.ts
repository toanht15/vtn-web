/**
 * Ngày hôm nay theo giờ Việt Nam (YYYY-MM-DD) — cho các quy tắc Đợt đang tuyển chạy ở server: container chạy giờ
 * UTC, nên ngày của server chậm hơn ngày ở Việt Nam trong 7 tiếng đầu mỗi ngày.
 */
export function todayInVietnam(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(now)
}
