"use client"

import { useId, useState } from "react"

import { DialogDescription, DialogHeader, DialogTitle } from "@/lib/admin-kit/ui/dialog"
import { Button } from "@/lib/admin-kit/ui/button"
import { Input } from "@/lib/admin-kit/ui/input"
import { adminToday, formatAdminDate, formatAdminTime } from "@/lib/admin/format"
import { callbackPresets, parseCallbackInput, toCallbackInput } from "@/lib/admin/lead-callback"
import { canCallBack, LEAD_CALLBACK_STATUSES, type LeadStatus, leadStatusLabel } from "@/lib/lead-status"
import { cn } from "@/lib/utils"

/**
 * Nội dung hộp Hẹn gọi lại: bấm một giờ gợi ý là lưu ngay, hoặc tự chọn ngày giờ. Lịch hẹn chỉ đi cùng Đã liên hệ / Không
 * liên lạc được, nên khi vừa gọi xong (`afterCall`) hoặc Lead đang ở trạng thái khác thì hỏi luôn kết quả, lưu cùng một lần.
 * Chỉ dựng khi hộp đã mở (trong trình duyệt), nên đọc giờ hiện tại lúc vẽ là đúng.
 */
export function LeadCallbackForm({
  lead: { name, phone, status },
  afterCall = false,
  pending,
  onPick,
  onBack,
}: {
  lead: { name: string; phone: string; status: LeadStatus }
  afterCall?: boolean
  pending: boolean
  onPick: (to: { status: LeadStatus; callBackAt: Date }) => void
  onBack: () => void
}) {
  const id = useId()
  const [now] = useState(() => new Date())
  const [result, setResult] = useState<LeadStatus>(canCallBack(status) ? status : "khong_lien_lac_duoc")
  const [error, setError] = useState<string>()
  const today = adminToday(now)
  const pick = (callBackAt: Date) => onPick({ status: result, callBackAt })

  return (
    <div className="space-y-5">
      <DialogHeader>
        <DialogTitle>Hẹn gọi lại</DialogTitle>
        <DialogDescription>
          {name} · {phone}
        </DialogDescription>
      </DialogHeader>

      {afterCall || !canCallBack(status) ? (
        <fieldset disabled={pending}>
          <legend className="mb-2 font-bold">Kết quả cuộc gọi</legend>
          <div className="flex flex-wrap gap-2.5">
            {[...LEAD_CALLBACK_STATUSES].reverse().map((value) => (
              <label
                key={value}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border px-4 font-medium",
                  result === value ? "border-ad-p bg-ad-s2" : "border-ad-ln",
                )}
              >
                <input type="radio" name={`${id}-kq`} checked={result === value} onChange={() => setResult(value)} className="size-4.5 accent-ad-p" />
                {leadStatusLabel(value)}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div role="group" aria-label="Giờ gợi ý" className="-mx-2 space-y-0.5">
        {callbackPresets(now).map(({ label, at }) => (
          <button
            key={label}
            type="button"
            disabled={pending}
            onClick={() => pick(at)}
            className="flex min-h-13 w-full items-center justify-between gap-4 rounded-2xl px-4 text-left font-bold transition-colors duration-150 hover:bg-ad-s2 active:bg-ad-soft max-lg:text-[17px]"
          >
            {label}
            <span className="font-medium text-ad-m tabular-nums">
              {formatAdminTime(at)}, {formatAdminDate(adminToday(at), today)}
            </span>
          </button>
        ))}
      </div>

      <form
        noValidate
        className="border-t border-ad-ln pt-4"
        onSubmit={(event) => {
          event.preventDefault()
          const at = parseCallbackInput(String(new FormData(event.currentTarget).get("gio") ?? ""))
          if (!at) return setError("Chọn đủ ngày và giờ.")
          if (at <= new Date()) return setError("Giờ này đã qua. Chọn một giờ sau lúc này.")
          setError(undefined)
          pick(at)
        }}
      >
        <label htmlFor={`${id}-gio`} className="mb-2 block font-bold">
          Giờ khác
        </label>
        <div className="flex gap-2.5">
          <Input
            id={`${id}-gio`}
            name="gio"
            type="datetime-local"
            min={toCallbackInput(now)}
            disabled={pending}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-loi` : undefined}
            className="min-w-0 flex-1"
          />
          <Button type="submit" variant="soft" disabled={pending} className="h-11.5">
            Hẹn giờ này
          </Button>
        </div>
        {error ? (
          <p id={`${id}-loi`} role="alert" className="mt-1.5 text-sm font-medium text-ad-red">
            {error}
          </p>
        ) : null}
      </form>

      <Button type="button" variant="outline" className="w-full" onClick={onBack}>
        Quay lại
      </Button>
    </div>
  )
}
