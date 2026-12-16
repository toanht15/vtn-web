import { lte, sql } from "drizzle-orm"

import type { RateLimitHit } from "@/lib/rate-limit"

import type { Db } from "./client"
import { rateLimits } from "./schema"

/**
 * `RateLimitStore` trên bảng `rate_limits` (#130). Mỗi lượt: xoá MỌI dòng đã hết hạn (mọi scope — bảng chỉ
 * giữ cửa sổ còn hiệu lực), rồi upsert +1 và trả số lượt — upsert nguyên tử nên request song song không đếm sót.
 */
export async function hitRateLimit(db: Db, hit: RateLimitHit): Promise<number> {
  await db.delete(rateLimits).where(lte(rateLimits.expiresAt, hit.now))
  const [row] = await db
    .insert(rateLimits)
    .values({ scope: hit.scope, windowStart: hit.windowStart, key: hit.key, hits: 1, expiresAt: hit.expiresAt })
    .onConflictDoUpdate({
      target: [rateLimits.scope, rateLimits.windowStart, rateLimits.key],
      set: { hits: sql`${rateLimits.hits} + 1` },
    })
    .returning({ hits: rateLimits.hits })
  return row.hits
}
