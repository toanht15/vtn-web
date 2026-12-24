"use client"

import { CalendarClock } from "lucide-react"
import { useState } from "react"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dialog, DialogContent } from "@/lib/admin-kit/ui/dialog"

import { type CallableLead, useLeadProgress } from "./lead-call"
import { LeadCallbackForm } from "./lead-callback-form"

/** Nút hẹn / dời / bỏ lịch gọi lại trên trang một Lead. Giờ đang hẹn do trang (server) ghi ở trên. */
export function LeadCallbackActions({ lead }: { lead: CallableLead }) {
  const [open, setOpen] = useState(false)
  const { pending, change } = useLeadProgress()
  return (
    <div className="flex flex-wrap gap-2.5">
      <Button type="button" variant="outline" disabled={pending} onClick={() => setOpen(true)}>
        <CalendarClock aria-hidden />
        {lead.callBackAt ? "Dời hẹn" : "Chọn giờ hẹn"}
      </Button>
      {lead.callBackAt ? (
        <Button type="button" variant="ghost" disabled={pending} onClick={() => change(lead, { status: lead.status, callBackAt: null })}>
          Bỏ hẹn
        </Button>
      ) : null}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent sheet>
          <LeadCallbackForm lead={lead} pending={pending} onPick={(to) => change(lead, to, () => setOpen(false))} onBack={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
