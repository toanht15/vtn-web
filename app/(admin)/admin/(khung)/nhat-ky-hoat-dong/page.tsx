import type { Metadata } from "next"
import Link from "next/link"

import { AutoSubmitSelect } from "@/components/admin/auto-submit-select"
import { PageTitle } from "@/components/admin/page-header"
import { Button } from "@/lib/admin-kit/ui/button"
import {
  ACTIVITY_PARAMS,
  activityFilterOptions,
  activityListHref,
  type ActivityFilters,
  listActivity,
  parseActivityParams,
} from "@/lib/admin/activity"
import { requirePermission } from "@/lib/admin/auth"
import { formatAdminDateTime } from "@/lib/admin/format"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Nhật ký hoạt động" }

type SearchParams = Promise<Record<string, string | string[] | undefined>>

// Nhật ký hoạt động (#172, plan §7.1): ai sửa / xuất bản gì, lúc nào — đọc `audit_log`. Chỉ Quản trị viên
// (`audit.view`). Chỉ đọc: không sửa, không xoá dòng nào. Lọc theo người và loại nội dung trên query string.
export default async function ActivityPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("audit.view")
  const { filters, page } = parseActivityParams(await searchParams)
  const db = getContentDb()
  const [result, options] = await Promise.all([listActivity(db, filters, page), activityFilterOptions(db)])
  const basePath = ADMIN_SECTIONS.activity
  const filtered = Boolean(filters.actorId || filters.entityType)

  return (
    <div className="mx-auto max-w-310">
      <header className="space-y-1">
        <PageTitle>Nhật ký hoạt động</PageTitle>
        <p className="text-sm text-ad-m">
          Ai xuất bản, khôi phục, xoá nội dung, xử lý Lead hay đổi tài khoản — và lúc nào. Mới nhất ở trên. Lưu nháp không
          ghi vào đây vì khách chưa thấy gì.
        </p>
      </header>

      <form role="search" aria-label="Lọc nhật ký" action={basePath} className="mt-6 flex flex-wrap items-end gap-3 rounded-3xl bg-ad-s p-4">
        <label className="w-full space-y-1 text-xs font-medium text-ad-m sm:w-64">
          <span>Người làm</span>
          <AutoSubmitSelect name={ACTIVITY_PARAMS.actor} defaultValue={filters.actorId ?? ""}>
            <option value="">Mọi người</option>
            {options.actors.map((actor) => (
              <option key={actor.id} value={actor.id}>
                {actor.name}
              </option>
            ))}
          </AutoSubmitSelect>
        </label>
        <label className="w-full space-y-1 text-xs font-medium text-ad-m sm:w-64">
          <span>Loại nội dung</span>
          <AutoSubmitSelect name={ACTIVITY_PARAMS.type} defaultValue={filters.entityType ?? ""}>
            <option value="">Mọi loại</option>
            {options.types.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </AutoSubmitSelect>
        </label>
        <Button type="submit" variant="outline" className="h-10">
          Lọc
        </Button>
        {filtered ? (
          <Link href={basePath} className="flex min-h-10 items-center text-sm font-medium text-ad-a hover:underline">
            Xoá bộ lọc
          </Link>
        ) : null}
      </form>

      {result.rows.length ? (
        <div className="mt-6 overflow-x-auto rounded-3xl bg-ad-s">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Nhật ký hoạt động, mới nhất trước</caption>
            <thead className="border-b border-ad-ln bg-ad-s2 text-xs font-medium text-ad-m">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Lúc</th>
                <th scope="col" className="px-4 py-3 font-medium">Người</th>
                <th scope="col" className="px-4 py-3 font-medium">Hành động</th>
                <th scope="col" className="px-4 py-3 font-medium">Nội dung</th>
                <th scope="col" className="px-4 py-3 font-medium">Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.id} className="border-b border-ad-ln align-top last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 text-ad-t">
                    <time dateTime={row.at.toISOString()}>{formatAdminDateTime(row.at)}</time>
                  </td>
                  <td className="px-4 py-3 text-ad-t">{row.actorName}</td>
                  <td className="px-4 py-3 font-medium text-ad-t">{row.actionLabel}</td>
                  <td className="px-4 py-3 text-ad-t">
                    <span className="block text-xs text-ad-m">{row.typeLabel}</span>
                    {row.href ? (
                      <Link href={row.href} className="font-medium text-ad-a hover:underline">
                        {row.entityLabel}
                      </Link>
                    ) : (
                      row.entityLabel
                    )}
                  </td>
                  <td className="max-w-xs break-words px-4 py-3 text-ad-m">{row.detail || <span className="text-ad-m">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 rounded-3xl bg-ad-s p-10 text-center text-sm text-ad-m">
          {filtered
            ? "Không có hoạt động nào khớp bộ lọc. Thử bỏ bớt điều kiện."
            : "Chưa có hoạt động nào. Mỗi lần ai đó Xuất bản, xử lý Lead hay đổi tài khoản sẽ có một dòng ở đây."}
        </div>
      )}

      <ActivityPagination basePath={basePath} filters={filters} page={result.page} pageCount={result.pageCount} total={result.total} />
    </div>
  )
}

function ActivityPagination({
  basePath,
  filters,
  page,
  pageCount,
  total,
}: {
  basePath: string
  filters: ActivityFilters
  page: number
  pageCount: number
  total: number
}) {
  if (pageCount <= 1) return null
  return (
    <nav aria-label="Phân trang" className="mt-4 flex items-center justify-between gap-4 text-sm text-ad-m">
      <span>
        Trang {page}/{pageCount} · {total} dòng
      </span>
      <span className="flex gap-2">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm">
            <Link href={activityListHref(basePath, filters, page - 1)}>Trang trước</Link>
          </Button>
        ) : null}
        {page < pageCount ? (
          <Button asChild variant="outline" size="sm">
            <Link href={activityListHref(basePath, filters, page + 1)}>Trang sau</Link>
          </Button>
        ) : null}
      </span>
    </nav>
  )
}
