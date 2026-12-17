import type { Metadata } from "next"
import Link from "next/link"

import { AutoSubmitSelect } from "@/components/admin/auto-submit-select"
import { Button } from "@/components/ui/button"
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

const SELECT =
  "h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-vtn-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"

// Nhật ký hoạt động (#172, plan §7.1): ai sửa / xuất bản gì, lúc nào — đọc `audit_log`. Chỉ Quản trị viên
// (`audit.view`). Chỉ đọc: không sửa, không xoá dòng nào. Lọc theo người và loại nội dung trên query string.
export default async function ActivityPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePermission("audit.view", ADMIN_SECTIONS.activity)
  const { filters, page } = parseActivityParams(await searchParams)
  const db = getContentDb()
  const [result, options] = await Promise.all([listActivity(db, filters, page), activityFilterOptions(db)])
  const basePath = ADMIN_SECTIONS.activity
  const filtered = Boolean(filters.actorId || filters.entityType)

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <header className="space-y-1">
        <h1 className="text-2xl font-black text-vtn-ink">Nhật ký hoạt động</h1>
        <p className="text-sm text-neutral-600">
          Ai xuất bản, khôi phục, xoá nội dung, xử lý Lead hay đổi tài khoản — và lúc nào. Mới nhất ở trên. Lưu nháp không
          ghi vào đây vì khách chưa thấy gì.
        </p>
      </header>

      <form role="search" aria-label="Lọc nhật ký" action={basePath} className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border border-neutral-200 bg-white p-4">
        <label className="w-full space-y-1 text-xs font-medium text-neutral-600 sm:w-64">
          <span>Người làm</span>
          <AutoSubmitSelect name={ACTIVITY_PARAMS.actor} defaultValue={filters.actorId ?? ""} className={SELECT}>
            <option value="">Mọi người</option>
            {options.actors.map((actor) => (
              <option key={actor.id} value={actor.id}>
                {actor.name}
              </option>
            ))}
          </AutoSubmitSelect>
        </label>
        <label className="w-full space-y-1 text-xs font-medium text-neutral-600 sm:w-64">
          <span>Loại nội dung</span>
          <AutoSubmitSelect name={ACTIVITY_PARAMS.type} defaultValue={filters.entityType ?? ""} className={SELECT}>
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
          <Link href={basePath} className="flex min-h-10 items-center text-sm font-medium text-vtn-primary hover:underline">
            Xoá bộ lọc
          </Link>
        ) : null}
      </form>

      {result.rows.length ? (
        <div className="mt-6 overflow-x-auto rounded-xl border border-neutral-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Nhật ký hoạt động, mới nhất trước</caption>
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-500">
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
                <tr key={row.id} className="border-b border-neutral-100 align-top last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 text-neutral-700">
                    <time dateTime={row.at.toISOString()}>{formatAdminDateTime(row.at)}</time>
                  </td>
                  <td className="px-4 py-3 text-neutral-700">{row.actorName}</td>
                  <td className="px-4 py-3 font-medium text-vtn-ink">{row.actionLabel}</td>
                  <td className="px-4 py-3 text-neutral-700">
                    <span className="block text-xs text-neutral-500">{row.typeLabel}</span>
                    {row.href ? (
                      <Link href={row.href} className="font-medium text-vtn-primary hover:underline">
                        {row.entityLabel}
                      </Link>
                    ) : (
                      row.entityLabel
                    )}
                  </td>
                  <td className="max-w-xs break-words px-4 py-3 text-neutral-600">{row.detail || <span className="text-neutral-400">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-600">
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
    <nav aria-label="Phân trang" className="mt-4 flex items-center justify-between gap-4 text-sm text-neutral-600">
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
