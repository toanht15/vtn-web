"use client"

import { useEffect, useRef, type RefObject } from "react"

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",")

type DialogFocusOptions = {
  initialFocusRef?: RefObject<HTMLElement | null>
  lockScroll?: boolean
  /** `current = false` ngay trước khi đóng: không trả focus về chỗ cũ (vd đóng vì khách sang trang khác). */
  restoreFocusRef?: RefObject<boolean>
}

type OpenDialog = {
  element: HTMLElement | null
  /** Nơi nhận lại focus khi hộp thoại này đóng. */
  returnFocus: HTMLElement | null
  close: () => void
  shouldRestoreFocus: () => boolean
}

// Các hộp thoại đang mở, cuối mảng là lớp trên cùng. Escape và Tab chỉ tác động lớp trên cùng.
const openDialogs: OpenDialog[] = []

// Khoá cuộn đếm theo số hộp thoại: chỉ lớp cuối cùng đóng mới trả lại overflow, nên đóng theo thứ tự nào cũng
// đúng. Mỗi hộp thoại tự lưu/trả thì lớp đóng sau trả lại "hidden" của lớp kia và trang kẹt cuộn.
let scrollLocks = 0
let overflowBeforeLock = ""

function lockBodyScroll() {
  if (scrollLocks++ === 0) {
    overflowBeforeLock = document.body.style.overflow
    document.body.style.overflow = "hidden"
  }
}

function unlockBodyScroll() {
  if (--scrollLocks === 0) document.body.style.overflow = overflowBeforeLock
}

function focusableIn(dialog: HTMLElement | null) {
  return dialog
    ? Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) =>
          !element.hasAttribute("disabled") &&
          element.getAttribute("aria-hidden") !== "true" &&
          element.offsetParent !== null,
      )
    : []
}

// Một listener chung cho mọi hộp thoại. Mỗi hộp thoại một listener thì một lần Escape có thể đóng cả hai: React
// gỡ lớp trên xong trước khi listener kế tiếp chạy, và lớp dưới lúc đó đã thành trên cùng.
function onKeyDown(event: KeyboardEvent) {
  const top = openDialogs.at(-1)
  if (!top) return

  if (event.key === "Escape") {
    event.preventDefault()
    top.close()
    return
  }

  if (event.key !== "Tab") return

  const focusable = focusableIn(top.element)
  if (!focusable.length) {
    event.preventDefault()
    top.element?.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const activeElement = document.activeElement

  if (event.shiftKey && activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function addDialog(dialog: OpenDialog) {
  if (openDialogs.length === 0) document.addEventListener("keydown", onKeyDown)
  openDialogs.push(dialog)
}

/** Gỡ hộp thoại, trả focus nếu nó đang ở trên cùng. */
function removeDialog(dialog: OpenDialog) {
  const restoreFocus = dialog.shouldRestoreFocus()
  const index = openDialogs.indexOf(dialog)
  const above = openDialogs[index + 1]
  openDialogs.splice(index, 1)
  if (openDialogs.length === 0) document.removeEventListener("keydown", onKeyDown)

  if (above) {
    // Lớp dưới đóng trước: focus ở yên lớp trên; lớp trên đóng thì về thẳng chỗ cũ của lớp dưới.
    if (above.returnFocus && dialog.element?.contains(above.returnFocus)) {
      above.returnFocus = restoreFocus ? dialog.returnFocus : null
    }
  } else if (restoreFocus) {
    dialog.returnFocus?.focus()
  }
}

export function useDialogFocus<T extends HTMLElement>(
  active: boolean,
  onClose: () => void,
  { initialFocusRef, lockScroll = true, restoreFocusRef }: DialogFocusOptions = {},
) {
  const dialogRef = useRef<T>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!active) return

    const dialog: OpenDialog = {
      element: dialogRef.current,
      returnFocus: document.activeElement instanceof HTMLElement ? document.activeElement : null,
      close: () => onCloseRef.current(),
      shouldRestoreFocus: () => restoreFocusRef?.current ?? true,
    }
    addDialog(dialog)
    if (lockScroll) lockBodyScroll()

    const focusTarget = initialFocusRef?.current ?? focusableIn(dialog.element)[0] ?? dialog.element
    const frame = window.requestAnimationFrame(() => focusTarget?.focus())

    return () => {
      window.cancelAnimationFrame(frame)
      if (lockScroll) unlockBodyScroll()
      removeDialog(dialog)
    }
  }, [active, initialFocusRef, lockScroll, restoreFocusRef])

  return dialogRef
}
