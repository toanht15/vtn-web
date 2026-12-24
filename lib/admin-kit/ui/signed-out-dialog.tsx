"use client"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/lib/admin-kit/ui/dialog"

import { PUBLISHING_MESSAGES as M } from "../publishing/messages"

/** Hết phiên khi đang sửa: nội dung còn trên form, mời đăng nhập lại ở tab mới (docs/admin-ui.md §5). */
export function SignedOutDialog({ open, signInHref, onClose }: { open: boolean; signInHref: string; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose() : undefined)}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{M.signedOut.title}</DialogTitle>
          <DialogDescription>{M.signedOut.body}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {M.signedOut.stay}
          </Button>
          <Button asChild>
            <a href={signInHref} target="_blank" rel="noopener" onClick={onClose}>
              {M.signedOut.signIn}
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
