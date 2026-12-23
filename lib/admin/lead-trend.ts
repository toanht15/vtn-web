import { daysBetween, formatAdminDate } from "./format"

// Biểu đồ Lead 30 ngày của Tổng quan: từ số Lead theo ngày (giờ Việt Nam, `leadCountsByDay`) dựng đủ dãy ngày, kể cả
// ngày không có Lead, rồi so 7 ngày gần nhất (tính cả hôm nay) với 7 ngày liền trước. Hàm thuần, ngày là `YYYY-MM-DD`.

export const TREND_DAYS = 30
export const TREND_RECENT_DAYS = 7

export type TrendDay = {
  date: string
  /** "Thứ Tư, 23/12". */
  label: string
  count: number
  /** Thuộc 7 ngày gần nhất (cột tô đậm). */
  recent: boolean
}

export type LeadTrend = {
  /** Cũ nhất trước, phần tử cuối là hôm nay. */
  days: TrendDay[]
  total: number
  today: number
  recent: number
  previous: number
}

/** Ngày cách `date` chừng `amount` ngày (âm = trước đó). */
export function addDays(date: string, amount: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + amount * 86_400_000).toISOString().slice(0, 10)
}

/** Ngày đầu tiên của biểu đồ. */
export const trendStart = (today: string) => addDays(today, 1 - TREND_DAYS)

const WEEKDAY = new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "UTC" })

/** "Thứ Tư, 23/12" (kèm năm khi khác năm của `today`). */
export function dayLabel(date: string, today: string): string {
  return `${WEEKDAY.format(new Date(`${date}T00:00:00Z`))}, ${formatAdminDate(date, today)}`
}

export function leadTrend(counts: ReadonlyMap<string, number>, today: string): LeadTrend {
  const start = trendStart(today)
  const days = Array.from({ length: TREND_DAYS }, (_, i): TrendDay => {
    const date = addDays(start, i)
    return { date, label: dayLabel(date, today), count: counts.get(date) ?? 0, recent: daysBetween(date, today) < TREND_RECENT_DAYS }
  })
  const sum = (part: TrendDay[]) => part.reduce((total, day) => total + day.count, 0)
  return {
    days,
    total: sum(days),
    today: days[days.length - 1].count,
    recent: sum(days.slice(-TREND_RECENT_DAYS)),
    previous: sum(days.slice(-2 * TREND_RECENT_DAYS, -TREND_RECENT_DAYS)),
  }
}

/** "Tăng 6 so với 7 ngày trước đó" · "Giảm …" · "Bằng 7 ngày trước đó". */
export function trendChange({ recent, previous }: Pick<LeadTrend, "recent" | "previous">): string {
  const period = `${TREND_RECENT_DAYS} ngày trước đó`
  if (recent === previous) return `Bằng ${period}`
  return `${recent > previous ? "Tăng" : "Giảm"} ${Math.abs(recent - previous)} so với ${period}`
}
