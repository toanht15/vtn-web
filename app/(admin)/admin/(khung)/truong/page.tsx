import type { Metadata } from "next"

import { LastEditCell, ListHeader, ListTable, StatusTabs } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requireAdminUser } from "@/lib/admin/auth"
import { listRows } from "@/lib/admin/edit-state"
import { listPublishedUniversities } from "@/lib/admin/entities/university"
import { UNIVERSITY_TYPE, type UniversityData } from "@/lib/admin/entities/university-schema"
import { ADMIN_SECTIONS, editPath, newPath } from "@/lib/admin/paths"
import { filterList, statusFilter } from "@/lib/admin/status"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Trường" }

type SearchParams = Promise<{ "trang-thai"?: string; q?: string }>

export default async function UniversitiesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminUser()
  const params = await searchParams
  const filter = statusFilter(params["trang-thai"])
  const query = typeof params.q === "string" ? params.q : ""
  const db = getContentDb()
  const published = await listPublishedUniversities(db)
  const all = await listRows<UniversityData, { courseCount: number }>(
    db,
    UNIVERSITY_TYPE,
    published.map(({ id, data, courseCount }) => ({ id, data, extra: { courseCount } })),
  )
  const name = (row: (typeof all)[number]) => row.data.fullName || "Trường chưa đặt tên"
  const { rows, counts } = filterList(all, { filter, query, name: (row) => `${name(row)} ${row.data.shortName ?? ""}` })

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <ListHeader
        title="Trường"
        hint="Trường cấp chứng chỉ của khoá học. Sửa xong bấm Xuất bản thì khách mới thấy."
        addHref={newPath(ADMIN_SECTIONS.universities)}
        addLabel="Thêm trường"
      />
      <StatusTabs basePath={ADMIN_SECTIONS.universities} active={filter} counts={counts} query={query} />
      <ListTable
        rows={rows}
        href={(row) => editPath(ADMIN_SECTIONS.universities, row.id)}
        empty={
          query
            ? `Không có trường nào khớp “${query}”.`
            : filter.status
              ? `Chưa có trường nào ở trạng thái ${filter.label}.`
              : "Chưa có trường nào."
        }
        columns={[
          { header: "Tên đầy đủ", cell: name },
          { header: "Tên ngắn", cell: (row) => (row.data.shortName ?? "").replace(/\n/g, " · ") },
          { header: "Số khoá", cell: (row) => row.extra?.courseCount ?? 0, className: "text-right" },
          { header: "Trạng thái", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Sửa lần cuối", cell: (row) => <LastEditCell edit={row.lastEdit} /> },
        ]}
      />
    </div>
  )
}
