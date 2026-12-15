"use client"

import { useEffect } from "react"

import "./globals.css"
import { reportClientError } from "@/lib/sentry-client"

// Lỗi không bắt được ở layout gốc: Next thay cả trang bằng component này (phải tự có <html>/<body>,
// tự import globals.css vì layout gốc không còn). Error boundary đã "nuốt" lỗi nên window.onerror
// không thấy — gửi Sentry ở đây (#132).
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    reportClientError(error)
  }, [error])

  return (
    <html lang="vi">
      <body className="bg-vtn-bg px-6 py-16 text-center font-sans text-vtn-ink">
        <h1 className="text-[25px] font-black text-vtn-primary">Đã có lỗi xảy ra</h1>
        <p className="mt-4 text-lg">Xin lỗi bạn, trang chưa hiển thị được. Bạn thử tải lại nhé.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-[14px] bg-vtn-primary px-6 py-3 text-lg font-black text-white"
        >
          Tải lại
        </button>
      </body>
    </html>
  )
}
