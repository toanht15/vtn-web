import { NextResponse } from "next/server"

import { NOINDEX_HEADER, isNoIndexEnv } from "@/lib/site-env"

// Staging (APP_ENV=staging) gắn X-Robots-Tag: noindex vào mọi response (#134). Header thay cho thẻ meta
// robots: các trang được render sẵn lúc build, còn APP_ENV chỉ biết lúc chạy (một image cho mọi môi trường).
// Production: không làm gì.
export function proxy() {
  const response = NextResponse.next()
  if (isNoIndexEnv()) response.headers.set(NOINDEX_HEADER.name, NOINDEX_HEADER.value)
  return response
}

export const config = {
  // File build có hash (/_next/static) không cần header; mọi thứ khác (trang, ảnh, API) đều gắn.
  matcher: "/((?!_next/static).*)",
}
