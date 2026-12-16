import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"

import { eq } from "drizzle-orm"

import { createDb, databaseUrlFromEnv } from "@/lib/db/client"
import * as s from "@/lib/db/schema"

import { E2E_ADMIN } from "./helpers"
import { STOPPED_COURSE_SLUG } from "./stopped-course"

// Chạy sau khi server test đã lên (Playwright bật webServer trước globalSetup), nhưng trước mọi request đọc
// nội dung: webServer chỉ chờ /api/health (không đọc nội dung), và playwright.config.ts đã xoá Data Cache.
// Nhờ vậy lần đọc danh mục đầu tiên của server đã thấy khoá Ngừng tuyển.
// Tạo Quản trị viên E2E (Trang quản trị, #155) bằng chính lệnh CLI của dự án — chạy lại không sao: email
// đã có thì lệnh không làm gì.
// Trả về hàm teardown: đặt khoá về đúng trạng thái cũ, để DB dev không bị đổi sau khi chạy E2E.
export default async function globalSetup() {
  // Cùng nguồn như `pnpm db:*`: DATABASE_URL trong môi trường (CI), hoặc .env ở máy dev. Biến có sẵn được giữ nguyên.
  if (existsSync(".env")) process.loadEnvFile(".env")
  const { db, close } = createDb(databaseUrlFromEnv())
  const where = eq(s.courses.slug, STOPPED_COURSE_SLUG)
  try {
    const [row] = await db.select({ status: s.courses.status, featured: s.courses.featured }).from(s.courses).where(where)
    if (!row) throw new Error(`E2E: DB chưa có khoá ${STOPPED_COURSE_SLUG} — chạy pnpm db:migrate && pnpm db:seed`)
    if (row.featured) throw new Error(`E2E: ${STOPPED_COURSE_SLUG} là khoá đại diện, không ngừng tuyển được`)
    await db.update(s.courses).set({ status: "ngung_tuyen" }).where(where)

    execFileSync("pnpm", ["-s", "admin:create", "--email", E2E_ADMIN.email, "--name", E2E_ADMIN.name], {
      env: { ...process.env, ADMIN_PASSWORD: E2E_ADMIN.password, APP_ENV: "development" },
      stdio: "inherit",
    })

    return async () => {
      const restore = createDb(databaseUrlFromEnv())
      try {
        await restore.db.update(s.courses).set({ status: row.status }).where(where)
      } finally {
        await restore.close()
      }
    }
  } finally {
    await close()
  }
}
