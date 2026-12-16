import type { Metadata } from "next"

import { LastEditCell, ListHeader, ListTable, StatusTabs } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requireAdminUser } from "@/lib/admin/auth"
import { listRows } from "@/lib/admin/edit-state"
import { listPublishedCategories } from "@/lib/admin/entities/category"
import { CATEGORY_TYPE, type CategoryData } from "@/lib/admin/entities/category-schema"
import { ADMIN_SECTIONS, editPath, newPath } from "@/lib/admin/paths"
import { filterList, statusFilter } from "@/lib/admin/status"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Danh mục" }

type SearchParams = Promise<{ "trang-thai"?: string; q?: string }>

export default async function CategoriesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminUser()
  const params = await searchParams
  const filter = statusFilter(params["trang-thai"])
  const query = typeof params.q === "string" ? params.q : ""
  const db = getContentDb()
  const published = await listPublishedCategories(db)
  const all = await listRows<CategoryData, { courseCount: number }>(
    db,
    CATEGORY_TYPE,
    published.map(({ id, data, courseCount }) => ({ id, data, extra: { courseCount } })),
  )
  const name = (row: (typeof all)[number]) => row.data.label || "Danh mục chưa đặt tên"
  const { rows, counts } = filterList(all, { filter, query, name })

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <ListHeader
        title="Danh mục"
        hint="Nhóm khoá học trên thanh danh mục. Sửa xong bấm Xuất bản thì khách mới thấy."
        addHref={newPath(ADMIN_SECTIONS.categories)}
        addLabel="Thêm danh mục"
      />
      <StatusTabs basePath={ADMIN_SECTIONS.categories} active={filter} counts={counts} query={query} />
      <ListTable
        rows={rows}
        href={(row) => editPath(ADMIN_SECTIONS.categories, row.id)}
        empty={
          query
            ? `Không có danh mục nào khớp “${query}”.`
            : filter.status
              ? `Chưa có danh mục nào ở trạng thái ${filter.label}.`
              : "Chưa có danh mục nào."
        }
        columns={[
          { header: "Tên danh mục", cell: name },
          {
            header: "Thanh danh mục",
            cell: (row) => (row.data.listed === false ? <span className="text-neutral-500">Ẩn</span> : "Hiện"),
          },
          { header: "Số khoá", cell: (row) => row.extra?.courseCount ?? 0, className: "text-right" },
          { header: "Trạng thái", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Sửa lần cuối", cell: (row) => <LastEditCell edit={row.lastEdit} /> },
        ]}
      />
    </div>
  )
}
