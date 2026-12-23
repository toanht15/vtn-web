import type { Metadata } from "next"

import { JournalSectionNav } from "@/components/admin/journal-section-nav"
import { LastEditCell, ListHeader, ListTable, RowThumb, StatusTabs, TwoLines } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { listRows } from "@/lib/admin/edit-state"
import { coverUrls } from "@/lib/admin/entities/cover"
import { courseCohortLabel, courseCohortOptions, listPublishedJournal } from "@/lib/admin/entities/journal"
import { type JournalData, JOURNAL_TYPE } from "@/lib/admin/entities/journal-schema"
import { formatAdminDate } from "@/lib/admin/format"
import { ADMIN_SECTIONS, editPath, newPath } from "@/lib/admin/paths"
import { type AdminStatus, filterList, JOURNAL_STATUS_FILTERS, statusFilter } from "@/lib/admin/status"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Nhật ký lớp học" }

type SearchParams = Promise<{ "trang-thai"?: string; q?: string }>

export default async function JournalListPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("content.edit")
  const params = await searchParams
  const filter = statusFilter(params["trang-thai"], JOURNAL_STATUS_FILTERS)
  const query = typeof params.q === "string" ? params.q : ""
  const db = getContentDb()
  const [published, options] = await Promise.all([listPublishedJournal(db), courseCohortOptions(db)])
  const all = (
    await listRows<JournalData, { removed: boolean }>(
      db,
      JOURNAL_TYPE,
      published.map(({ id, data }) => ({ id, data, extra: { removed: data.status === "go_xuong" } })),
    )
  ).map((row) => ({ ...row, status: (row.extra?.removed && row.status === "published" ? "unpublished" : row.status) as AdminStatus }))
  const courseLabel = courseCohortLabel(options)
  const name = (row: (typeof all)[number]) => row.data.title || "Nhật ký chưa đặt tên"
  const { rows, counts } = filterList(all, { filter, query, name, filters: JOURNAL_STATUS_FILTERS })
  // Ảnh bìa = ảnh đầu của bộ ảnh, như trên site.
  const coverUrl = await coverUrls(db, rows.map((row) => row.data.photos?.[0]))

  return (
    <div className="mx-auto max-w-310">
      <JournalSectionNav active="journal" />
      <ListHeader
        title="Nhật ký lớp học"
        hint="Khai giảng, bế giảng, trao chứng chỉ, buổi học — kèm bộ ảnh. Sửa xong bấm Xuất bản thì khách mới thấy."
        addHref={newPath(ADMIN_SECTIONS.journal)}
        addLabel="Thêm nhật ký"
      />
      <StatusTabs basePath={ADMIN_SECTIONS.journal} active={filter} counts={counts} query={query} filters={JOURNAL_STATUS_FILTERS} />
      <ListTable
        rows={rows}
        href={(row) => editPath(ADMIN_SECTIONS.journal, row.id)}
        empty={
          query ? `Không có nhật ký nào khớp “${query}”.` : filter.status ? `Chưa có nhật ký nào ở trạng thái ${filter.label}.` : "Chưa có nhật ký nào."
        }
        columns={[
          {
            header: "Tiêu đề",
            media: (row) => <RowThumb src={coverUrl(row.data.photos?.[0])} />,
            cell: name,
            sub: (row) => courseLabel(row.data),
          },
          {
            header: "Ngày",
            wideOnly: true,
            cell: (row) => (
              <TwoLines main={row.data.date ? formatAdminDate(row.data.date) : <span className="text-ad-m">—</span>} sub={row.data.type || "Chưa chọn loại"} />
            ),
          },
          { header: "Ảnh", wideOnly: true, className: "tabular-nums", cell: (row) => row.data.photos?.length ?? 0 },
          { header: "Trạng thái", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Sửa lần cuối", wideOnly: true, cell: (row) => <LastEditCell edit={row.lastEdit} /> },
        ]}
      />
    </div>
  )
}
