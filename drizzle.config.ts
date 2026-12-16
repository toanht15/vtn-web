import { defineConfig } from "drizzle-kit"

// drizzle-kit chỉ dùng để SINH migration từ lib/db/schema.ts (`pnpm db:generate`) — không cần DB.
// Chạy migration bằng `pnpm db:migrate` (lib/db/migrate.ts), không qua drizzle-kit.
export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  strict: true,
  verbose: true,
})
