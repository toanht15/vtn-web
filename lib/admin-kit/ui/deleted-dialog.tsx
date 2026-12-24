"use client"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/lib/admin-kit/ui/dialog"

import { PUBLISHING_MESSAGES as M } from "../publishing/messages"

/** Mục bị xoá trong lúc đang sửa: không còn gì để tải lại, cho chép nội dung ra hoặc về danh sách (docs/admin-ui.md §5). */
export function DeletedDialog({ open, onLeave, onStay }: { open: boolean; onLeave: () => void; onStay: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onStay() : undefined)}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{M.deleted.title}</DialogTitle>
          <DialogDescription>{M.deleted.body}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onStay}>
            {M.deleted.stay}
          </Button>
          <Button type="button" onClick={onLeave}>
            {M.deleted.leave}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
