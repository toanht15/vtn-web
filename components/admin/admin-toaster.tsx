"use client"

import { Toaster } from "sonner"

/** Toast góc trên phải, tự tắt sau ~3 giây — chỉ cho việc vừa làm xong, không cho lỗi (docs/admin-ui.md §7). */
export function AdminToaster() {
  return <Toaster position="top-right" duration={3000} toastOptions={{ className: "font-sans text-sm" }} />
}
