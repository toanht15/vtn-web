import { draftMode } from "next/headers"
import { redirect } from "next/navigation"
import type { NextRequest } from "next/server"

import { getAdminUser } from "@/lib/admin/auth"
import { signInUrl } from "@/lib/admin/paths"
import { PREVIEW_PATH_PARAM, safeSitePath } from "@/lib/preview"

// Xem trước (#163, plan §7.2): bật Next draftMode rồi mở trang thật của site; lib/content.ts thấy draftMode
// thì đọc nháp chồng lên bản đang chạy, bỏ qua Data Cache. Chỉ bật được khi có phiên đăng nhập hợp lệ trong
// DB — proxy.ts chỉ lọc theo cookie. Chưa đăng nhập → trang đăng nhập, xong quay lại đây.
export async function GET(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl
  const user = await getAdminUser()
  if (!user) redirect(signInUrl(`${pathname}${search}`))
  ;(await draftMode()).enable()
  redirect(safeSitePath(searchParams.get(PREVIEW_PATH_PARAM)))
}
