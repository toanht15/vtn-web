import type { Metadata } from "next"
import Link from "next/link"

import { AuthCard } from "@/components/admin/auth-card"
import { SetPasswordForm } from "@/components/admin/password-forms"
import { Button } from "@/components/ui/button"
import { isPasswordTokenValid } from "@/lib/admin-kit/auth/password-tokens"
import { getAuth } from "@/lib/admin/auth"
import { ADMIN_FORGOT_PASSWORD_PATH } from "@/lib/admin/paths"
import { MIN_PASSWORD_LENGTH } from "@/lib/admin/password-policy"

// Link trong email mời / quên mật khẩu (#160). Mã nằm trên URL: không gửi Referer đi đâu cả.
export const metadata: Metadata = { title: "Đặt mật khẩu", referrer: "no-referrer" }

type SearchParams = Promise<{ token?: string | string[]; loai?: string }>

export default async function SetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const token = typeof params.token === "string" ? params.token : ""
  const invite = params.loai === "moi"
  const title = invite ? "Đặt mật khẩu" : "Đặt mật khẩu mới"

  if (!(await isPasswordTokenValid(getAuth(), token))) {
    return (
      <AuthCard title="Link đã hết hạn">
        <p className="text-sm text-neutral-700">
          Link này đã hết hạn hoặc đã được dùng.{" "}
          {invite
            ? "Nhờ Quản trị viên gửi lại lời mời, hoặc xin link mới ở trang Quên mật khẩu."
            : "Xin link mới ở trang Quên mật khẩu."}
        </p>
        <Button asChild className="w-full" size="lg">
          <Link href={ADMIN_FORGOT_PASSWORD_PATH}>Xin link mới</Link>
        </Button>
      </AuthCard>
    )
  }

  return (
    <AuthCard title={title} description={`Mật khẩu dài ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`}>
      <SetPasswordForm token={token} submitLabel={title} />
    </AuthCard>
  )
}
