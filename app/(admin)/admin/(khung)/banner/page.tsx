import type { Metadata } from "next"

import { LastEditCell, ListHeader, ListTable, RowThumb, StatusTabs } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { listRows } from "@/lib/admin/edit-state"
import { getCareerBannerRow } from "@/lib/admin/entities/career-banner"
import { CAREER_BANNER_LABEL, CAREER_BANNER_TYPE, type CareerBannerData } from "@/lib/admin/entities/career-banner-schema"
import { headbannerEntity, listPublishedHeadbanners } from "@/lib/admin/entities/headbanner"
import { HEADBANNER_TYPE, type HeadbannerData, headbannerLabel } from "@/lib/admin/entities/headbanner-schema"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"
import { filterList, statusFilter } from "@/lib/admin/status"
import { getContentDb } from "@/lib/db/server"

import { bannerImageUrls } from "./image-urls"

export const metadata: Metadata = { title: "Banner" }

type SearchParams = Promise<{ "trang-thai"?: string; q?: string }>

/** Một dòng: Headbanner của một trang, hoặc Banner nghề nghiệp. */
type Row = Awaited<ReturnType<typeof listRows<HeadbannerData | CareerBannerData, { kind: "headbanner" | "career"; path: string; detail: string; order: number }>>>[number]

// Màn danh sách Banner (#168): Headbanner của từng trang có Headbanner + Banner nghề nghiệp. Danh sách cố định
// (mỗi trang một mục, không thêm / xoá) nên giữ thứ tự của site thay vì "sửa gần nhất lên trước".
export default async function BannersPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("content.edit")
  const params = await searchParams
  const filter = statusFilter(params["trang-thai"])
  const query = typeof params.q === "string" ? params.q : ""
  const db = getContentDb()
  const [headbanners, career] = await Promise.all([listPublishedHeadbanners(db), getCareerBannerRow(db)])
  // Cả nội dung, không chỉ số slide: dòng của danh sách có ảnh của slide đầu.
  const published = await Promise.all(headbanners.map(({ id }) => headbannerEntity.readPublished(db, id)))
  const headbannerRows = await listRows<HeadbannerData, Row["extra"] & object>(
    db,
    HEADBANNER_TYPE,
    headbanners.map(({ id, info, slideCount }, order) => ({
      id,
      data: published[order] ?? { page: info.page, title: "", slides: [] },
      extra: { kind: "headbanner", path: info.path, detail: `${slideCount} slide`, order },
    })),
  )
  const careerRows = career
    ? await listRows<CareerBannerData, Row["extra"] & object>(db, CAREER_BANNER_TYPE, [
        {
          id: career.id,
          data: career.data,
          extra: {
            kind: "career",
            path: "/",
            detail: career.data.mode === "text" ? "Hình + chữ" : "Chỉ hình",
            order: headbanners.length,
          },
        },
      ])
    : []
  // Chỉ giữ dòng của mục có trên site (nháp lạc của mục không tồn tại thì bỏ).
  const all = ([...headbannerRows, ...careerRows] as Row[])
    .filter((row) => row.extra !== null)
    .sort((a, b) => a.extra!.order - b.extra!.order)
  const name = (row: Row) => (row.extra?.kind === "career" ? CAREER_BANNER_LABEL : headbannerLabel((row.data as Partial<HeadbannerData>).page))
  const { rows, counts } = filterList(all, { filter, query, name })
  const firstImage = ({ data }: Row) => ("slides" in data ? data.slides?.[0]?.image : "image" in data ? data.image : null)
  const urls = await bannerImageUrls(db, rows.map(firstImage))
  const thumbs = new Map(rows.map((row, index) => [row.id, urls[index]]))

  return (
    <div className="mx-auto max-w-310">
      <ListHeader
        title="Banner"
        hint="Headbanner mở đầu từng trang và Banner nghề nghiệp ở trang chủ. Sửa xong bấm Xuất bản thì khách mới thấy."
      />
      <StatusTabs basePath={ADMIN_SECTIONS.banners} active={filter} counts={counts} query={query} />
      <ListTable
        rows={rows}
        href={(row) => editPath(ADMIN_SECTIONS.banners, row.id)}
        empty={
          query
            ? `Không có banner nào khớp “${query}”.`
            : filter.status
              ? `Chưa có banner nào ở trạng thái ${filter.label}.`
              : "Chưa có banner nào. Chạy migration để tạo Headbanner của các trang."
        }
        columns={[
          {
            header: "Banner",
            media: (row) => <RowThumb src={thumbs.get(row.id) ?? ""} />,
            cell: name,
            sub: (row) => (row.extra?.path === "/" ? "Trang chủ" : `Trang ${row.extra?.path}`),
          },
          { header: "Nội dung", wideOnly: true, cell: (row) => row.extra?.detail },
          { header: "Trạng thái", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Sửa lần cuối", wideOnly: true, cell: (row) => <LastEditCell edit={row.lastEdit} /> },
        ]}
      />
    </div>
  )
}
