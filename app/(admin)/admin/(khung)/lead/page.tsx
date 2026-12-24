import { Download } from "lucide-react"
import type { Metadata } from "next"

import { LeadFilterForm, LeadPagination, LeadPhoneList, LeadStatusTabs, LeadTable } from "@/components/admin/lead-list"
import { EmptyState } from "@/components/admin/list-page"
import { PageHeader } from "@/components/admin/page-header"
import { Button } from "@/lib/admin-kit/ui/button"
import { requirePermission } from "@/lib/admin/auth"
import { hasExtraFilters, leadListHref, parseLeadFilters, parseLeadPage } from "@/lib/admin/lead-filters"
import { leadFilterOptions, listLeads } from "@/lib/admin/leads"
import { ADMIN_SECTIONS, LEAD_EXPORT_PATH } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"
import { leadSheetConfigFromEnv } from "@/lib/lead-sheet"
import { leadStatusLabel } from "@/lib/lead-status"

export const metadata: Metadata = { title: "Lead" }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function LeadsPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("leads.manage")
  const params = await searchParams
  const filters = parseLeadFilters(params)
  const db = getContentDb()
  const [result, options] = await Promise.all([listLeads(db, filters, parseLeadPage(params)), leadFilterOptions(db)])
  const basePath = ADMIN_SECTIONS.leads

  const empty = hasExtraFilters(filters)
    ? "Không có Lead nào khớp bộ lọc. Thử bỏ bớt điều kiện."
    : filters.callback
      ? "Chưa hẹn gọi lại Lead nào. Gọi xong, chọn Hẹn gọi lại thì Lead hiện ở đây."
      : filters.status
        ? `Chưa có Lead nào ở trạng thái ${leadStatusLabel(filters.status)}.`
        : "Chưa có Lead nào. Lead hiện ở đây ngay khi khách gửi một form tư vấn trên site."

  return (
    <div className="mx-auto max-w-310">
      <PageHeader title="Lead" hint={filters.callback ? "Hẹn sớm nhất ở trên." : "Mới nhất ở trên."}>
        <Button asChild variant="outline">
          <a href={leadListHref(LEAD_EXPORT_PATH, filters)} download>
            <Download aria-hidden />
            Xuất CSV
          </a>
        </Button>
      </PageHeader>
      {/* Chỉ bảng mới có cột Sheet. */}
      {leadSheetConfigFromEnv() ? null : (
        <p className="mt-1.5 px-1.5 text-sm text-ad-m max-lg:hidden">
          Chưa bật chép sang Google Sheet trên máy chủ này: Lead vẫn được lưu đầy đủ ở đây, cột Sheet sẽ ở “Đang chờ”.
        </p>
      )}

      <LeadStatusTabs basePath={basePath} filters={filters} counts={result.counts} />
      <LeadFilterForm basePath={basePath} filters={filters} options={options} />

      {result.rows.length ? (
        <>
          <LeadTable rows={result.rows} basePath={basePath} />
          <LeadPhoneList rows={result.rows} basePath={basePath} />
        </>
      ) : (
        <EmptyState>{empty}</EmptyState>
      )}
      <LeadPagination basePath={basePath} filters={filters} result={result} />
    </div>
  )
}
