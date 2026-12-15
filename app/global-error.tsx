"use client"

import { useEffect } from "react"

import { reportClientError } from "@/lib/sentry-client"

// Lỗi không bắt được ở layout gốc: Next thay cả trang bằng component này (phải tự có <html>/<body>).
// Error boundary đã "nuốt" lỗi nên window.onerror không thấy — gửi Sentry ở đây (#132).
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    reportClientError(error)
  }, [error])

  return (
    <html lang="vi">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "64px 24px", textAlign: "center", color: "#333333" }}>
        <h1 style={{ fontSize: 25, fontWeight: 900, color: "#5246F2" }}>Đã có lỗi xảy ra</h1>
        <p style={{ fontSize: 18 }}>Xin lỗi bạn, trang chưa hiển thị được. Bạn thử tải lại nhé.</p>
        <button
          type="button"
          onClick={reset}
          style={{ marginTop: 24, padding: "12px 24px", fontSize: 18, fontWeight: 900, color: "#fff", background: "#5246F2", border: 0, borderRadius: 14, cursor: "pointer" }}
        >
          Tải lại
        </button>
      </body>
    </html>
  )
}
