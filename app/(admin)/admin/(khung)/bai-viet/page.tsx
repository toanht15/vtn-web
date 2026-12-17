import type { Metadata } from "next"

import { AutoSubmitSelect } from "@/components/admin/auto-submit-select"
import { LastEditCell, ListHeader, ListTable, StatusTabs } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { listRows } from "@/lib/admin/edit-state"
import { blogCategoryOptions, listPublishedBlogPosts } from "@/lib/admin/entities/blog-post"
import { BLOG_POST_TYPE, type BlogPostData } from "@/lib/admin/entities/blog-post-schema"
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
  const categoryName = category ? categoryLabel.get(category) : null

  return (
    <div className="mx-auto max-w-6xl pb-12">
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
            className="h-10 rounded-md border border-neutral-300 bg-white px-3 text-sm text-vtn-ink focus-visible:border-vtn-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary/30"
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
            cell: (row) => (
              <>
                {name(row)}
                {row.data.hotOffer ? <span className="ml-2 rounded-full bg-vtn-accent-ink px-2 py-0.5 text-xs font-medium text-white">Ưu đãi hot</span> : null}
              </>
            ),
          },
          { header: "Chuyên mục", cell: (row) => categoryLabel.get(row.data.category ?? "") ?? <span className="text-neutral-500">—</span> },
          {
            header: "Ngày đăng",
            className: "whitespace-nowrap",
            cell: (row) => (row.data.publishedAt ? formatAdminDate(row.data.publishedAt, today) : <span className="text-neutral-500">—</span>),
          },
          { header: "Trạng thái", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Sửa lần cuối", cell: (row) => <LastEditCell edit={row.lastEdit} /> },
        ]}
      />
    </div>
  )
}
