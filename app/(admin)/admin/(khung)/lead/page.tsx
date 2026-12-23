import type { Metadata } from "next"
import Link from "next/link"

import { DuplicateBadge, LeadStatusBadge, SheetSyncBadge } from "@/components/admin/lead-badges"
import { LeadFilterForm, LeadPagination, LeadStatusTabs } from "@/components/admin/lead-list"
import { ListTable } from "@/components/admin/list-page"
import { PageTitle } from "@/components/admin/page-header"
import { requirePermission } from "@/lib/admin/auth"
import { formatAdminDateTime } from "@/lib/admin/format"
import { EMPTY_LEAD_FILTERS, hasExtraFilters, leadListHref, parseLeadFilters, parseLeadPage } from "@/lib/admin/lead-filters"
import { leadFilterOptions, listLeads } from "@/lib/admin/leads"
import { ADMIN_SECTIONS, editPath, LEAD_EXPORT_PATH } from "@/lib/admin/paths"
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
    : filters.status
      ? `Chưa có Lead nào ở trạng thái ${leadStatusLabel(filters.status)}.`
      : "Chưa có Lead nào. Lead hiện ở đây ngay khi khách gửi một form tư vấn trên site."

  return (
    <div className="mx-auto max-w-310">
      <header className="space-y-1">
        <PageTitle>Lead</PageTitle>
        <p className="text-sm text-ad-m">
          Mỗi lần khách gửi form là một Lead, mới nhất ở trên. Mở một Lead để đổi trạng thái và ghi chú sau khi gọi.
        </p>
        {leadSheetConfigFromEnv() ? null : (
          <p className="text-xs text-ad-m">
            Chưa bật chép sang Google Sheet trên máy chủ này: Lead vẫn được lưu đầy đủ ở đây, cột Sheet sẽ ở “Đang chờ”.
          </p>
        )}
      </header>

      <LeadStatusTabs basePath={basePath} filters={filters} counts={result.counts} />
      <LeadFilterForm basePath={basePath} exportPath={LEAD_EXPORT_PATH} filters={filters} options={options} />

      <ListTable
        rows={result.rows}
        href={(row) => editPath(basePath, row.id)}
        empty={empty}
        columns={[
          {
            header: "Họ tên",
            cell: (row) => (
              <span className="flex flex-col items-start gap-1">
                {row.name}
                {row.recentDuplicate ? <DuplicateBadge /> : null}
              </span>
            ),
          },
          {
            header: "Số điện thoại",
            cell: (row) => (
              <span className="flex flex-col items-start gap-0.5 whitespace-nowrap">
                {row.phone}
                {row.phoneCount > 1 ? (
                  // Nhóm theo SĐT (D19): bấm để lọc mọi Lead của số này. Nằm trên lớp link phủ cả dòng.
                  <Link
                    href={leadListHref(basePath, { ...EMPTY_LEAD_FILTERS, q: row.phone })}
                    className="relative z-10 text-xs font-medium text-ad-a hover:underline"
                  >
                    {row.phoneCount} lần gửi
                  </Link>
                ) : null}
              </span>
            ),
          },
          { header: "Khoá quan tâm", cell: (row) => row.course ?? <span className="text-ad-m">—</span> },
          { header: "Nguồn", cell: (row) => row.source },
          { header: "Nhận lúc", cell: (row) => <span className="whitespace-nowrap">{formatAdminDateTime(row.receivedAt)}</span> },
          { header: "Trạng thái", cell: (row) => <LeadStatusBadge status={row.status} /> },
          { header: "Sheet", cell: (row) => <SheetSyncBadge sync={row.sync} /> },
        ]}
      />
      <LeadPagination basePath={basePath} filters={filters} result={result} />
    </div>
  )
}
