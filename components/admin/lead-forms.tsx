"use client"

import { ChevronDown } from "lucide-react"
import { unstable_rethrow, useRouter } from "next/navigation"
import { type ReactNode, useId, useState, useTransition } from "react"
import { toast } from "sonner"

import { PUBLISHING_MESSAGES } from "@/lib/admin-kit/publishing/messages"
import { isSignedOut } from "@/lib/admin-kit/signed-out"
import { Button } from "@/lib/admin-kit/ui/button"
import { LeaveGuard } from "@/lib/admin-kit/ui/leave-guard"
import { Textarea } from "@/lib/admin-kit/ui/textarea"
import { type LeadActionResult, retryLeadSheetAction, saveLeadNoteAction } from "@/lib/admin/lead-actions"
import { cn } from "@/lib/utils"

import { FormError } from "./form-field"

// Phần cần JavaScript của màn Lead (#171): ghi chú của Tư vấn viên, gửi lại sang Sheet, nút "Thêm bộ lọc". Đổi trạng
// thái và gọi: lead-call.tsx. Không có Nháp / Xuất bản — mỗi thay đổi có hiệu lực ngay, kèm toast, và ghi vào Lịch sử
// (audit_log).

const NOTE_MAX = 2000

const NOTE_LEAVE_TEXT = {
  title: "Ghi chú chưa lưu",
  body: "Rời trang bây giờ thì mất ghi chú bạn vừa gõ.",
  leave: "Rời trang",
  stay: "Ở lại",
}

/** Không lưu được (mất mạng, hết phiên) thì báo lỗi tại chỗ: chữ đang gõ còn nguyên, bấm lại được. */
function useLeadAction() {
  const router = useRouter()
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  function run(task: () => Promise<LeadActionResult>, done: string) {
    setError(undefined)
    startTransition(async () => {
      const result = await task().catch(async (failure: unknown): Promise<LeadActionResult> => {
        unstable_rethrow(failure) // server đang chuyển trang (mất quyền), không phải lỗi mạng
        const { signedOut, errors } = PUBLISHING_MESSAGES
        return { ok: false, error: (await isSignedOut(window.location.href)) ? `${signedOut.title}. ${signedOut.body}` : errors.network }
      })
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

/** Remount (key = Lead + ghi chú đã lưu) sau mỗi lần lưu để `base` luôn là bản trong DB. */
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
      className="space-y-3"
    >
      <h2 className="text-[19px] font-black">
        <label htmlFor={id}>Ghi chú của Tư vấn viên</label>
      </h2>
      <FormError message={error} />
      <Textarea
        id={id}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={NOTE_MAX}
        rows={4}
        placeholder="Khách hỏi gì, hẹn gọi lại lúc nào"
        disabled={pending}
        aria-describedby={`${id}-hint`}
      />
      <p id={`${id}-hint`} className="text-sm text-ad-m">
        Người khác mở Lead này sẽ thấy ghi chú. Mỗi lần lưu được giữ trong Lịch sử.
      </p>
      <Button type="submit" variant="outline" disabled={pending || !dirty}>
        {pending ? "Đang lưu…" : "Lưu ghi chú"}
      </Button>
      <LeaveGuard when={dirty} text={NOTE_LEAVE_TEXT} />
    </form>
  )
}

/**
 * Bộ lọc ít dùng, gập sau nút "Thêm bộ lọc". Gập là ẩn chứ không gỡ, nên ô đã điền vẫn được gửi cùng form. `inUse`: mở
 * sẵn khi đang lọc bằng các ô này.
 */
export function MoreFilters({ inUse, children }: { inUse: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(inUse)
  const id = useId()
  return (
    <>
      <Button type="button" variant="ghost" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        Thêm bộ lọc
        <ChevronDown aria-hidden className={cn("transition-transform duration-150", open && "rotate-180")} />
      </Button>
      {open ? <span aria-hidden className="-mt-2.5 h-0 basis-full max-sm:hidden" /> : null}
      <div id={id} className={open ? "contents" : "hidden"}>
        {children}
      </div>
    </>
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
