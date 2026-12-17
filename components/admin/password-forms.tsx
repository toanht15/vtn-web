"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FORGOT_PASSWORD_SENT } from "@/lib/admin/messages"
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
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      {state.status === "rate-limited" ? (
        <p role="alert" className="text-sm font-medium text-vtn-accent-ink">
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
        <Label htmlFor="password">Mật khẩu mới</Label>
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
        <Label htmlFor="confirm">Nhập lại mật khẩu</Label>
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
        <p id="set-password-error" role="alert" className="text-sm font-medium text-vtn-accent-ink">
          {state.error}
          {state.expired ? " Xin link mới ở trang Quên mật khẩu." : null}
        </p>
      ) : null}
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Đang lưu…" : submitLabel}
      </Button>
    </form>
  )
}
