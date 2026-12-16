import { createDb, type Db } from "./client"

// Kết nối Postgres dùng chung cho Route Handler (#130). Chỉ import từ code chạy ở server (runtime nodejs).

const cache = globalThis as typeof globalThis & { __vtnServerDb?: Db | null }

/**
 * Một pool cho cả tiến trình, tạo lần đầu cần tới; giữ trên `globalThis` để HMR của `next dev` không mở
 * pool mới mỗi lần sửa file. Không có `DATABASE_URL` (dev không chạy Postgres, E2E) → `null`.
 */
export function getServerDb(): Db | null {
  if (cache.__vtnServerDb === undefined) {
    const url = process.env.DATABASE_URL
    cache.__vtnServerDb = url ? createDb(url).db : null
  }
  return cache.__vtnServerDb
}
