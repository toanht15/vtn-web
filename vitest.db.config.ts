import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig } from "vitest/config"

// Test DB (`pnpm test:db`, issue #127): chạy trên Postgres THẬT, tách khỏi `pnpm test` (hàm thuần, không
// cần gì). Mỗi lượt tự tạo một database tạm trên server của TEST_DATABASE_URL (không có thì DATABASE_URL /
// POSTGRES_* trong .env) rồi xoá khi xong — không đụng dữ liệu dev. CI chạy với service postgres:17.
if (existsSync(".env")) process.loadEnvFile(".env")

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
    },
  },
  test: {
    environment: "node",
    include: ["lib/**/*.db.test.ts"],
    // Một database tạm cho cả file; các file DB chạy lần lượt.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
})
