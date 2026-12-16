import type { MetadataRoute } from "next"

import { siteUrl } from "@/lib/site-config"
import { isNoIndexEnv, robotsFor } from "@/lib/site-env"

// Đọc APP_ENV lúc chạy, không lúc build: cùng một image chạy cả staging (chặn toàn bộ) lẫn production (#134).
export const dynamic = "force-dynamic"

export default function robots(): MetadataRoute.Robots {
  return robotsFor(isNoIndexEnv(), siteUrl)
}
