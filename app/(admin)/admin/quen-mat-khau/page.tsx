import type { Metadata } from "next"
import Link from "next/link"

import { AuthCard } from "@/components/admin/auth-card"
import { ForgotPasswordForm } from "@/components/admin/password-forms"
import { ADMIN_SIGN_IN_PATH } from "@/lib/admin/paths"

export const metadata: Metadata = { title: "Quên mật khẩu" }

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Quên mật khẩu" description="Nhập email đăng nhập, chúng tôi gửi link để bạn đặt mật khẩu mới.">
      <ForgotPasswordForm />
      <p className="-mt-3 text-center">
        <Link href={ADMIN_SIGN_IN_PATH} className="inline-flex min-h-11 items-center font-medium text-ad-a underline-offset-4 hover:underline">
          Quay lại đăng nhập
        </Link>
      </p>
    </AuthCard>
  )
}
