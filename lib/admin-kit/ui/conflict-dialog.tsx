"use client"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/lib/admin-kit/ui/dialog"

import { PUBLISHING_MESSAGES as M } from "../publishing/messages"
import type { Conflict } from "../publishing/types"

/** Người khác vừa lưu / xuất bản bản mới hơn: không tự gộp, mời tải lại (docs/admin-ui.md §5). */
export function ConflictDialog({
  conflict,
  formatTime,
  onReload,
  onStay,
}: {
  conflict: Conflict | null
  formatTime: (date: Date) => string
  onReload: () => void
  onStay: () => void
}) {
  return (
    <Dialog open={conflict !== null} onOpenChange={(next) => (!next ? onStay() : undefined)}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{M.conflict.title}</DialogTitle>
          <DialogDescription>{conflict ? M.conflict.body(conflict.by, formatTime(new Date(conflict.at))) : null}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onStay}>
            {M.conflict.stay}
          </Button>
          <Button type="button" onClick={onReload}>
            {M.conflict.reload}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
