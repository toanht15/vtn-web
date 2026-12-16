import type { Metadata } from "next"
import Image from "next/image"
import { redirect } from "next/navigation"

import { SignInForm } from "@/components/admin/sign-in-form"
import { Card, CardContent } from "@/components/ui/card"
import { safeNextPath } from "@/lib/admin-kit/auth/redirect"
import { getAdminUser } from "@/lib/admin/auth"
import { ADMIN_HOME } from "@/lib/admin/paths"

export const metadata: Metadata = { title: "Đăng nhập" }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams
  const target = safeNextPath(next, ADMIN_HOME)
  if (await getAdminUser()) redirect(target)

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <Card className="w-full max-w-sm">
        <CardContent className="space-y-6 p-8">
          <div className="space-y-3 text-center">
            <Image src="/navigation/logo-nav.svg" alt="Việt Tinh Nguyên" width={180} height={33} className="mx-auto h-8 w-auto" priority />
            <h1 className="text-2xl font-black text-vtn-primary">Đăng nhập Trang quản trị</h1>
            <p className="text-sm text-muted-foreground">Dành cho nhân viên Việt Tinh Nguyên.</p>
          </div>
          <SignInForm next={target === ADMIN_HOME ? undefined : target} />
        </CardContent>
      </Card>
    </main>
  )
}
