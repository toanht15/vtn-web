"use client"

import { Check, Phone, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useOptimistic, useState, useSyncExternalStore, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/lib/admin-kit/ui/dialog"
import { changeLeadStatusAction } from "@/lib/admin/lead-actions"
import { LEAD_STATUSES, type LeadStatus, leadStatusLabel } from "@/lib/lead-status"
import { cn } from "@/lib/utils"

import { LeadStatusBadge } from "./lead-badges"

// Gọi Lead và ghi kết quả bằng một chạm (docs/admin-ui.md §9), dùng chung cho Tổng quan và trang một Lead. Trạng thái
// lưu ngay khi chọn; thông báo có nút Hoàn tác; mọi lần đổi (kể cả hoàn tác) nằm trong Lịch sử của Lead.

export type CallableLead = { id: string; name: string; phone: string; status: LeadStatus }

/** Đổi trạng thái, gửi kèm trạng thái đang thấy: người khác vừa đổi thì server từ chối, màn được tải lại. */
function useLeadStatus() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  async function send(id: string, to: LeadStatus, from: LeadStatus): Promise<boolean> {
    const result = await changeLeadStatusAction(id, to, from).catch(() => null)
    if (!result) {
      toast.error("Chưa lưu được trạng thái. Kiểm tra kết nối mạng rồi thử lại.")
      return false
    }
    router.refresh()
    if (!result.ok) toast.error(result.error)
    return result.ok && result.changed
  }

  function change(lead: CallableLead, to: LeadStatus, onStart?: () => void) {
    startTransition(async () => {
      onStart?.()
      if (!(await send(lead.id, to, lead.status))) return
      toast.success(`Đã đổi trạng thái thành ${leadStatusLabel(to)}.`, {
        duration: 6000,
        action: {
          label: "Hoàn tác",
          onClick: () => void send(lead.id, lead.status, to).then((ok) => ok && toast.success(`Đã trả về ${leadStatusLabel(lead.status)}.`)),
        },
      })
    })
  }
  return { pending, change }
}

/** Danh sách trạng thái trên trang một Lead: bấm là lưu. */
export function LeadStatusPicker({ lead }: { lead: CallableLead }) {
  const { pending, change } = useLeadStatus()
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
            onClick={() => (selected ? undefined : change(lead, value, () => show(value)))}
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
  const { pending, change } = useLeadStatus()
  // Quay lại sau khi trình duyệt tải lại trang: chưa có cú bấm nào ở lần mở này, đọc bề rộng màn lúc vẽ.
  const [asSheet, setAsSheet] = useState<boolean | null>(null)
  const sheet = calling && (asSheet ?? isPhoneLayout())

  function pick(status: LeadStatus) {
    change(lead, status, () => setCalling(null))
  }

  if (calling && !sheet) {
    return (
      <div role="group" aria-label={`Kết quả cuộc gọi cho ${lead.name}`} className={cn("flex animate-ad-up flex-wrap items-center gap-2", className)}>
        {large ? null : (
          <a href={`tel:${lead.phone}`} className="mr-1.5 text-base font-bold tabular-nums hover:underline">
            {lead.phone}
          </a>
        )}
        <Button type="button" variant="outline" disabled={pending} onClick={() => pick("da_lien_he")}>
          <Check aria-hidden />
          Đã liên hệ
        </Button>
        <Button type="button" variant="outline" disabled={pending} onClick={() => pick("khong_lien_lac_duoc")}>
          Không liên lạc được
        </Button>
        <Button type="button" variant="ghost" size="icon" aria-label="Để sau" title="Để sau" onClick={() => setCalling(null)}>
          <X aria-hidden />
        </Button>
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
      <Dialog open={sheet} onOpenChange={(open) => (open ? undefined : setCalling(null))}>
        <DialogContent sheet>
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
                onClick={() => pick(value)}
                className="flex min-h-13 w-full items-center rounded-2xl px-4 text-left transition-colors duration-150 hover:bg-ad-s2 active:bg-ad-soft [&_span]:text-[17px]"
              >
                <LeadStatusBadge status={value} />
              </button>
            ))}
          </div>
          <Button type="button" variant="outline" onClick={() => setCalling(null)}>
            Để sau
          </Button>
        </DialogContent>
      </Dialog>
    </>
  )
}
