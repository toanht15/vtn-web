import type { Metadata } from "next"

import { JournalSectionNav } from "@/components/admin/journal-section-nav"
import { LastEditCell, ListHeader, ListTable, StatusTabs } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { listRows } from "@/lib/admin/edit-state"
import { courseCohortOptions } from "@/lib/admin/entities/journal"
import { listPublishedReviews } from "@/lib/admin/entities/review"
import { type ReviewData, reviewLabel, REVIEW_TYPE } from "@/lib/admin/entities/review-schema"
import { formatAdminDate } from "@/lib/admin/format"
import { ADMIN_SECTIONS, editPath, newPath } from "@/lib/admin/paths"
import { filterList, statusFilter } from "@/lib/admin/status"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Cảm nhận học viên" }

type SearchParams = Promise<{ "trang-thai"?: string; q?: string }>

export default async function ReviewListPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("content.edit")
  const params = await searchParams
  const filter = statusFilter(params["trang-thai"])
  const query = typeof params.q === "string" ? params.q : ""
  const db = getContentDb()
  const [published, options] = await Promise.all([listPublishedReviews(db), courseCohortOptions(db)])
  const all = await listRows<ReviewData, null>(
    db,
    REVIEW_TYPE,
    published.map(({ id, data }) => ({ id, data, extra: null })),
  )
  const courseTitle = new Map(options.map((c) => [c.id, c.title]))
  const name = (row: (typeof all)[number]) => reviewLabel({ name: row.data.name ?? "", job: row.data.job ?? "" })
  const { rows, counts } = filterList(all, { filter, query, name })

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <JournalSectionNav active="reviews" />
      <ListHeader
        title="Cảm nhận học viên"
        hint="Chỉ đăng khi học viên đã đồng ý. Sửa xong bấm Xuất bản thì khách mới thấy."
        addHref={newPath(ADMIN_SECTIONS.reviews)}
        addLabel="Thêm cảm nhận"
      />
      <StatusTabs basePath={ADMIN_SECTIONS.reviews} active={filter} counts={counts} query={query} />
      <ListTable
        rows={rows}
        href={(row) => editPath(ADMIN_SECTIONS.reviews, row.id)}
        empty={
          query ? `Không có cảm nhận nào khớp “${query}”.` : filter.status ? `Chưa có cảm nhận nào ở trạng thái ${filter.label}.` : "Chưa có cảm nhận nào."
        }
        columns={[
          { header: "Học viên", cell: name },
          { header: "Khoá học", cell: (row) => (row.data.courseId ? (courseTitle.get(row.data.courseId) ?? "—") : <span className="text-neutral-500">—</span>) },
          {
            header: "Đồng ý",
            cell: (row) => (row.data.consent ? "Đã đồng ý" : <span className="font-medium text-vtn-accent-ink">Chưa đồng ý</span>),
          },
          {
            header: "Ngày",
            cell: (row) => (row.data.date ? <span className="whitespace-nowrap">{formatAdminDate(row.data.date)}</span> : <span className="text-neutral-500">—</span>),
          },
          { header: "Trạng thái", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Sửa lần cuối", cell: (row) => <LastEditCell edit={row.lastEdit} /> },
        ]}
      />
    </div>
  )
}
