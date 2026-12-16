// `pnpm db:migrate` — chạy migration chưa chạy lên DATABASE_URL.
import { createDb, databaseUrlFromEnv } from "../client"
import { runMigrations } from "../migrate"

async function main() {
  const { db, close } = createDb(databaseUrlFromEnv())
  try {
    await runMigrations(db)
    console.log("✓ Migration xong")
  } finally {
    await close()
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
