import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { AuthCard, AuthNotice } from "@/components/admin/auth-card"
import { SignInForm } from "@/components/admin/sign-in-form"
import { safeNextPath } from "@/lib/admin-kit/auth/redirect"
import { getAdminUser } from "@/lib/admin/auth"
import { PASSWORD_SET_NOTICE } from "@/lib/admin/messages"
import { ADMIN_FORGOT_PASSWORD_PATH, ADMIN_HOME } from "@/lib/admin/paths"

export const metadata: Metadata = { title: "Đăng nhập" }

type SearchParams = Promise<{ next?: string | string[]; "da-dat-mat-khau"?: string }>

export default async function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const target = safeNextPath(params.next, ADMIN_HOME)
  if (await getAdminUser()) redirect(target)

  return (
    <AuthCard title="Đăng nhập Trang quản trị" description="Dành cho nhân viên Việt Tinh Nguyên.">
      {params["da-dat-mat-khau"] ? <AuthNotice>{PASSWORD_SET_NOTICE}</AuthNotice> : null}
      <SignInForm next={target === ADMIN_HOME ? undefined : target} />
      <p className="-mt-3 text-center">
        <Link href={ADMIN_FORGOT_PASSWORD_PATH} className="inline-flex min-h-11 items-center font-medium text-ad-a underline-offset-4 hover:underline">
          Quên mật khẩu?
        </Link>
      </p>
    </AuthCard>
  )
}
