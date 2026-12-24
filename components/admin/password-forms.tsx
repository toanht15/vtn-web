"use client"

import Link from "next/link"
import { useActionState } from "react"

import { Button } from "@/lib/admin-kit/ui/button"
import { Input } from "@/lib/admin-kit/ui/input"
import { Label } from "@/lib/admin-kit/ui/label"
import { FORGOT_PASSWORD_SENT } from "@/lib/admin/messages"
import { ADMIN_FORGOT_PASSWORD_PATH } from "@/lib/admin/paths"
import {
  forgotPasswordAction,
  type ForgotPasswordState,
  setPasswordAction,
  type SetPasswordState,
} from "@/lib/admin/password-actions"
import { MIN_PASSWORD_LENGTH } from "@/lib/admin/password-policy"

import { AuthNotice } from "./auth-card"

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<ForgotPasswordState, FormData>(forgotPasswordAction, { status: "idle" })
  if (state.status === "sent") return <AuthNotice>{FORGOT_PASSWORD_SENT}</AuthNotice>
  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email" className="block">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      {state.status === "rate-limited" ? (
        <p role="alert" className="text-sm font-medium text-ad-red">
          Bạn đã xin link quá nhiều lần. Vui lòng đợi một lúc rồi thử lại.
        </p>
      ) : null}
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Đang gửi…" : "Gửi link đặt lại"}
      </Button>
    </form>
  )
}

export function SetPasswordForm({ token, submitLabel }: { token: string; submitLabel: string }) {
  const [state, action, pending] = useActionState<SetPasswordState, FormData>(setPasswordAction, {})
  const describedBy = state.error ? "set-password-error" : undefined
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />
      <div className="space-y-2">
        <Label htmlFor="password" className="block">Mật khẩu mới</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={describedBy}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm" className="block">Nhập lại mật khẩu</Label>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={describedBy}
        />
      </div>
      {state.error ? (
        <p id="set-password-error" role="alert" className="text-sm font-medium text-ad-red">
          {state.error}
          {state.expired ? (
            <>
              {" "}
              Xin link mới ở trang{" "}
              <Link href={ADMIN_FORGOT_PASSWORD_PATH} className="underline underline-offset-4">
                Quên mật khẩu
              </Link>
              .
            </>
          ) : null}
        </p>
      ) : null}
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Đang lưu…" : submitLabel}
      </Button>
    </form>
  )
}
