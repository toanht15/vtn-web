import { requirePermission } from "@/lib/admin/auth"
import { leadCsvFilename, leadsToCsv } from "@/lib/admin/lead-csv"
import { parseLeadFilters } from "@/lib/admin/lead-filters"
import { exportLeads } from "@/lib/admin/leads"
import { LEAD_EXPORT_PATH } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"

// Xuất CSV Lead theo bộ lọc đang chọn trên màn Lead (#171) — cùng query string với danh sách
// (lib/admin/lead-filters.ts). Kiểm phiên thật + quyền `leads.manage` (proxy.ts chỉ lọc khi không có cookie).
// File chứa dữ liệu cá nhân: không cache ở trình duyệt hay proxy, không index.

export const runtime = "nodejs"

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)
  await requirePermission("leads.manage", `${LEAD_EXPORT_PATH}${url.search}`)
  const rows = await exportLeads(getContentDb(), parseLeadFilters(url.searchParams))
  return new Response(leadsToCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${leadCsvFilename()}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  })
}
