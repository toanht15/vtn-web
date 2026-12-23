import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"

import { eq } from "drizzle-orm"

import type { Role } from "@/lib/admin/roles"
import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import * as s from "@/lib/db/schema"

import { E2E_ADMIN } from "./helpers"

/**
 * Tạo một người dùng riêng cho spec cần đổi thứ thuộc về tài khoản (vai trò, màu giao diện): các spec chạy song song
 * dùng chung E2E_ADMIN. Email theo quy ước `e2e-…@vtn.test` nên e2e/reset-data.ts tự dọn ở lượt sau.
 */
export async function createE2eAccount(label: string, role: Role) {
  if (existsSync(".env")) process.loadEnvFile(".env")
  const account = { email: `e2e-${label}-${Date.now().toString(36)}@vtn.test`, name: `E2E ${label}`, password: E2E_ADMIN.password }
  execFileSync("pnpm", ["-s", "admin:create", "--email", account.email, "--name", account.name], {
    env: { ...process.env, ADMIN_PASSWORD: account.password, APP_ENV: "development" },
    stdio: ["ignore", "ignore", "inherit"],
  })
  const { db, close } = createDb(databaseUrlFromEnv())
  try {
    await db.update(s.users).set({ role }).where(eq(s.users.email, account.email))
  } finally {
    await close()
  }
  return account
}
