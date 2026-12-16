"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { requestPasswordReset, setPasswordWithToken } from "@/lib/admin-kit/auth/password-tokens"
import { headersRateLimit } from "@/lib/rate-limit-server"

import { getAuth } from "./auth"
import { SET_PASSWORD_ERRORS } from "./messages"
import { ADMIN_SIGN_IN_PATH } from "./paths"

// Server Action không cần đăng nhập (#160): xin link quên mật khẩu, đặt mật khẩu bằng link trong email.

export type ForgotPasswordState = { status: "idle" | "sent" | "rate-limited" }

export async function forgotPasswordAction(_prev: ForgotPasswordState, formData: FormData): Promise<ForgotPasswordState> {
  const email = formData.get("email")
  const allow = headersRateLimit("password-reset", await headers())
  if (allow && !(await allow())) return { status: "rate-limited" }
  if (typeof email === "string" && email.trim()) {
    try {
      await requestPasswordReset(getAuth(), email.trim().toLowerCase())
    } catch (error) {
      // Không báo lỗi gửi thư cho người dùng: câu trả lời phải giống hệt nhau dù email có tài khoản hay không.
      console.error("[quen-mat-khau] Không gửi được email đặt lại", error instanceof Error ? error.message : error)
    }
  }
  return { status: "sent" }
}

export type SetPasswordState = { error?: string; expired?: boolean }

export async function setPasswordAction(_prev: SetPasswordState, formData: FormData): Promise<SetPasswordState> {
  const result = await setPasswordWithToken(getAuth(), {
    token: formData.get("token"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  })
  if (!result.ok) return { error: SET_PASSWORD_ERRORS[result.reason], expired: result.reason === "invalid-token" }
  redirect(`${ADMIN_SIGN_IN_PATH}?da-dat-mat-khau=1`)
}
