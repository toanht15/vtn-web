import { fileURLToPath } from "node:url"

import { migrate } from "drizzle-orm/postgres-js/migrator"

import type { Db } from "./client"

/** Thư mục migration SQL do `pnpm db:generate` sinh (và migration viết tay), commit trong repo. */
export const MIGRATIONS_FOLDER = fileURLToPath(new URL("./migrations", import.meta.url))

/** Chạy các migration chưa chạy, theo thứ tự trong migrations/meta/_journal.json. Chạy lại không sao. */
export async function runMigrations(db: Db): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER })
}
