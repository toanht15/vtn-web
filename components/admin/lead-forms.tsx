"use client"

import { useRouter } from "next/navigation"
import { useId, useState, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { changeLeadStatusAction, type LeadActionResult, retryLeadSheetAction, saveLeadNoteAction } from "@/lib/admin/lead-actions"
import { LEAD_STATUSES, type LeadStatus } from "@/lib/lead-status"

import { FormError } from "./form-field"

// Phần xử lý trên trang một Lead (#171): đổi trạng thái, ghi chú của Tư vấn viên, gửi lại sang Sheet. Không có
// Nháp / Xuất bản — mỗi thay đổi có hiệu lực ngay, kèm toast, và ghi vào Lịch sử (audit_log).

const NOTE_MAX = 2000

function useLeadAction() {
  const router = useRouter()
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  function run(task: () => Promise<LeadActionResult>, done: string) {
    setError(undefined)
    startTransition(async () => {
      const result = await task()
      if (!result.ok) {
        setError(result.error)
        return
      }
      if (result.changed) toast.success(done)
      router.refresh()
    })
  }
  return { error, pending, run }
}

export function LeadStatusForm({ leadId, status }: { leadId: string; status: LeadStatus }) {
  const [value, setValue] = useState<LeadStatus>(status)
  const { error, pending, run } = useLeadAction()
  const id = useId()
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const label = LEAD_STATUSES.find((s) => s.value === value)?.label
        run(() => changeLeadStatusAction(leadId, value), `Đã đổi trạng thái thành ${label}.`)
      }}
      className="space-y-3"
    >
      <FormError message={error} />
      <fieldset disabled={pending} className="space-y-2">
        <legend className="mb-1 text-sm font-medium text-vtn-ink">Trạng thái</legend>
        {LEAD_STATUSES.map((s) => (
          <label key={s.value} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-vtn-ink">
            <input
              type="radio"
              name={`${id}-status`}
              value={s.value}
              checked={value === s.value}
              onChange={() => setValue(s.value)}
              className="size-4 shrink-0 accent-vtn-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary focus-visible:ring-offset-2"
            />
            {s.label}
          </label>
        ))}
      </fieldset>
      <Button type="submit" variant="outline" disabled={pending || value === status}>
        Lưu trạng thái
      </Button>
    </form>
  )
}

/** Remount (key = ghi chú đã lưu) sau mỗi lần lưu để `base` luôn là bản trong DB. */
export function LeadNoteForm({ leadId, note }: { leadId: string; note: string }) {
  const [value, setValue] = useState(note)
  const { error, pending, run } = useLeadAction()
  const id = useId()
  const dirty = value.trim() !== note
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        run(() => saveLeadNoteAction(leadId, value, note), value.trim() ? "Đã lưu ghi chú." : "Đã xoá ghi chú.")
      }}
      className="space-y-2"
    >
      <FormError message={error} />
      <label htmlFor={id} className="text-sm font-medium text-vtn-ink">
        Ghi chú của Tư vấn viên
      </label>
      <Textarea
        id={id}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={NOTE_MAX}
        rows={5}
        disabled={pending}
        aria-describedby={`${id}-hint`}
        className="bg-white"
      />
      <p id={`${id}-hint`} className="text-xs text-neutral-500">
        Người khác mở Lead này sẽ thấy ghi chú. Mỗi lần lưu được giữ trong Lịch sử.
      </p>
      <Button type="submit" variant="outline" disabled={pending || !dirty}>
        Lưu ghi chú
      </Button>
    </form>
  )
}

export function LeadSheetRetryButton({ leadId }: { leadId: string }) {
  const { error, pending, run } = useLeadAction()
  return (
    <div className="space-y-2">
      <FormError message={error} />
      <Button type="button" variant="outline" disabled={pending} onClick={() => run(() => retryLeadSheetAction(leadId), "Đã đưa Lead vào hàng chờ chép sang Sheet.")}>
        Gửi lại sang Sheet
      </Button>
    </div>
  )
}
