import type { BetterAuthPlugin } from "better-auth"

import { type AdminAuthOptions, createAdminAuth } from "@/lib/admin-kit/auth/create-auth"
import type { Db } from "@/lib/db/client"
import { accounts, sessions, users, verifications } from "@/lib/db/schema"
import { CLIENT_IP_HEADER } from "@/lib/rate-limit"
import { SITE_NAME } from "@/lib/seo"

import { RESET_PASSWORD_EXPIRES_IN, resetPasswordEmail } from "./emails"
import { appBaseUrl, getMailer } from "./mailer"
import { MIN_PASSWORD_LENGTH } from "./password-policy"
import { setPasswordUrl } from "./paths"
import { DEFAULT_ROLE } from "./roles"

// Cấu hình Better Auth cho VTN: bảng trong lib/db/schema.ts, vai trò mặc định, IP khách từ X-Real-IP do
// Caddy ghi đè (AGENTS.md → rate-limit). Không có "server-only" để lệnh CLI (tsx) dùng lại được —
// code của app lấy instance qua lib/admin/auth.ts.

export { MIN_PASSWORD_LENGTH }

/** Gửi email đặt lại mật khẩu (Better Auth gọi khi email có tài khoản). Tài khoản bị khoá: không gửi. */
export type SendResetPassword = AdminAuthOptions["sendResetPassword"]

export const sendVtnResetPassword: SendResetPassword = async ({ user, token }) => {
  if (user.lockedAt) return
  const url = setPasswordUrl(appBaseUrl(), token, "reset")
  await getMailer().send(resetPasswordEmail({ to: user.email, name: user.name, url }))
}

export function createVtnAuth(
  db: Db,
  plugins: BetterAuthPlugin[] = [],
  sendResetPassword: SendResetPassword = sendVtnResetPassword,
) {
  return createAdminAuth({
    db,
    tables: { users, sessions, accounts, verifications },
    defaultRole: DEFAULT_ROLE,
    appName: `${SITE_NAME} – Trang quản trị`,
    baseURL: process.env.BETTER_AUTH_URL || undefined,
    clientIpHeader: CLIENT_IP_HEADER,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    resetPasswordExpiresIn: RESET_PASSWORD_EXPIRES_IN,
    sendResetPassword,
    plugins,
  })
}
