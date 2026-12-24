"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/lib/admin-kit/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/lib/admin-kit/ui/dialog"

import { PUBLISHING_MESSAGES as M } from "../publishing/messages"

// Chặn rời trang khi còn thay đổi chưa lưu (docs/admin-ui.md §5):
// - bấm link trong app (sidebar, breadcrumb…) hoặc gửi form có `data-leave-guard` (Đăng xuất) → hộp
//   "Bạn có thay đổi chưa lưu" với Bỏ thay đổi · Ở lại · Lưu nháp rồi rời;
// - đang chạy dở một việc không có gì để lưu (tải ảnh lên, #252): truyền `text` thay cho `onSave`, hộp chỉ còn
//   Rời trang · Ở lại;
// - đóng tab / reload → hộp mặc định của trình duyệt (beforeunload).
// App Router chưa có API chặn chuyển trang, nên bắt sự kiện click/submit ở pha capture trên document, trước
// khi <Link> của Next xử lý. Nút Back của trình duyệt chưa chặn được.

type Pending = { kind: "link"; href: string } | { kind: "form"; form: HTMLFormElement }

function internalHref(anchor: HTMLAnchorElement): string | null {
  if (anchor.target && anchor.target !== "_self") return null
  if (anchor.hasAttribute("download")) return null
  const url = new URL(anchor.href, window.location.href)
  if (url.origin !== window.location.origin) return null
  // Chỉ đổi #hash trên cùng trang: không phải rời trang.
  if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return null
  return url.pathname + url.search + url.hash
}

type LeaveGuardProps = { when: boolean } & (
  | { onSave: () => Promise<boolean>; text?: undefined }
  | {
      onSave?: undefined
      text: { title: string; body: string; leave: string; stay: string }
    }
)

export function LeaveGuard({ when, onSave, text }: LeaveGuardProps) {
  const router = useRouter()
  const [pending, setPending] = useState<Pending | null>(null)
  const [saving, setSaving] = useState(false)
  const bypass = useRef(false)
  /** Lúc bấm link mở ứng dụng khác (`tel:`, `mailto:`): Chrome vẫn bắn beforeunload dù trang không đi đâu. */
  const appLinkAt = useRef(-Infinity)
  // Việc dở chạy xong khi hộp đang mở: không còn gì để hỏi, đóng hộp và ở lại để thấy kết quả.
  if (text && !when && pending) setPending(null)
  // Việc dở nằm trong component: link chỉ đổi query của trang đang mở không gỡ component nên không làm mất việc đó.
  const allowSamePage = text !== undefined

  useEffect(() => {
    if (!when) return
    bypass.current = false
    function onClick(event: MouseEvent) {
      if (bypass.current || event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = (event.target as Element | null)?.closest?.("a[href]")
      if (!(anchor instanceof HTMLAnchorElement)) return
      if (!anchor.protocol.startsWith("http")) appLinkAt.current = event.timeStamp
      const href = internalHref(anchor)
      if (!href) return
      if (allowSamePage && new URL(href, window.location.href).pathname === window.location.pathname) return
      event.preventDefault()
      event.stopPropagation()
      setPending({ kind: "link", href })
    }
    function onSubmit(event: SubmitEvent) {
      const form = event.target
      if (bypass.current || !(form instanceof HTMLFormElement) || !form.hasAttribute("data-leave-guard")) return
      event.preventDefault()
      event.stopPropagation()
      setPending({ kind: "form", form })
    }
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (bypass.current || event.timeStamp - appLinkAt.current < 1000) return
      event.preventDefault()
      event.returnValue = ""
    }
    document.addEventListener("click", onClick, true)
    document.addEventListener("submit", onSubmit, true)
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => {
      document.removeEventListener("click", onClick, true)
      document.removeEventListener("submit", onSubmit, true)
      window.removeEventListener("beforeunload", onBeforeUnload)
    }
  }, [when, allowSamePage])

  function leave(target: Pending) {
    bypass.current = true
    setPending(null)
    if (target.kind === "link") router.push(target.href)
    else target.form.requestSubmit()
  }

  async function saveAndLeave() {
    if (!pending || !onSave) return
    setSaving(true)
    const ok = await onSave()
    setSaving(false)
    if (ok) leave(pending)
    else setPending(null)
  }

  return (
    <Dialog open={pending !== null} onOpenChange={(open) => (!open && !saving ? setPending(null) : undefined)}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{text?.title ?? M.leaveDialog.title}</DialogTitle>
          <DialogDescription>{text?.body ?? M.leaveDialog.body}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            className="text-ad-red hover:text-ad-red"
            disabled={saving}
            onClick={() => pending && leave(pending)}
          >
            {text?.leave ?? M.leaveDialog.discard}
          </Button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button type="button" variant={onSave ? "outline" : "default"} disabled={saving} onClick={() => setPending(null)}>
              {text?.stay ?? M.leaveDialog.stay}
            </Button>
            {onSave ? (
              <Button type="button" disabled={saving} onClick={saveAndLeave}>
                {saving ? M.buttons.saving : M.leaveDialog.saveAndLeave}
              </Button>
            ) : null}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
