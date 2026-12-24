"use client"

import { CalendarClock, Check, ChevronRight, Phone, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useOptimistic, useState, useSyncExternalStore, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/lib/admin-kit/ui/dialog"
import { setLeadProgressAction } from "@/lib/admin/lead-actions"
import { formatCallback } from "@/lib/admin/lead-callback"
import { LEAD_STATUSES, type LeadStatus, leadStatusLabel } from "@/lib/lead-status"
import { cn } from "@/lib/utils"

import { LeadStatusBadge } from "./lead-badges"
import { LeadCallbackForm } from "./lead-callback-form"

// Gọi Lead và ghi kết quả bằng một chạm (docs/admin-ui.md §9), dùng chung cho Tổng quan, danh sách và trang một Lead.
// Trạng thái và lịch hẹn gọi lại lưu ngay khi chọn; thông báo có nút Hoàn tác; mọi lần đổi (kể cả hoàn tác) nằm trong
// Lịch sử của Lead.

export type CallableLead = { id: string; name: string; phone: string; status: LeadStatus; callBackAt: Date | null }

/** `callBackAt` bỏ trống: chỉ ghi kết quả gọi, server tự khép lịch hẹn đã tới (lib/admin/lead-callback.ts). */
type Progress = { status: LeadStatus; callBackAt?: Date | null }

function savedMessage(lead: CallableLead, to: Progress, callBackAt: Date | null): string {
  const status = to.status === lead.status ? "" : `Đã đổi trạng thái thành ${leadStatusLabel(to.status)}.`
  if (lead.callBackAt?.getTime() === callBackAt?.getTime()) return status
  const callback = callBackAt
    ? `Hẹn gọi lại lúc ${formatCallback(callBackAt)}.`
    : `${to.callBackAt === null ? "Đã bỏ hẹn gọi lại" : "Đã xong lịch hẹn"} ${formatCallback(lead.callBackAt!)}.`
  return `${status} ${callback}`.trim()
}

/** Thông báo còn nút Hoàn tác, theo Lead. Đổi tiếp Lead đó thì gỡ: chỉ lần đổi cuối mới hoàn tác được. */
const undoToasts = new Map<string, string | number>()

/** Ghi trạng thái / lịch hẹn, gửi kèm thứ đang thấy: người khác vừa đổi thì server từ chối, màn được tải lại. */
export function useLeadProgress() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  async function send(id: string, to: Progress, from: Progress) {
    const result = await setLeadProgressAction(id, to, from).catch(() => null)
    if (!result) {
      toast.error("Chưa lưu được. Kiểm tra kết nối mạng rồi thử lại.")
      return null
    }
    router.refresh()
    if (!result.ok) toast.error(result.error)
    return result.ok && result.changed ? result : null
  }

  function change(lead: CallableLead, to: Progress, onStart?: () => void) {
    const before = { status: lead.status, callBackAt: lead.callBackAt }
    startTransition(async () => {
      onStart?.()
      const saved = await send(lead.id, to, before)
      if (!saved) return
      const undone = to.status === lead.status ? "Đã trả lịch hẹn về như cũ." : `Đã trả về ${leadStatusLabel(lead.status)}.`
      if (undoToasts.has(lead.id)) toast.dismiss(undoToasts.get(lead.id))
      const undoToast = toast.success(savedMessage(lead, to, saved.callBackAt), {
        duration: 6000,
        action: {
          label: "Hoàn tác",
          onClick: () => void send(lead.id, before, { status: to.status, callBackAt: saved.callBackAt }).then((ok) => ok && toast.success(undone)),
        },
      })
      undoToasts.set(lead.id, undoToast)
    })
  }
  return { pending, change }
}

/** Danh sách trạng thái trên trang một Lead: bấm là lưu. */
export function LeadStatusPicker({ lead }: { lead: CallableLead }) {
  const { pending, change } = useLeadProgress()
  const [shown, show] = useOptimistic(lead.status)
  return (
    <div role="group" aria-label="Trạng thái" className="space-y-1.5">
      {LEAD_STATUSES.map(({ value, label }) => {
        const selected = value === shown
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            disabled={pending}
            onClick={() => (selected ? undefined : change(lead, { status: value }, () => show(value)))}
            className={cn(
              "flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 text-left text-[15px] transition-colors duration-150",
              selected ? "bg-ad-soft font-bold" : "font-medium hover:bg-ad-s2",
            )}
          >
            <span aria-hidden className={cn("size-5 shrink-0 rounded-full bg-ad-s", selected ? "border-6 border-ad-p" : "border-2 border-ad-in")} />
            {label}
          </button>
        )
      })}
    </div>
  )
}

// Lead đang gọi: chỉ giữ id, trong sessionStorage, để khi trình duyệt điện thoại tải lại trang trong lúc gọi thì bảng
// "Cuộc gọi thế nào?" vẫn mở khi quay lại. KHÔNG lưu tên hay số điện thoại ở máy người dùng.
const CALLING_KEY = "vtn-admin-calling"
const listeners = new Set<() => void>()
let fallback: string | null = null

function readCalling(): string | null {
  try {
    return window.sessionStorage.getItem(CALLING_KEY)
  } catch {
    return fallback // trình duyệt chặn bộ nhớ: vẫn chạy trong trang đang mở
  }
}

function setCalling(id: string | null) {
  fallback = id
  try {
    if (id) window.sessionStorage.setItem(CALLING_KEY, id)
    else window.sessionStorage.removeItem(CALLING_KEY)
  } catch {
    // như trên
  }
  listeners.forEach((notify) => notify())
}

function useCalling(leadId: string): boolean {
  const id = useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    readCalling,
    () => null,
  )
  return id === leadId
}

const isPhoneLayout = () => window.matchMedia("(max-width: 1023px)").matches

/**
 * Nút Gọi. Bấm thì mở ứng dụng gọi (`tel:`) và hỏi kết quả: máy tính hiện số cùng hai nút ngay tại chỗ, điện thoại hiện
 * bảng từ đáy với mọi trạng thái. `primary`: nút tô đậm, mỗi nhóm chỉ một.
 * `large`: nút lớn cạnh số điện thoại viết to (trang một Lead), nên không nhắc lại số.
 */
export function LeadCall({ lead, primary = false, large = false, className }: { lead: CallableLead; primary?: boolean; large?: boolean; className?: string }) {
  const calling = useCalling(lead.id)
  const { pending, change } = useLeadProgress()
  // Quay lại sau khi trình duyệt tải lại trang: chưa có cú bấm nào ở lần mở này, đọc bề rộng màn lúc vẽ.
  const [asSheet, setAsSheet] = useState<boolean | null>(null)
  const [scheduling, setScheduling] = useState(false)
  const sheet = calling && (asSheet ?? isPhoneLayout())

  function close() {
    setScheduling(false)
    setCalling(null)
  }
  const pick = (to: Progress) => change(lead, to, close)

  const scheduleForm = <LeadCallbackForm lead={lead} afterCall pending={pending} onPick={pick} onBack={() => setScheduling(false)} />

  if (calling && !sheet) {
    return (
      <div
        role="group"
        data-calling
        aria-label={`Kết quả cuộc gọi cho ${lead.name}`}
        className={cn("flex animate-ad-up flex-wrap items-center gap-2", className)}
      >
        {large ? null : (
          <a href={`tel:${lead.phone}`} className="mr-1.5 text-base font-bold tabular-nums hover:underline">
            {lead.phone}
          </a>
        )}
        <Button type="button" variant="outline" disabled={pending} onClick={() => pick({ status: "da_lien_he" })}>
          <Check aria-hidden />
          Đã liên hệ
        </Button>
        <Button type="button" variant="outline" disabled={pending} onClick={() => pick({ status: "khong_lien_lac_duoc" })}>
          Không liên lạc được
        </Button>
        <Button type="button" variant="outline" disabled={pending} onClick={() => setScheduling(true)}>
          <CalendarClock aria-hidden />
          Hẹn gọi lại
        </Button>
        <Button type="button" variant="ghost" size="icon" aria-label="Để sau" title="Để sau" onClick={close}>
          <X aria-hidden />
        </Button>
        <Dialog open={scheduling} onOpenChange={setScheduling}>
          <DialogContent>{scheduleForm}</DialogContent>
        </Dialog>
      </div>
    )
  }

  return (
    <>
      <Button asChild variant={primary ? "default" : "soft"} className={cn(large && "h-14 px-8 text-lg [&_svg]:size-5.5!", className)}>
        <a
          href={`tel:${lead.phone}`}
          aria-label={`Gọi ${lead.name}`}
          onClick={() => {
            setAsSheet(isPhoneLayout())
            setCalling(lead.id)
          }}
        >
          <Phone aria-hidden />
          Gọi
        </a>
      </Button>
      <Dialog open={sheet} onOpenChange={(open) => (open ? undefined : close())}>
        <DialogContent sheet>
          {scheduling ? (
            scheduleForm
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Cuộc gọi thế nào?</DialogTitle>
                <DialogDescription>
                  {lead.name} · {lead.phone}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-1">
                {LEAD_STATUSES.filter(({ value }) => value !== "moi").map(({ value }) => (
                  <button
                    key={value}
                    type="button"
                    disabled={pending}
                    onClick={() => pick({ status: value })}
                    className="flex min-h-13 w-full items-center rounded-2xl px-4 text-left transition-colors duration-150 hover:bg-ad-s2 active:bg-ad-soft [&_span]:text-[17px]"
                  >
                    <LeadStatusBadge status={value} />
                  </button>
                ))}
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setScheduling(true)}
                  className="flex min-h-13 w-full items-center gap-2.5 rounded-2xl px-4 text-left text-[17px] font-medium transition-colors duration-150 hover:bg-ad-s2 active:bg-ad-soft"
                >
                  <CalendarClock aria-hidden className="-ml-1 size-4.5 shrink-0 text-ad-a" />
                  <span className="flex-1">Hẹn gọi lại</span>
                  <ChevronRight aria-hidden className="size-5 text-ad-m" />
                </button>
              </div>
              <Button type="button" variant="outline" onClick={close}>
                Để sau
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
