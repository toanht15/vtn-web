"use server"

import { draftMode, headers } from "next/headers"
import { redirect } from "next/navigation"

import { safeNextPath } from "@/lib/admin-kit/auth/redirect"
import { signInWithPassword } from "@/lib/admin-kit/auth/sign-in"
import { headersRateLimit } from "@/lib/rate-limit-server"

import { getAuth } from "./auth"
import { SIGN_IN_ERRORS } from "./messages"
import { ADMIN_HOME, ADMIN_SIGN_IN_PATH } from "./paths"

// Server Action đăng nhập / đăng xuất Trang quản trị (#155).

export type SignInState = { error?: string; email?: string }

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const requestHeaders = await headers()
  const email = formData.get("email")
  const result = await signInWithPassword(
    getAuth(),
    { email, password: formData.get("password"), headers: requestHeaders },
    { rateLimit: headersRateLimit("sign-in", requestHeaders) },
  )
  if (!result.ok) return { error: SIGN_IN_ERRORS[result.reason], email: typeof email === "string" ? email : "" }
  redirect(safeNextPath(formData.get("next"), ADMIN_HOME))
}

export async function signOut(): Promise<void> {
  await getAuth().api.signOut({ headers: await headers() })
  // Đăng xuất thì tắt luôn Xem trước (#163): máy dùng chung không còn thấy nháp trên site.
  ;(await draftMode()).disable()
  redirect(ADMIN_SIGN_IN_PATH)
}
