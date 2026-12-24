"use client"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/lib/admin-kit/ui/dialog"

import { PUBLISHING_MESSAGES as M } from "../publishing/messages"

/** Bấm Xem trước khi còn thay đổi chưa lưu: hỏi lưu nháp trước (docs/admin-ui.md §5). */
export function PreviewDialog({
  open,
  pending,
  onConfirm,
  onCancel,
}: {
  open: boolean
  pending: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => (!next && !pending ? onCancel() : undefined)}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{M.preview.askTitle}</DialogTitle>
          <DialogDescription>{M.preview.askBody}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
            {M.preview.cancel}
          </Button>
          <Button type="button" onClick={onConfirm} disabled={pending}>
            {pending ? M.buttons.saving : M.preview.saveAndPreview}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
