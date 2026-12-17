import { draftMode } from "next/headers"
import { redirect } from "next/navigation"
import type { NextRequest } from "next/server"

import { PREVIEW_PATH_PARAM, safeSitePath } from "@/lib/preview"

// "Thoát" của thanh Xem trước (#163): tắt draftMode, quay về trang đang xem — giờ là bản khách thấy. Không
// cần đăng nhập (tắt xem trước lúc nào cũng an toàn), nên nằm ngoài /admin.
export async function GET(request: NextRequest) {
  ;(await draftMode()).disable()
  redirect(safeSitePath(request.nextUrl.searchParams.get(PREVIEW_PATH_PARAM)))
}
