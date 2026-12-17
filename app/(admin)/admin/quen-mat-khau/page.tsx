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
      <p className="text-center text-sm">
        <Link href={ADMIN_SIGN_IN_PATH} className="font-medium text-vtn-primary underline-offset-4 hover:underline">
          Quay lại đăng nhập
        </Link>
      </p>
    </AuthCard>
  )
}
