import { execFileSync } from "node:child_process"

import { E2E_ADMIN } from "./helpers"

// Chạy một lần trước mọi test: tạo Quản trị viên E2E bằng chính lệnh CLI của dự án (chạy lại không sao —
// email đã có thì lệnh không làm gì). DB lấy như server test: DATABASE_URL hoặc POSTGRES_* trong .env.
export default function globalSetup() {
  execFileSync("pnpm", ["-s", "admin:create", "--email", E2E_ADMIN.email, "--name", E2E_ADMIN.name], {
    env: { ...process.env, ADMIN_PASSWORD: E2E_ADMIN.password, APP_ENV: "development" },
    stdio: "inherit",
  })
}
