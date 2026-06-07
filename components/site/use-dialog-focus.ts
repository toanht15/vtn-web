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
}

export function useDialogFocus<T extends HTMLElement>(
  active: boolean,
  onClose: () => void,
  { initialFocusRef, lockScroll = true }: DialogFocusOptions = {},
) {
  const dialogRef = useRef<T>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!active) return

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    const previousOverflow = document.body.style.overflow
    const dialog = dialogRef.current

    if (lockScroll) document.body.style.overflow = "hidden"

    const getFocusable = () =>
      dialog
        ? Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
            (element) =>
              !element.hasAttribute("disabled") &&
              element.getAttribute("aria-hidden") !== "true" &&
              element.offsetParent !== null,
          )
        : []

    const focusTarget = initialFocusRef?.current ?? getFocusable()[0] ?? dialog
    window.requestAnimationFrame(() => focusTarget?.focus())

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== "Tab") return

      const focusable = getFocusable()
      if (!focusable.length) {
        event.preventDefault()
        dialog?.focus()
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

    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      if (lockScroll) document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [active, initialFocusRef, lockScroll])

  return dialogRef
}
