// `pnpm db:seed` — ghi nội dung lib/data vào DATABASE_URL (chạy `pnpm db:migrate` trước). Chạy lại được.
import { createDb, databaseUrlFromEnv } from "../client"
import { contentFromFiles } from "../content"
import { seedContent } from "../seed"

async function main() {
  // Seed ghi đè nội dung bằng dữ liệu file: không bao giờ chạy lên production đã có nội dung thật (D6).
  if (process.env.APP_ENV === "production") {
    throw new Error("Không seed khi APP_ENV=production — seed ghi đè nội dung Biên tập viên đã xuất bản.")
  }
  const { db, close } = createDb(databaseUrlFromEnv())
  try {
    const summary = await seedContent(db, contentFromFiles())
    console.log("✓ Seed xong:", summary)
  } finally {
    await close()
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
