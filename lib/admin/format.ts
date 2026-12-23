// Ngày giờ trong Trang quản trị (docs/admin-ui.md §8): giờ Việt Nam; `dd/MM HH:mm` trong năm hiện tại,
// `dd/MM/yyyy` cho ngày khác năm.

export const ADMIN_TIME_ZONE = "Asia/Ho_Chi_Minh"

function parts(date: Date): Record<"day" | "month" | "year" | "hour" | "minute", string> {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: ADMIN_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) => formatted.find((p) => p.type === type)?.value ?? ""
  return { day: get("day"), month: get("month"), year: get("year"), hour: get("hour"), minute: get("minute") }
}

/** `HH:mm` giờ Việt Nam (dòng trạng thái "Đã lưu nháp lúc HH:MM"). */
export function formatAdminTime(date: Date): string {
  const p = parts(new Date(date))
  return `${p.hour}:${p.minute}`
}

/** Cột "Sửa lần cuối": `dd/MM HH:mm` nếu cùng năm với `now`, không thì `dd/MM/yyyy`. */
export function formatAdminDateTime(date: Date, now: Date = new Date()): string {
  const p = parts(new Date(date))
  return p.year === parts(now).year ? `${p.day}/${p.month} ${p.hour}:${p.minute}` : `${p.day}/${p.month}/${p.year}`
}

/** Hôm nay theo giờ Việt Nam, `YYYY-MM-DD` — "hôm nay" của quy tắc Đợt đang tuyển / đếm ngược trong admin. */
export function adminToday(now: Date = new Date()): string {
  const p = parts(now)
  return `${p.year}-${p.month}-${p.day}`
}

/** Ngày `YYYY-MM-DD` → `dd/MM` trong năm của `today`, không thì `dd/MM/yyyy`. Chuỗi không hợp lệ giữ nguyên. */
export function formatAdminDate(iso: string, today: string = adminToday()): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return iso
  const [, year, month, day] = match
  return year === today.slice(0, 4) ? `${day}/${month}` : `${day}/${month}/${year}`
}

/** Số ngày từ `from` tới `to` (cả hai `YYYY-MM-DD`); `to` trước `from` → số âm. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000)
}

/** Đã chờ bao lâu: "vừa xong", "25 phút", "5 giờ", "2 ngày". `overdue` = quá 24 giờ. */
export function formatWait(since: Date, now: Date = new Date()): { text: string; overdue: boolean } {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(since).getTime()) / 60_000))
  const overdue = minutes > 24 * 60
  if (minutes < 1) return { text: "vừa xong", overdue }
  if (minutes < 60) return { text: `${minutes} phút`, overdue }
  if (minutes < 48 * 60) return { text: `${Math.floor(minutes / 60)} giờ`, overdue }
  return { text: `${Math.floor(minutes / 1440)} ngày`, overdue }
}
