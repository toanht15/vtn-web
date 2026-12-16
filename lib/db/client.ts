import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import * as schema from "./schema"

export type Db = PostgresJsDatabase<typeof schema>

/** Kết nối Postgres + Drizzle. Script và test tự gọi `close()` khi xong. Chỉ dùng ở server. */
export function createDb(url: string): { db: Db; close: () => Promise<void> } {
  // onnotice: tắt các NOTICE của Postgres (vd "schema already exists") cho log gọn.
  const client = postgres(url, { onnotice: () => {} })
  return { db: drizzle(client, { schema }), close: () => client.end() }
}

/**
 * URL Postgres cho script chạy từ máy dev (`pnpm db:*`). Ưu tiên `DATABASE_URL`; không có thì ghép từ
 * `POSTGRES_*` trong .env, trỏ vào Postgres của compose mở ở `localhost:${POSTGRES_HOST_PORT:-5432}`
 * (compose.dev.yaml). Container app luôn nhận DATABASE_URL do compose.yaml ghép sẵn.
 */
export function databaseUrlFromEnv(env: NodeJS.ProcessEnv = process.env): string {
  if (env.DATABASE_URL) return env.DATABASE_URL
  const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB } = env
  if (POSTGRES_USER && POSTGRES_PASSWORD && POSTGRES_DB) {
    const port = env.POSTGRES_HOST_PORT || "5432"
    const auth = `${encodeURIComponent(POSTGRES_USER)}:${encodeURIComponent(POSTGRES_PASSWORD)}`
    return `postgres://${auth}@localhost:${port}/${encodeURIComponent(POSTGRES_DB)}`
  }
  throw new Error(
    "Thiếu DATABASE_URL (hoặc bộ POSTGRES_USER / POSTGRES_PASSWORD / POSTGRES_DB trong .env). Xem docs/db.md.",
  )
}
