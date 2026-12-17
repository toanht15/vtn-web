import { Plus, Search } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatAdminDateTime } from "@/lib/admin/format"
import { STATUS_FILTERS, type StatusFilter } from "@/lib/admin/status"
import type { LastEdit } from "@/lib/admin/edit-state"
import { cn } from "@/lib/utils"

// Mẫu màn danh sách (docs/admin-ui.md §3), server component: đầu trang, tab trạng thái kèm số lượng + ô
// tìm theo tên, bảng bấm cả dòng để mở, câu giải thích khi rỗng. Lọc bằng query string (`?trang-thai=&q=`).

export function ListHeader({ title, hint, addHref, addLabel }: { title: string; hint: string; addHref?: string; addLabel?: string }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-vtn-ink">{title}</h1>
        <p className="text-sm text-neutral-600">{hint}</p>
      </div>
      {addHref && addLabel ? (
        <Button asChild>
          <Link href={addHref}>
            <Plus aria-hidden className="size-4" />
            {addLabel}
          </Link>
        </Button>
      ) : null}
    </header>
  )
}

export function StatusTabs({
  basePath,
  active,
  counts,
  query,
  filters = STATUS_FILTERS,
  params: extra = {},
  controls,
}: {
  basePath: string
  active: StatusFilter
  counts: Record<string, number>
  query: string
  filters?: readonly StatusFilter[]
  /** Bộ lọc riêng của khu đang chọn (vd `chuyen-muc`): giữ lại khi đổi tab và khi tìm. */
  params?: Record<string, string>
  /** Ô lọc riêng của khu, đặt cạnh ô tìm, trong cùng form GET (vd chọn chuyên mục). */
  controls?: ReactNode
}) {
  const href = (slug: string) => {
    const params = new URLSearchParams()
    if (slug !== "tat-ca") params.set("trang-thai", slug)
    for (const [key, value] of Object.entries(extra)) if (value) params.set(key, value)
    if (query) params.set("q", query)
    const qs = params.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }
  return (
    <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200">
      <nav aria-label="Lọc theo trạng thái" className="-mb-px flex gap-6 overflow-x-auto">
        {filters.map((filter) => {
          const current = filter.slug === active.slug
          return (
            <Link
              key={filter.slug}
              href={href(filter.slug)}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-1.5 whitespace-nowrap border-b-2 text-sm font-medium",
                current ? "border-vtn-primary text-vtn-primary" : "border-transparent text-neutral-600 hover:text-vtn-ink",
              )}
            >
              {filter.label}
              <span className="text-xs text-neutral-500">· {counts[filter.slug] ?? 0}</span>
            </Link>
          )
        })}
      </nav>
      <form role="search" action={basePath} className="mb-2 flex w-full flex-wrap gap-2 sm:w-auto">
        {active.slug !== "tat-ca" ? <input type="hidden" name="trang-thai" value={active.slug} /> : null}
        {controls ??
          Object.entries(extra).map(([key, value]) => (value ? <input key={key} type="hidden" name={key} value={value} /> : null))}
        <div className="relative w-full sm:w-64">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
          <Input name="q" type="search" defaultValue={query} placeholder="Tìm theo tên" aria-label="Tìm theo tên" className="h-10 bg-white pl-9" />
        </div>
      </form>
    </div>
  )
}

export type Column<Row> = { header: string; cell: (row: Row) => ReactNode; className?: string }

/** Bảng danh sách: cột đầu là link tới trang sửa, phủ cả dòng (bấm đâu trên dòng cũng mở). */
export function ListTable<Row extends { id: string }>({
  rows,
  columns,
  href,
  empty,
}: {
  rows: readonly Row[]
  columns: readonly [Column<Row>, ...Column<Row>[]]
  href: (row: Row) => string
  empty: ReactNode
}) {
  if (!rows.length) {
    return <div className="mt-6 rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-600">{empty}</div>
  }
  const [first, ...rest] = columns
  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-neutral-200 bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-500">
          <tr>
            {columns.map((column) => (
              <th key={column.header} scope="col" className={cn("px-4 py-3 font-medium", column.className)}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="relative border-b border-neutral-100 last:border-0 hover:bg-vtn-primary/5 focus-within:bg-vtn-primary/5">
              <th scope="row" className={cn("px-4 py-3 font-medium text-vtn-ink", first.className)}>
                <Link
                  href={href(row)}
                  className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-vtn-primary"
                >
                  {first.cell(row)}
                </Link>
              </th>
              {rest.map((column) => (
                <td key={column.header} className={cn("px-4 py-3 text-neutral-700", column.className)}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Ô "Sửa lần cuối": người · ngày giờ. */
export function LastEditCell({ edit }: { edit: LastEdit | null }) {
  if (!edit) return <span className="text-neutral-500">—</span>
  return (
    <span className="whitespace-nowrap">
      {edit.by ?? "Người dùng đã xoá"} · {formatAdminDateTime(edit.at)}
    </span>
  )
}
