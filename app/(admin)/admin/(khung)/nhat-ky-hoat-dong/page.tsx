import type { Metadata } from "next"
import Link from "next/link"

import { AutoSubmitSelect } from "@/components/admin/auto-submit-select"
import { LinkPending } from "@/components/admin/link-pending"
import { EmptyState, TABLE_CLASS, TableCard, TD_CLASS, TH_CLASS, TR_CLASS } from "@/components/admin/list-page"
import { PageHeader } from "@/components/admin/page-header"
import { Pagination } from "@/components/admin/pagination"
import { Button } from "@/lib/admin-kit/ui/button"
import {
  ACTIVITY_PARAMS,
  activityFilterOptions,
  activityListHref,
  type ActivityRow,
  listActivity,
  parseActivityParams,
} from "@/lib/admin/activity"
import { requirePermission } from "@/lib/admin/auth"
import { adminToday, daysBetween, formatAdminDate, formatAdminTime } from "@/lib/admin/format"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"
import { cn } from "@/lib/utils"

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
      <PageHeader
        title="Nhật ký hoạt động"
        hint="Ai xuất bản, khôi phục, xoá nội dung, xử lý Lead hay đổi tài khoản, và lúc nào. Lưu nháp không ghi vào đây vì khách chưa thấy gì."
      />

      <form role="search" aria-label="Lọc nhật ký" action={basePath} className="mt-5 grid grid-cols-2 items-center gap-2.5 sm:flex">
        <AutoSubmitSelect name={ACTIVITY_PARAMS.actor} aria-label="Người làm" defaultValue={filters.actorId ?? ""} className="sm:w-60">
          <option value="">Mọi người</option>
          {options.actors.map((actor) => (
            <option key={actor.id} value={actor.id}>
              {actor.name}
            </option>
          ))}
        </AutoSubmitSelect>
        <AutoSubmitSelect name={ACTIVITY_PARAMS.type} aria-label="Loại nội dung" defaultValue={filters.entityType ?? ""} className="sm:w-60">
          <option value="">Mọi loại nội dung</option>
          {options.types.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </AutoSubmitSelect>
        {filtered ? (
          <Button asChild variant="ghost" className="justify-self-start">
            <Link href={basePath} className="relative">
              Xoá bộ lọc
              <LinkPending />
            </Link>
          </Button>
        ) : null}
      </form>

      {result.rows.length ? (
        <TableCard>
          <table className={TABLE_CLASS}>
            <caption className="sr-only">Nhật ký hoạt động, mới nhất trước</caption>
            <thead>
              <tr>
                <th scope="col" className={cn(TH_CLASS, "w-18 md:w-24")}>
                  Lúc
                </th>
                <th scope="col" className={TH_CLASS}>
                  Hoạt động
                </th>
                <th scope="col" className={cn(TH_CLASS, "max-md:hidden md:w-64")}>
                  Người làm
                </th>
              </tr>
            </thead>
            {groupByDay(result.rows).map(({ day, rows }) => (
              <tbody key={day} className="border-b border-ad-ln last:border-0">
                <tr>
                  <th scope="rowgroup" colSpan={3} className="px-5 pt-5 pb-1.5 text-sm font-bold">
                    {dayLabel(day)}
                  </th>
                </tr>
                {rows.map((row) => (
                  <ActivityLine key={row.id} row={row} />
                ))}
              </tbody>
            ))}
          </table>
        </TableCard>
      ) : (
        <EmptyState>
          {filtered
            ? "Không có hoạt động nào khớp bộ lọc. Thử bỏ bớt điều kiện."
            : "Chưa có hoạt động nào. Mỗi lần ai đó Xuất bản, xử lý Lead hay đổi tài khoản sẽ có một dòng ở đây."}
        </EmptyState>
      )}

      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        summary={`${result.total} dòng`}
        href={(n) => activityListHref(basePath, filters, n)}
      />
    </div>
  )
}

/** Một dòng nhật ký. Mục còn trang thì bấm cả dòng để mở; điện thoại: tên người xuống dưới, không cần kéo ngang. */
function ActivityLine({ row }: { row: ActivityRow }) {
  return (
    <tr className={cn(TR_CLASS, "align-top", !row.href && "hover:bg-transparent")}>
      <td className={cn(TD_CLASS, "text-ad-m tabular-nums")}>
        <time dateTime={row.at.toISOString()}>{formatAdminTime(row.at)}</time>
      </td>
      <td className={cn(TD_CLASS, "wrap-anywhere max-md:pl-0")}>
        <p>
          {/* Xuất CSV: tên mục đã là "Xuất CSV Lead (n dòng)", không ghi hành động hai lần. */}
          {row.entityLabel.startsWith(row.actionLabel) ? null : <span className="font-bold">{row.actionLabel} </span>}
          {row.href ? (
            <Link
              href={row.href}
              className="font-medium text-ad-a after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-ad-p"
            >
              {row.entityLabel}
              <LinkPending />
            </Link>
          ) : (
            row.entityLabel
          )}
        </p>
        <p className="text-sm text-ad-m">{[row.typeLabel, row.detail].filter(Boolean).join(" · ")}</p>
        <p className="text-sm text-ad-m md:hidden">{row.actorName}</p>
      </td>
      <td className={cn(TD_CLASS, "wrap-anywhere max-md:hidden")}>{row.actorName}</td>
    </tr>
  )
}

/** Gom các dòng (đã xếp mới nhất trước) theo ngày giờ Việt Nam. */
function groupByDay(rows: readonly ActivityRow[]): { day: string; rows: ActivityRow[] }[] {
  const groups: { day: string; rows: ActivityRow[] }[] = []
  for (const row of rows) {
    const day = adminToday(row.at)
    const last = groups.at(-1)
    if (last?.day === day) last.rows.push(row)
    else groups.push({ day, rows: [row] })
  }
  return groups
}

function dayLabel(day: string): string {
  const ago = daysBetween(day, adminToday())
  const date = formatAdminDate(day)
  if (ago === 0) return `Hôm nay, ${date}`
  if (ago === 1) return `Hôm qua, ${date}`
  return `Ngày ${date}`
}
