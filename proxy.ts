import { NextResponse, type NextRequest } from "next/server"

import { hasSessionCookie } from "@/lib/admin-kit/auth/cookie"
import { ADMIN_REQUEST_PATH_HEADER, isAdminPath, isAdminPublicPath, signInUrl } from "@/lib/admin/paths"
import { NOINDEX_HEADER, isNoIndexEnv } from "@/lib/site-env"

// Cửa vào chung của app (chạy trước mọi request, trừ file build có hash).
// 1. Staging (APP_ENV=staging) gắn X-Robots-Tag: noindex vào mọi response (#134). Header thay cho thẻ meta
//    robots vì APP_ENV chỉ biết lúc chạy (một image cho mọi môi trường). Production: không làm gì.
// 2. Trang quản trị (#155) luôn noindex, ở mọi môi trường. Request vào /admin* (trừ đăng nhập, quên mật
//    khẩu, đặt mật khẩu — #160) mà không có cookie phiên → về trang đăng nhập kèm ?next=. Đây chỉ là lọc
//    sớm: cookie có thể hết hạn hay giả, nên layout app/(admin)/admin/(khung) vẫn kiểm tra phiên thật trong DB.
//    Request được đi tiếp mang theo đường dẫn đang mở (ADMIN_REQUEST_PATH_HEADER) để lớp kiểm tra đó cũng
//    giữ được ?next= khi phiên đã hết hạn (#231).
// 3. Đường dẫn có mã % hỏng (vd /khoa-hoc/%E0%A4%A) → trang 404 của site. Để đi tiếp thì Next ném DecodeError lúc
//    khớp route [slug], và response thành 500 thiếu cả header bảo mật.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const admin = isAdminPath(pathname)

  let response: NextResponse
  if (admin && !isAdminPublicPath(pathname) && !hasSessionCookie(request)) {
    response = NextResponse.redirect(new URL(signInUrl(`${pathname}${search}`), request.url))
  } else if (!isDecodable(pathname)) {
    response = NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url))
  } else if (admin) {
    const headers = new Headers(request.headers)
    headers.set(ADMIN_REQUEST_PATH_HEADER, `${pathname}${search}`)
    response = NextResponse.next({ request: { headers } })
  } else {
    response = NextResponse.next()
  }

  if (admin || isNoIndexEnv()) response.headers.set(NOINDEX_HEADER.name, NOINDEX_HEADER.value)
  return response
}

/** Không có route nào ở đây, nên Next vẽ trang 404 như mọi đường dẫn lạ. */
const NOT_FOUND_PATH = "/khong-tim-thay"

function isDecodable(pathname: string): boolean {
  try {
    decodeURIComponent(pathname)
    return true
  } catch {
    return false
  }
}

export const config = {
  // File build có hash (/_next/static) không cần header; mọi thứ khác (trang, ảnh, API) đều gắn.
  matcher: "/((?!_next/static).*)",
}
