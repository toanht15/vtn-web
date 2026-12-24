import { canCallBack, type LeadStatus, leadStatusLabel } from "@/lib/lead-status"

import { ADMIN_TIME_ZONE, adminToday, daysBetween, formatAdminDate, formatAdminTime } from "./format"

// Hẹn gọi lại của Lead: các giờ gợi ý, luật "gọi xong thì lịch xong", cách ghi giờ hẹn. Hàm thuần, dùng ở cả server lẫn
// client. Mọi giờ là giờ Việt Nam (không đổi giờ theo mùa, luôn +07:00), bất kể múi giờ của máy người dùng.

const vnTime = (day: string, time: string) => new Date(`${day}T${time}:00+07:00`)

function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10)
}

/** 0 giờ ngày mai: lịch trước mốc này là việc của hôm nay (kể cả lịch đã quá hẹn). */
export function startOfTomorrow(now: Date = new Date()): Date {
  return vnTime(addDays(adminToday(now), 1), "00:00")
}

/** Hẹn xa nhất cho phép, để gõ nhầm năm thì báo ngay thay vì mất Lead. */
export const CALLBACK_MAX_DAYS = 366

/**
 * Lịch hẹn còn lại sau khi ghi kết quả một cuộc gọi mà không hẹn giờ mới: lịch tới hết hôm nay coi như đã gọi xong, lịch
 * từ ngày mai còn nguyên, trừ khi trạng thái mới không đi cùng lịch hẹn (Đã đăng ký, Không quan tâm, Mới).
 */
export function callbackAfterCall(current: Date | null, status: LeadStatus, now: Date = new Date()): Date | null {
  return current && canCallBack(status) && current >= startOfTomorrow(now) ? current : null
}

export type CallbackPreset = { label: string; at: Date }

const QUARTER = 15 * 60_000

/** Giờ gợi ý, chỉ những giờ còn hợp lý lúc này: "Sau 2 giờ" không quá 20:00, "Chiều nay" chỉ khi còn xa 14:00. */
export function callbackPresets(now: Date = new Date()): CallbackPreset[] {
  const today = adminToday(now)
  const tomorrow = addDays(today, 1)
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay()
  const nextMonday = addDays(today, (8 - weekday) % 7 || 7)
  const inTwoHours = new Date(Math.ceil((now.getTime() + 2 * 3_600_000) / QUARTER) * QUARTER)
  const afternoon = vnTime(today, "14:00")
  return [
    ...(inTwoHours <= vnTime(today, "20:00") ? [{ label: "Sau 2 giờ", at: inTwoHours }] : []),
    ...(afternoon.getTime() - now.getTime() >= 3_600_000 ? [{ label: "Chiều nay", at: afternoon }] : []),
    { label: "Sáng mai", at: vnTime(tomorrow, "09:00") },
    { label: "Chiều mai", at: vnTime(tomorrow, "14:00") },
    ...(nextMonday === tomorrow ? [] : [{ label: "Thứ Hai tuần sau", at: vnTime(nextMonday, "09:00") }]),
  ]
}

/** Giá trị của ô `datetime-local` (`YYYY-MM-DDTHH:mm`) hiểu theo giờ Việt Nam; không đọc được → `null`. */
export function parseCallbackInput(value: string): Date | null {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(value)
  const at = match ? vnTime(match[1], match[2]) : null
  return at && !Number.isNaN(at.getTime()) ? at : null
}

export function toCallbackInput(at: Date): string {
  return `${adminToday(at)}T${formatAdminTime(at)}`
}

const NEAR_DAYS: Readonly<Record<number, string>> = { [-1]: "hôm qua", 0: "hôm nay", 1: "ngày mai" }

/** Giờ hẹn trên màn hình, đọc xuôi sau chữ "Hẹn": "09:00 hôm nay", "14:00 ngày mai", "09:00 Thứ Hai 28/12". */
export function formatCallback(at: Date, now: Date = new Date()): string {
  const today = adminToday(now)
  const day = adminToday(at)
  const near = NEAR_DAYS[daysBetween(today, day)]
  if (near) return `${formatAdminTime(at)} ${near}`
  const weekday = new Intl.DateTimeFormat("vi-VN", { timeZone: ADMIN_TIME_ZONE, weekday: "long" }).format(at)
  return `${formatAdminTime(at)} ${weekday} ${formatAdminDate(day, today)}`
}

/** `HH:mm dd/MM/yyyy`: cho Lịch sử, Nhật ký hoạt động và CSV, vốn được đọc lại lâu sau. */
export function formatCallbackFull(at: Date): string {
  return `${formatAdminTime(at)} ${adminToday(at).split("-").reverse().join("/")}`
}

const stamp = (iso: unknown) => (typeof iso === "string" ? formatCallbackFull(new Date(iso)) : null)

/** Câu nói lịch hẹn đã đổi thế nào, từ `audit_log.detail` { from, to, status? } của hành động `callback`. */
export function callbackChange(detail: Record<string, unknown>): string {
  const from = stamp(detail.from)
  const to = stamp(detail.to)
  if (to) return from ? `Dời hẹn gọi lại: ${from} → ${to}` : `Hẹn gọi lại ${to}`
  // `status`: đã gọi theo hẹn mà kết quả như cũ. Không có: người dùng bấm Bỏ hẹn.
  return typeof detail.status === "string" ? `Đã gọi theo hẹn ${from}, vẫn ${leadStatusLabel(detail.status)}` : `Bỏ hẹn gọi lại ${from}`
}

/** Phần thêm vào câu "Đổi trạng thái" khi lịch hẹn đổi cùng lúc; không đổi → rỗng. */
export function callbackSuffix(detail: Record<string, unknown>): string {
  const from = stamp(detail.callBackFrom)
  const to = stamp(detail.callBackTo)
  if (to) return `, hẹn gọi lại ${to}`
  return from ? `, xong lịch hẹn ${from}` : ""
}
