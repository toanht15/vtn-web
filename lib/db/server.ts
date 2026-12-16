import { createDb, databaseUrlFromEnv, type Db } from "./client"

// Kết nối Postgres dùng chung cho code server (Route Handler, lib/content). Chỉ import từ code chạy ở
// server (runtime nodejs).

const cache = globalThis as typeof globalThis & { __vtnServerDb?: Db | null; __vtnContentDb?: Db }

/**
 * Một pool cho cả tiến trình, tạo lần đầu cần tới; giữ trên `globalThis` để HMR của `next dev` không mở
 * pool mới mỗi lần sửa file. Không có `DATABASE_URL` → `null`: rate-limit (#130) khi đó cho qua.
 */
export function getServerDb(): Db | null {
  if (cache.__vtnServerDb === undefined) {
    const url = process.env.DATABASE_URL
    cache.__vtnServerDb = url ? createDb(url).db : null
  }
  return cache.__vtnServerDb
}

/**
 * DB cho nội dung site (#128): site không chạy được nếu thiếu DB, nên không có `null`. Dùng chung pool
 * của `getServerDb()`; máy dev không đặt `DATABASE_URL` thì ghép từ `POSTGRES_*` trong .env (như
 * `pnpm db:*`). Thiếu cả hai → ném lỗi chỉ tới docs/db.md.
 */
export function getContentDb(): Db {
  const shared = getServerDb()
  if (shared) return shared
  cache.__vtnContentDb ??= createDb(databaseUrlFromEnv()).db
  return cache.__vtnContentDb
}
