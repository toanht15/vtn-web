"use client"

import { type KeyboardEvent, type PointerEvent, useState } from "react"

import type { TrendDay } from "@/lib/admin/lead-trend"
import { cn } from "@/lib/utils"

/**
 * Cột Lead theo ngày. Rê chuột, chạm hoặc phím mũi tên thì hiện ngày và số: cả dải là một điểm dừng Tab và tự tìm cột
 * gần con trỏ, vì trên điện thoại mỗi cột chỉ rộng cỡ 10px. Nhãn ngày dựng sẵn ở server.
 */
export function OverviewLeadChart({ days }: { days: TrendDay[] }) {
  const last = days.length - 1
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(...days.map((day) => day.count))
  const height = (count: number) => (count / max) * 100
  const shown = active === null ? null : days[active]

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(((event.clientX - box.left) / box.width) * days.length)
    setActive(Math.min(last, Math.max(0, index)))
  }

  function move(event: KeyboardEvent) {
    const from = active ?? last
    const next = { ArrowLeft: from - 1, ArrowDown: from - 1, ArrowRight: from + 1, ArrowUp: from + 1, Home: 0, End: last }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(Math.min(last, Math.max(0, next)))
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Xem số Lead từng ngày"
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={active ?? last}
      aria-valuetext={`${days[active ?? last].label}: ${days[active ?? last].count} Lead`}
      onPointerDown={point}
      onPointerMove={point}
      // Chạm: nhấc tay vẫn giữ số vừa xem, chạm chỗ khác (mất focus) mới ẩn.
      onPointerLeave={(event) => (event.pointerType === "mouse" ? setActive(null) : undefined)}
      onFocus={() => setActive((current) => current ?? last)}
      onBlur={() => setActive(null)}
      onKeyDown={move}
      // `pt-10`: chỗ cho nhãn, nằm trên cột cao nhất.
      className="relative mt-1 flex min-h-56 flex-1 touch-pan-y flex-col rounded-lg pt-10"
    >
      <div className="relative flex flex-1 border-b border-ad-ln">
        {days.map((day, index) => (
          <span key={day.date} className={cn("flex flex-1 items-end justify-center rounded-t-sm", index === active && "bg-ad-soft")}>
            <span className={cn("min-h-0.5 w-3/4 max-w-6 rounded-t-sm", day.recent ? "bg-ad-p" : "bg-ad-bar2")} style={{ height: `${height(day.count)}%` }} />
          </span>
        ))}
        {shown && active !== null ? (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-full mb-1.5 rounded-xl bg-ad-toast px-3 py-1.5 text-sm whitespace-nowrap text-ad-toastt"
            // Luôn ở trên mọi cột để không che cột bên cạnh; dịch theo đúng tỉ lệ vị trí để không thò ra ngoài hai mép.
            style={{ left: `${(active / last) * 100}%`, transform: `translateX(-${(active / last) * 100}%)` }}
          >
            <strong>{shown.count} Lead</strong> · {shown.label}
          </span>
        ) : null}
      </div>
    </div>
  )
}
