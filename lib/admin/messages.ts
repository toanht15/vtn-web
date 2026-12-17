import type { SetPasswordResult } from "@/lib/admin-kit/auth/password-tokens"
import type { SignInResult } from "@/lib/admin-kit/auth/sign-in"

import { MIN_PASSWORD_LENGTH } from "./password-policy"

// Câu báo lỗi của màn Đăng nhập Trang quản trị. Tách khỏi session-actions.ts (file "use server" chỉ được
// export hàm async) để E2E dùng lại đúng câu chữ.
export const SIGN_IN_ERRORS: Record<Exclude<SignInResult, { ok: true }>["reason"], string> = {
  missing: "Nhập email và mật khẩu.",
  invalid: "Email hoặc mật khẩu không đúng.",
  locked: "Tài khoản này đã bị khoá. Liên hệ Quản trị viên nếu bạn cần dùng lại.",
  "rate-limited": "Bạn thử đăng nhập quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.",
}

/** Câu báo lỗi của màn Đặt mật khẩu (lời mời, quên mật khẩu — #160). */
export const SET_PASSWORD_ERRORS: Record<Exclude<SetPasswordResult, { ok: true }>["reason"], string> = {
  mismatch: "Hai lần nhập mật khẩu không giống nhau.",
  "too-short": `Mật khẩu phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`,
  "too-long": "Mật khẩu dài quá.",
  "invalid-token": "Link đã hết hạn hoặc đã được dùng.",
}

/** Lời báo trên trang đăng nhập sau khi đặt mật khẩu xong. */
export const PASSWORD_SET_NOTICE = "Đã đặt mật khẩu. Đăng nhập bằng email và mật khẩu mới."

/** Lời báo sau khi gửi form Quên mật khẩu — giống nhau dù email có tài khoản hay không. */
export const FORGOT_PASSWORD_SENT =
  "Nếu email này có tài khoản, chúng tôi đã gửi link đặt lại mật khẩu. Link dùng được một lần, trong 1 giờ."
