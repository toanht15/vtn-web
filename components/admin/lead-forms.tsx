"use client"

import { useRouter } from "next/navigation"
import { useId, useState, useTransition } from "react"
import { toast } from "sonner"

import { Button } from "@/lib/admin-kit/ui/button"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import { type LeadActionResult, retryLeadSheetAction, saveLeadNoteAction } from "@/lib/admin/lead-actions"

import { FormError } from "./form-field"

// Phần xử lý trên trang một Lead (#171): ghi chú của Tư vấn viên, gửi lại sang Sheet. Đổi trạng thái và
// gọi: lead-call.tsx. Không có Nháp / Xuất bản — mỗi thay đổi có hiệu lực ngay, kèm toast, và ghi vào Lịch sử (audit_log).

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
      <label htmlFor={id} className="block font-bold">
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
      />
      <p id={`${id}-hint`} className="text-sm text-ad-m">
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
