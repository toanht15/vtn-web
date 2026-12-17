"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

import { PUBLISHING_MESSAGES as M } from "../publishing/messages"

/** Hộp xác nhận Xuất bản: liệt kê các trường đã đổi so với bản trên site (docs/admin-ui.md §5). */
export function PublishDialog({
  open,
  changed,
  created,
  pending,
  onConfirm,
  onCancel,
}: {
  open: boolean
  /** Nhãn các trường đổi. */
  changed: string[]
  /** Mục mới, chưa có trên site. */
  created: boolean
  pending: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => (!next && !pending ? onCancel() : undefined)}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{M.publishDialog.title}</DialogTitle>
          <DialogDescription>{created ? M.publishDialog.created : M.publishDialog.changed}</DialogDescription>
        </DialogHeader>
        <ul className="list-disc space-y-1 pl-5 text-sm text-vtn-ink" aria-label="Các trường đã đổi">
          {changed.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
        <p className="text-xs text-neutral-500">{M.publishDialog.note}</p>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
            {M.publishDialog.cancel}
          </Button>
          <Button type="button" onClick={onConfirm} disabled={pending}>
            {pending ? M.buttons.publishing : M.publishDialog.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
