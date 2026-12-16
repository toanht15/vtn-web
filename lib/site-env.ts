import type { MetadataRoute } from "next"

// Môi trường chạy của site (plan §9): biến APP_ENV trong .env trên máy, đọc lúc CHẠY (cùng một image
// cho staging lẫn production, ADR-0008). Chỉ `staging` đổi hành vi ở đây: chặn máy tìm kiếm (#134).
// Cố ý không chặn theo kiểu "khác production": quên đặt APP_ENV trên production thì site vẫn được index.

/** Header gắn vào mọi response khi chặn index. Google coi X-Robots-Tag tương đương thẻ meta robots. */
export const NOINDEX_HEADER = { name: "X-Robots-Tag", value: "noindex, nofollow" } as const

/** Có chặn máy tìm kiếm không: chỉ khi APP_ENV=staging. */
export function isNoIndexEnv(env: Record<string, string | undefined> = process.env): boolean {
  return env.APP_ENV?.trim().toLowerCase() === "staging"
}

/** Nội dung robots.txt: staging chặn toàn bộ, môi trường khác chỉ chặn /api/ và khai báo sitemap. */
export function robotsFor(noIndex: boolean, siteUrl: string): MetadataRoute.Robots {
  if (noIndex) return { rules: { userAgent: "*", disallow: "/" } }
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
