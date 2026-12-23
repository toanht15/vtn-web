"use client"

import { useLinkStatus } from "next/link"
import { type ReactNode, useEffect, useRef, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

import { EditorSkeleton, ListSkeleton } from "./skeletons"

// Phản hồi khi chuyển trang trong admin: thứ vừa bấm nháy ngay (LinkPending), và nếu trang mới chưa tới sau một nhịp thì
// vùng nội dung đổi sang khung chờ (PageContent). Cố ý KHÔNG dùng `loading.tsx`: nó bọc trang trong <Suspense>, nên khi
// mở thẳng một URL thì form hiện ra trước lúc React nhận thao tác (chữ gõ sớm bị mất) và trang 404 trả về mã 200.

const SKELETON_DELAY = 180

let target: string | null = null
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

function setTarget(next: string | null) {
  clearTimeout(timer)
  if (target === next) return
  target = next
  listeners.forEach((notify) => notify())
}

/**
 * Báo "đang mở" ngay trên thứ vừa bấm: đặt trong <Link>, phần tử bao gần nhất phải `relative`. Chỉ hiện khi trang mới
 * chưa tới sau 120ms, để chuyển trang nhanh không bị nháy.
 */
export function LinkPending({ className }: { className?: string }) {
  const { pending } = useLinkStatus()
  const marker = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!pending) return
    const path = marker.current?.closest("a")?.pathname
    // Chỉ đổi bộ lọc của trang đang xem (query string) thì giữ nguyên nội dung.
    if (!path || path === window.location.pathname) return
    timer = setTimeout(() => setTarget(path), SKELETON_DELAY)
    return () => setTarget(null)
  }, [pending])

  return (
    <span
      ref={marker}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit] bg-ad-softh/50 opacity-0",
        pending && "animate-ad-pulse opacity-100 [animation-delay:120ms] [animation-fill-mode:backwards]",
        className,
      )}
    />
  )
}

/** Nội dung của màn; đang chờ trang khác thì ẩn (không gỡ, để chuyển trang hỏng thì còn nguyên) và hiện khung chờ. */
export function PageContent({ children }: { children: ReactNode }) {
  const path = useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    () => target,
    () => null,
  )
  // /admin/<khu> là danh sách; sâu hơn là trang sửa.
  const isEditor = path !== null && path.split("/").length > 3
  return (
    <>
      {path === null ? null : isEditor ? <EditorSkeleton /> : <ListSkeleton />}
      <div className={path === null ? "contents" : "hidden"}>{children}</div>
    </>
  )
}
