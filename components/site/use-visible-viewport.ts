"use client"

import { useEffect, useState } from "react"

import type { VisibleViewport } from "@/lib/visible-viewport"

function read(): VisibleViewport {
  const vv = window.visualViewport
  return {
    layoutHeight: window.innerHeight,
    visibleTop: vv?.offsetTop ?? 0,
    visibleHeight: vv?.height ?? window.innerHeight,
  }
}

/**
 * Phần màn hình còn nhìn thấy, cập nhật khi bàn phím ảo bật/tắt, xoay máy hay
 * trình duyệt cuộn phần nhìn thấy. `null` trước khi chạy trên trình duyệt.
 * `active = false` thì không lắng nghe (vd khung chat đang đóng).
 */
export function useVisibleViewport(active = true): VisibleViewport | null {
  const [viewport, setViewport] = useState<VisibleViewport | null>(null)

  useEffect(() => {
    if (!active) return
    const vv = window.visualViewport
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() =>
        setViewport((prev) => {
          const next = read()
          return prev &&
            prev.layoutHeight === next.layoutHeight &&
            prev.visibleTop === next.visibleTop &&
            prev.visibleHeight === next.visibleHeight
            ? prev
            : next
        }),
      )
    }
    update()
    vv?.addEventListener("resize", update)
    vv?.addEventListener("scroll", update)
    window.addEventListener("resize", update)
    return () => {
      cancelAnimationFrame(frame)
      vv?.removeEventListener("resize", update)
      vv?.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [active])

  return viewport
}
