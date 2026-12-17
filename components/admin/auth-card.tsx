import Image from "next/image"
import type { ReactNode } from "react"

import { Card, CardContent } from "@/components/ui/card"

/** Khung các màn trước khi đăng nhập (Đăng nhập, Quên mật khẩu, Đặt mật khẩu): logo, tiêu đề, một thẻ giữa màn. */
export function AuthCard({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <Card className="w-full max-w-sm">
        <CardContent className="space-y-6 p-8">
          <div className="space-y-3 text-center">
            <Image src="/navigation/logo-nav.svg" alt="Việt Tinh Nguyên" width={180} height={33} className="mx-auto h-8 w-auto" priority />
            <h1 className="text-2xl font-black text-vtn-primary">{title}</h1>
            {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
          </div>
          {children}
        </CardContent>
      </Card>
    </main>
  )
}

/** Lời báo xanh/tím (việc vừa xong), không phải lỗi. */
export function AuthNotice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-lg border border-vtn-primary/30 bg-vtn-primary/5 px-4 py-3 text-sm text-vtn-ink">
      {children}
    </p>
  )
}
