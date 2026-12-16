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
