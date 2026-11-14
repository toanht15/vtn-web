"use client"

import { useSyncExternalStore } from "react"

/** Ngày hôm nay theo giờ máy người xem, dạng ISO YYYY-MM-DD. */
export function todayISO(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

const subscribe = () => () => {}

/**
 * Ngày hôm nay cho các quy tắc đợt đang tuyển / countdown.
 * Lúc prerender và hydrate trả "" (chưa biết ngày người xem) để không lệch HTML;
 * ngay sau hydrate trả ngày thật.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribe, todayISO, () => "")
}
