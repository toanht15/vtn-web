import type { Metadata } from "next"

import { LastEditCell, ListHeader, ListTable, RowThumb, StatusTabs, TwoLines } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { currentCohortLabel } from "@/lib/admin/course-cohort-label"
import { listRows } from "@/lib/admin/edit-state"
import { listPublishedCourses } from "@/lib/admin/entities/course"
import { COURSE_TYPE, type CourseData } from "@/lib/admin/entities/course-schema"
import { coverUrls, imageCover } from "@/lib/admin/entities/cover"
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
  const coverUrl = await coverUrls(db, rows.map((row) => imageCover(row.data)))

  return (
    <div className="mx-auto max-w-310">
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
            media: (row) => <RowThumb src={coverUrl(imageCover(row.data))} />,
            cell: (row) => (
              <>
                {name(row)}
                {row.data.featured ? (
                  <span className="ml-1.5" title="Khoá đại diện của danh mục">
                    <span aria-hidden>★</span>
                    <span className="sr-only">(khoá đại diện)</span>
                  </span>
                ) : null}
              </>
            ),
            sub: (row) => row.extra?.categoryLabel ?? "Chưa lên site",
          },
          {
            header: "Đợt đang tuyển",
            wideOnly: true,
            cell: (row) => {
              const current = row.extra?.current
              if (!current) return <span className="text-ad-m">{row.extra ? "Chưa có đợt mới" : "—"}</span>
              // Hết hạn đăng ký thì hai nhãn trùng nhau: chỉ ghi một lần.
              const main = current.detail === current.short ? current.code : `${current.code} · ${current.detail}`
              return <TwoLines main={main} sub={current.short} urgent={current.urgent} />
            },
          },
          { header: "Trạng thái", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Sửa lần cuối", wideOnly: true, cell: (row) => <LastEditCell edit={row.lastEdit} /> },
        ]}
      />
      {rows.length ? <p className="mt-3 px-1.5 text-sm text-ad-m">{rows.length} khoá học. ★ là khoá đại diện của danh mục.</p> : null}
    </div>
  )
}
