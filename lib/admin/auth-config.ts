import type { BetterAuthPlugin } from "better-auth"

import { createAdminAuth } from "@/lib/admin-kit/auth/create-auth"
import type { Db } from "@/lib/db/client"
import { accounts, sessions, users, verifications } from "@/lib/db/schema"
import { CLIENT_IP_HEADER } from "@/lib/rate-limit"
import { SITE_NAME } from "@/lib/seo"

import { DEFAULT_ROLE } from "./roles"

// Cấu hình Better Auth cho VTN: bảng trong lib/db/schema.ts, vai trò mặc định, IP khách từ X-Real-IP do
// Caddy ghi đè (AGENTS.md → rate-limit). Không có "server-only" để lệnh CLI (tsx) dùng lại được —
// code của app lấy instance qua lib/admin/auth.ts.

/** Độ dài mật khẩu tối thiểu của người dùng Trang quản trị. */
export const MIN_PASSWORD_LENGTH = 10

export function createVtnAuth(db: Db, plugins: BetterAuthPlugin[] = []) {
  return createAdminAuth({
    db,
    tables: { users, sessions, accounts, verifications },
    defaultRole: DEFAULT_ROLE,
    appName: `${SITE_NAME} – Trang quản trị`,
    baseURL: process.env.BETTER_AUTH_URL || undefined,
    clientIpHeader: CLIENT_IP_HEADER,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    plugins,
  })
}
