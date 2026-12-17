import { APIError } from "better-auth/api"
import { generateRandomString } from "better-auth/crypto"

import type { AdminAuth } from "./create-auth"

// Link đặt mật khẩu dùng một lần, chung cho hai việc (#160):
// - **Lời mời**: Quản trị viên tạo người dùng chưa có mật khẩu, app phát mã (`issuePasswordToken`, hạn dài).
// - **Quên mật khẩu**: Better Auth tự phát mã (`requestPasswordReset`, hạn ngắn) rồi gọi `sendResetPassword`.
// Cả hai là dòng `reset-password:<mã>` trong bảng verifications (lưu băm), nên đi qua cùng một endpoint của
// Better Auth: `setPasswordWithToken` kiểm hạn, tiêu mã trong cùng transaction với việc ghi mật khẩu (dùng một
// lần), rồi huỷ mọi phiên đang mở.

/** Tiền tố Better Auth dùng cho mã đặt lại mật khẩu. */
export const PASSWORD_TOKEN_PREFIX = "reset-password:"

type Auth = Pick<AdminAuth, "$context" | "api">

/** Phát một mã mới cho người dùng (lời mời). Trả về mã gốc để ghép link — DB chỉ giữ bản băm. */
export async function issuePasswordToken(auth: Auth, userId: string, expiresInSeconds: number): Promise<string> {
  const ctx = await auth.$context
  const token = generateRandomString(32, "a-z", "A-Z", "0-9")
  await ctx.internalAdapter.createVerificationValue({
    identifier: `${PASSWORD_TOKEN_PREFIX}${token}`,
    value: userId,
    expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
  })
  return token
}

/** Mã còn dùng được không (trang đặt mật khẩu báo "link hết hạn" ngay khi mở, trước khi người dùng gõ). */
export async function isPasswordTokenValid(auth: Auth, token: unknown): Promise<boolean> {
  if (typeof token !== "string" || !token || token.length > 200) return false
  const ctx = await auth.$context
  const row = await ctx.internalAdapter.findVerificationValue(`${PASSWORD_TOKEN_PREFIX}${token}`)
  return Boolean(row && row.expiresAt > new Date())
}

export type SetPasswordResult =
  | { ok: true }
  | { ok: false; reason: "mismatch" | "too-short" | "too-long" | "invalid-token" }

/** Đặt mật khẩu bằng mã trong link. Thành công → mã hết dùng được, các phiên cũ của người đó bị huỷ. */
export async function setPasswordWithToken(
  auth: Auth,
  { token, password, confirm }: { token: unknown; password: unknown; confirm: unknown },
): Promise<SetPasswordResult> {
  if (typeof token !== "string" || !token) return { ok: false, reason: "invalid-token" }
  if (typeof password !== "string" || password !== confirm) return { ok: false, reason: "mismatch" }
  const { minPasswordLength, maxPasswordLength } = (await auth.$context).password.config
  if (password.length < minPasswordLength) return { ok: false, reason: "too-short" }
  if (password.length > maxPasswordLength) return { ok: false, reason: "too-long" }
  try {
    await auth.api.resetPassword({ body: { token, newPassword: password } })
    return { ok: true }
  } catch (error) {
    if (error instanceof APIError && error.statusCode >= 400 && error.statusCode < 500) {
      return { ok: false, reason: "invalid-token" }
    }
    throw error
  }
}

/**
 * Xin link đặt lại mật khẩu. Luôn "thành công" với người gọi, dù email có tài khoản hay không (không để lộ
 * email nào có tài khoản); Better Auth chỉ gọi `sendResetPassword` khi email có thật.
 */
export async function requestPasswordReset(auth: Auth, email: string): Promise<void> {
  // Email sai dạng → coi như email lạ (không gọi Better Auth, vốn ném lỗi validate).
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return
  try {
    await auth.api.requestPasswordReset({ body: { email } })
  } catch (error) {
    if (error instanceof APIError && error.statusCode >= 400 && error.statusCode < 500) return
    throw error
  }
}

/** Huỷ mọi mã đang chờ của một người dùng (gửi lại lời mời, khoá tài khoản). */
export async function revokePasswordTokens(auth: Auth, userId: string): Promise<void> {
  const ctx = await auth.$context
  await ctx.adapter.deleteMany({ model: "verification", where: [{ field: "value", value: userId }] })
}
