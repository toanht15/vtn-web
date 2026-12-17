"use client"

import { usePathname } from "next/navigation"

import { PREVIEW_MESSAGES, previewExitHref } from "@/lib/preview"

/**
 * Thanh nhỏ khi đang Xem trước bản nháp (#163): "Đang xem bản nháp · Thoát". Chỉ hiện khi draftMode bật
 * (app/(site)/site-providers.tsx). "Thoát" là link thường (không phải next/link): route tắt draftMode rồi
 * tải lại trang bằng bản khách thấy.
 */
export function PreviewBar() {
  const pathname = usePathname()
  return (
    <div
      role="region"
      aria-label="Xem trước"
      className="fixed bottom-4 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full bg-vtn-ink py-1 pr-2 pl-5 text-sm text-white shadow-lg"
    >
      <span>{PREVIEW_MESSAGES.banner}</span>
      <span aria-hidden>·</span>
      <a
        href={previewExitHref(pathname)}
        className="inline-flex min-h-11 items-center rounded-full px-3 font-bold text-vtn-secondary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-vtn-secondary focus-visible:outline-none"
      >
        {PREVIEW_MESSAGES.exit}
      </a>
    </div>
  )
}
