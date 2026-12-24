import type { Metadata } from "next"

import { AutoSubmitSelect } from "@/components/admin/auto-submit-select"
import { LastEditCell, ListHeader, ListTable, RowThumb, StatusTabs, TwoLines } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { listRows } from "@/lib/admin/edit-state"
import { blogCategoryOptions, listPublishedBlogPosts } from "@/lib/admin/entities/blog-post"
import { BLOG_POST_TYPE, type BlogPostData } from "@/lib/admin/entities/blog-post-schema"
import { coverUrls, imageCover } from "@/lib/admin/entities/cover"
import { adminToday, formatAdminDate } from "@/lib/admin/format"
import { ADMIN_SECTIONS, editPath, newPath } from "@/lib/admin/paths"
import { type AdminStatus, BLOG_POST_STATUS_FILTERS, filterList, statusFilter } from "@/lib/admin/status"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Bài viết" }

type SearchParams = Promise<{ "trang-thai"?: string; q?: string; "chuyen-muc"?: string }>

/** Bài viết (#166): danh sách lọc theo trạng thái (kèm Gỡ xuống), chuyên mục và tên; ngày đăng mới nhất trước. */
export default async function BlogPostsPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("content.edit")
  const params = await searchParams
  const filter = statusFilter(params["trang-thai"], BLOG_POST_STATUS_FILTERS)
  const query = typeof params.q === "string" ? params.q : ""
  const today = adminToday()
  const db = getContentDb()
  const [published, categories] = await Promise.all([listPublishedBlogPosts(db), blogCategoryOptions(db)])
  const category = categories.find((c) => c.slug === params["chuyen-muc"])?.slug ?? ""
  const categoryLabel = new Map(categories.map((c) => [c.slug, c.label]))
  const all = (
    await listRows<BlogPostData, { removed: boolean }>(
      db,
      BLOG_POST_TYPE,
      published.map(({ id, data }) => ({ id, data, extra: { removed: data.status === "go_xuong" } })),
    )
  )
    .map((row) => ({ ...row, status: (row.extra?.removed && row.status === "published" ? "unpublished" : row.status) as AdminStatus }))
    .filter((row) => !category || row.data.category === category)
    .sort((a, b) => (b.data.publishedAt || "").localeCompare(a.data.publishedAt || ""))
  const name = (row: (typeof all)[number]) => row.data.title || "Bài viết chưa đặt tên"
  const { rows, counts } = filterList(all, { filter, query, name, filters: BLOG_POST_STATUS_FILTERS })
  const coverUrl = await coverUrls(db, rows.map((row) => imageCover(row.data)))
  const categoryName = category ? categoryLabel.get(category) : null

  return (
    <div className="mx-auto max-w-310">
      <ListHeader
        title="Bài viết"
        hint="Tin tức, sự kiện, ưu đãi, cộng đồng, thư viện. Sửa xong bấm Xuất bản thì khách mới thấy."
        addHref={newPath(ADMIN_SECTIONS.blogPosts)}
        addLabel="Thêm bài viết"
      />
      <StatusTabs
        basePath={ADMIN_SECTIONS.blogPosts}
        active={filter}
        counts={counts}
        query={query}
        filters={BLOG_POST_STATUS_FILTERS}
        params={{ "chuyen-muc": category }}
        controls={
          <AutoSubmitSelect
            name="chuyen-muc"
            defaultValue={category}
            aria-label="Lọc theo chuyên mục"
            className="sm:w-52"
          >
            <option value="">Mọi chuyên mục</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </AutoSubmitSelect>
        }
      />
      <ListTable
        rows={rows}
        href={(row) => editPath(ADMIN_SECTIONS.blogPosts, row.id)}
        empty={
          query
            ? `Không có bài nào khớp “${query}”${categoryName ? ` trong chuyên mục ${categoryName}` : ""}.`
            : filter.status
              ? `Chưa có bài nào ở trạng thái ${filter.label}${categoryName ? ` trong chuyên mục ${categoryName}` : ""}.`
              : categoryName
                ? `Chưa có bài nào trong chuyên mục ${categoryName}.`
                : "Chưa có bài viết nào."
        }
        columns={[
          {
            header: "Tiêu đề",
            media: (row) => <RowThumb src={coverUrl(imageCover(row.data))} />,
            cell: name,
            sub: (row) => categoryLabel.get(row.data.category ?? "") ?? "Chưa chọn chuyên mục",
          },
          {
            header: "Ngày đăng",
            wideOnly: true,
            className: "whitespace-nowrap",
            cell: (row) => (
              <TwoLines
                main={row.data.publishedAt ? formatAdminDate(row.data.publishedAt, today) : <span className="text-ad-m">—</span>}
                sub={row.data.hotOffer ? "Ưu đãi hot" : null}
              />
            ),
          },
          { header: "Trạng thái", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Sửa lần cuối", wideOnly: true, cell: (row) => <LastEditCell edit={row.lastEdit} /> },
        ]}
      />
      {rows.length ? <p className="mt-3 px-1.5 text-sm text-ad-m">{rows.length} bài viết, ngày đăng mới nhất lên trước.</p> : null}
    </div>
  )
}
