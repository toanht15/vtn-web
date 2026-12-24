import { peekAdminUser } from "@/lib/admin/auth"
import { leadPulse } from "@/lib/admin/leads"
import { can } from "@/lib/admin/permissions"
import { getContentDb } from "@/lib/db/server"

// Trang quản trị đang mở hỏi mỗi phút: bao nhiêu Lead cần gọi, có gì đổi chưa (components/admin/lead-pulse.tsx). Đọc phiên
// mà không gia hạn, để một tab bỏ quên không giữ phiên sống mãi. Hết phiên hoặc thiếu quyền → 401 / 403, trang giữ nguyên.

export const runtime = "nodejs"

export async function GET(): Promise<Response> {
  const user = await peekAdminUser()
  const headers = { "Cache-Control": "private, no-store" }
  if (!user) return new Response(null, { status: 401, headers })
  if (!can(user.role, "leads.manage")) return new Response(null, { status: 403, headers })
  return Response.json(await leadPulse(getContentDb()), { headers })
}
