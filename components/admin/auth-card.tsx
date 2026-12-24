import type { ReactNode } from "react"

import { AdminLogo } from "./admin-logo"

/** Khung các màn trước khi đăng nhập (Đăng nhập, Quên mật khẩu, Đặt mật khẩu): logo, tiêu đề, một ô giữa màn. */
export function AuthCard({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12 text-[15px] leading-normal">
      <div className="w-full max-w-[420px] animate-ad-up space-y-7 rounded-3xl bg-ad-s px-6 py-9 sm:px-10">
        <div className="space-y-6">
          <AdminLogo width={164} />
          <div className="space-y-1.5">
            <h1 className="text-[26px] leading-tight font-black tracking-[-0.01em]">{title}</h1>
            {description ? <p className="text-ad-m">{description}</p> : null}
          </div>
        </div>
        {children}
      </div>
    </main>
  )
}

/** Lời báo việc vừa xong, không phải lỗi. */
export function AuthNotice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-[14px] bg-ad-soft px-4 py-3 text-ad-t">
      {children}
    </p>
  )
}
