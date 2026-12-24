"use client"

import { useSyncExternalStore } from "react"
import { Toaster } from "sonner"

function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query)
      media.addEventListener("change", notify)
      return () => media.removeEventListener("change", notify)
    },
    () => window.matchMedia(query).matches,
    () => true,
  )
}

/**
 * Thông báo việc vừa làm xong, tự tắt sau ~3 giây (docs/admin-ui.md §7). Góc dưới phải trên máy tính, để không che nút ở
 * đầu trang; phía trên trên điện thoại, vì đáy màn là menu và thanh Lưu / Xuất bản.
 */
export function AdminToaster() {
  const desktop = useMedia("(min-width: 1024px)")
  // Dưới 1280px thanh Lưu / Xuất bản nằm ở đáy trang sửa: đẩy thông báo lên trên thanh đó.
  const wide = useMedia("(min-width: 1280px)")
  return (
    <Toaster
      position={desktop ? "bottom-right" : "top-center"}
      offset={{ bottom: wide ? 28 : 100, right: 28 }}
      duration={3000}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-(--width) items-center gap-3 rounded-2xl bg-ad-toast px-4.5 py-3.5 font-sans text-[15px] leading-snug text-ad-toastt shadow-ad-pop max-lg:w-full",
          content: "min-w-0 flex-1",
          icon: "shrink-0",
          actionButton: "min-h-11 shrink-0 cursor-pointer rounded-full px-3 font-bold underline underline-offset-4",
        },
      }}
    />
  )
}
