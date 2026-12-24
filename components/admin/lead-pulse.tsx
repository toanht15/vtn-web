"use client"

import { usePathname, useRouter } from "next/navigation"
import { createContext, type ReactNode, useContext, useEffect, useState } from "react"

import type { LeadPulse } from "@/lib/admin/leads"
import { ADMIN_HOME, ADMIN_SECTIONS, LEAD_PULSE_PATH } from "@/lib/admin/paths"

// Lead mới tự hiện: tab đang mở hỏi server mỗi phút, và ngay khi người dùng quay lại tab. Số cạnh "Lead" trên menu đổi ở mọi
// màn. Chỉ Tổng quan và danh sách Lead được tải lại: mọi màn khác có thể đang có chữ gõ dở, tải lại có thể làm mất (trang
// một Lead dựng lại ô ghi chú khi người khác vừa sửa).

const INTERVAL = 60_000
/** Vừa bấm, cuộn hay gõ thì hoãn tải lại, để danh sách không xê dịch ngay dưới ngón tay (bấm Gọi nhầm khách). */
const IDLE = 5_000
const LIVE_PATHS: readonly string[] = [ADMIN_HOME, ADMIN_SECTIONS.leads]

const LeadCount = createContext(0)

/** Số Lead cần gọi ngay: Lead Mới và Lead đã tới giờ hẹn. */
export const useLeadsToCall = () => useContext(LeadCount)

async function fetchPulse(): Promise<LeadPulse | null> {
  try {
    // `manual`: hết phiên thì proxy chuyển về trang đăng nhập, không phải câu trả lời.
    const response = await fetch(LEAD_PULSE_PATH, { cache: "no-store", redirect: "manual" })
    return response.ok ? ((await response.json()) as LeadPulse) : null
  } catch {
    return null // mất mạng: lượt sau hỏi lại
  }
}

/** Đang mở hộp thoại hoặc đang ghi kết quả một cuộc gọi. */
const isBusy = () => document.querySelector('[role="dialog"], [data-calling]') !== null

/** `pulse`: số đọc cùng lúc dựng trang; `null` khi người dùng không có quyền Lead. */
export function LeadPulseProvider({ pulse, children }: { pulse: LeadPulse | null; children: ReactNode }) {
  const router = useRouter()
  const live = LIVE_PATHS.includes(usePathname())
  const version = pulse?.version
  const [polled, setPolled] = useState<{ since: string; count: number } | null>(null)
  // Số hỏi được chỉ thay cho số của đúng lần dựng đó: trang dựng lại thì số của server là mới nhất.
  const count = polled && polled.since === version ? polled.count : (pulse?.count ?? 0)

  useEffect(() => {
    if (!version) return
    let stopped = false
    let lastInput = 0
    let retry: ReturnType<typeof setTimeout> | undefined

    function refreshWhenIdle() {
      clearTimeout(retry)
      if (stopped || document.hidden) return
      if (isBusy() || Date.now() - lastInput < IDLE) retry = setTimeout(refreshWhenIdle, IDLE)
      else router.refresh()
    }
    async function check() {
      if (document.hidden) return
      const next = await fetchPulse()
      if (stopped || !next || next.version === version) return
      setPolled({ since: version!, count: next.count })
      if (live) refreshWhenIdle()
    }
    const onInput = () => {
      lastInput = Date.now()
    }

    const timer = setInterval(check, INTERVAL)
    const inputs = ["pointerdown", "keydown", "wheel", "touchmove"] as const
    document.addEventListener("visibilitychange", check)
    for (const type of inputs) window.addEventListener(type, onInput, { passive: true })
    return () => {
      stopped = true
      clearInterval(timer)
      clearTimeout(retry)
      document.removeEventListener("visibilitychange", check)
      for (const type of inputs) window.removeEventListener(type, onInput)
    }
  }, [version, live, router])

  return <LeadCount value={count}>{children}</LeadCount>
}
