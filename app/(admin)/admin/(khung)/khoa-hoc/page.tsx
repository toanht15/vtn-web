import type { Metadata } from "next"

import { LastEditCell, ListHeader, ListTable, StatusTabs } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { currentCohortLabel } from "@/lib/admin/course-cohort-label"
import { listRows } from "@/lib/admin/edit-state"
import { listPublishedCourses } from "@/lib/admin/entities/course"
import { COURSE_TYPE, type CourseData } from "@/lib/admin/entities/course-schema"
import { adminToday } from "@/lib/admin/format"
import { ADMIN_SECTIONS, editPath, newPath } from "@/lib/admin/paths"
import { type AdminStatus, COURSE_STATUS_FILTERS, filterList, statusFilter } from "@/lib/admin/status"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Khoá học" }

type SearchParams = Promise<{ "trang-thai"?: string; q?: string }>

type Extra = { categoryLabel: string; current: ReturnType<typeof currentCohortLabel>; stopped: boolean }

export default async function CoursesPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("content.edit")
  const params = await searchParams
  const filter = statusFilter(params["trang-thai"], COURSE_STATUS_FILTERS)
  const query = typeof params.q === "string" ? params.q : ""
  const today = adminToday()
  const db = getContentDb()
  const published = await listPublishedCourses(db)
  const all = (
    await listRows<CourseData, Extra>(
      db,
      COURSE_TYPE,
      published.map(({ id, data, categoryLabel }) => ({
        id,
        data,
        // Đợt đang tuyển của bản trên site — đúng như khách đang thấy.
        extra: { categoryLabel, current: currentCohortLabel(data.cohorts, today), stopped: data.status === "ngung_tuyen" },
      })),
    )
  ).map((row) => ({ ...row, status: (row.extra?.stopped && row.status === "published" ? "stopped" : row.status) as AdminStatus }))
  const name = (row: (typeof all)[number]) => row.data.title || "Khoá học chưa đặt tên"
  const { rows, counts } = filterList(all, { filter, query, name, filters: COURSE_STATUS_FILTERS })

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <ListHeader
        title="Khoá học"
        hint="Khoá, đợt khai giảng và nội dung trang khoá. Sửa xong bấm Xuất bản thì khách mới thấy."
        addHref={newPath(ADMIN_SECTIONS.courses)}
        addLabel="Thêm khoá học"
      />
      <StatusTabs basePath={ADMIN_SECTIONS.courses} active={filter} counts={counts} query={query} filters={COURSE_STATUS_FILTERS} />
      <ListTable
        rows={rows}
        href={(row) => editPath(ADMIN_SECTIONS.courses, row.id)}
        empty={
          query
            ? `Không có khoá nào khớp “${query}”.`
            : filter.status
              ? `Chưa có khoá nào ở trạng thái ${filter.label}.`
              : "Chưa có khoá học nào."
        }
        columns={[
          {
            header: "Tên khoá học",
            cell: (row) => (
              <>
                {name(row)}
                {row.data.featured ? (
                  <span className="ml-1.5 text-vtn-primary" title="Khoá đại diện của danh mục">
                    <span aria-hidden>★</span>
                    <span className="sr-only">(khoá đại diện)</span>
                  </span>
                ) : null}
              </>
            ),
          },
          { header: "Danh mục", cell: (row) => row.extra?.categoryLabel ?? <span className="text-neutral-500">—</span> },
          {
            header: "Đợt đang tuyển",
            cell: (row) =>
              row.extra?.current ? (
                <span className="whitespace-nowrap">
                  <span className="font-medium text-vtn-ink">{row.extra.current.code}</span> · {row.extra.current.detail}
                </span>
              ) : (
                <span className="text-neutral-500">{row.extra ? "Chưa có đợt mới" : "—"}</span>
              ),
          },
          { header: "Trạng thái", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Sửa lần cuối", cell: (row) => <LastEditCell edit={row.lastEdit} /> },
        ]}
      />
    </div>
  )
}
