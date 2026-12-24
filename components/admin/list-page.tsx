import { Plus, Search } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { Button } from "@/lib/admin-kit/ui/button"
import { Input } from "@/lib/admin-kit/ui/input"
import { PILL_CLASS, PILL_OFF, PILL_ON } from "@/lib/admin-kit/ui/pill"
import type { LastEdit } from "@/lib/admin/edit-state"
import { formatAdminDateTime } from "@/lib/admin/format"
import { STATUS_FILTERS, type StatusFilter } from "@/lib/admin/status"
import { cn } from "@/lib/utils"

import { LinkPending } from "./link-pending"
import { PageHeader } from "./page-header"

// Mẫu màn danh sách (docs/admin-ui.md §3), server component: đầu trang, tab trạng thái kèm số lượng + ô tìm theo tên,
// bảng bấm cả dòng để mở, câu giải thích khi rỗng. Lọc bằng query string (`?trang-thai=&q=`).

export function ListHeader({ title, hint, addHref, addLabel }: { title: string; hint: string; addHref?: string; addLabel?: string }) {
  return (
    <PageHeader title={title} hint={hint}>
      {addHref && addLabel ? (
        <Button asChild>
          <Link href={addHref}>
            <Plus aria-hidden />
            {addLabel}
          </Link>
        </Button>
      ) : null}
    </PageHeader>
  )
}

/** Một tab lọc kèm số lượng (link đổi query string). */
export function FilterPill({ href, current, label, count }: { href: string; current: boolean; label: string; count?: number }) {
  return (
    <Link href={href} aria-current={current ? "page" : undefined} className={cn(PILL_CLASS, current ? PILL_ON : PILL_OFF)}>
      {label}
      {count === undefined ? null : <span className="font-medium tabular-nums">{count}</span>}
      <LinkPending />
    </Link>
  )
}

/** Hàng tab lọc; màn hẹp thì vuốt ngang. */
export function FilterPills({ label, children }: { label: string; children: ReactNode }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-1 flex max-w-full gap-1 overflow-x-auto p-1">
      {children}
    </nav>
  )
}

export function SearchInput({ className, ...props }: { name?: string; defaultValue?: string; label: string; className?: string; placeholder?: string }) {
  const { label, placeholder, ...input } = props
  return (
    <div className={cn("relative w-full sm:w-72", className)}>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-ad-m" />
      <Input name="q" type="search" placeholder={placeholder ?? label} aria-label={label} className="h-11 rounded-full pl-11" {...input} />
    </div>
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
    <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
      <FilterPills label="Lọc theo trạng thái">
        {filters.map((filter) => (
          <FilterPill key={filter.slug} href={href(filter.slug)} current={filter.slug === active.slug} label={filter.label} count={counts[filter.slug] ?? 0} />
        ))}
      </FilterPills>
      <form role="search" action={basePath} className="flex w-full flex-wrap gap-2.5 sm:w-auto">
        {active.slug !== "tat-ca" ? <input type="hidden" name="trang-thai" value={active.slug} /> : null}
        {controls ??
          Object.entries(extra).map(([key, value]) => (value ? <input key={key} type="hidden" name={key} value={value} /> : null))}
        <SearchInput label="Tìm theo tên" defaultValue={query} />
      </form>
    </div>
  )
}

export type Column<Row> = {
  header: string
  cell: (row: Row) => ReactNode
  className?: string
  /** Ẩn cột này dưới 768px, để bảng vừa màn điện thoại mà không phải kéo ngang. */
  wideOnly?: boolean
}

/** Cột đầu: tên mục (là link mở cả dòng), thêm được ảnh nhỏ bên trái và một dòng phụ dưới tên. */
export type FirstColumn<Row> = Column<Row> & {
  media?: (row: Row) => ReactNode
  sub?: (row: Row) => ReactNode
}

/** Ô trắng chứa bảng; bảng rộng quá thì cuộn ngang bên trong. */
export function TableCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-4 rounded-3xl bg-ad-s p-1", className)}>
      <div className="relative overflow-x-auto rounded-[20px]">{children}</div>
    </div>
  )
}

export const TABLE_CLASS = "w-full text-left text-[15px]"
export const TH_CLASS = "border-b border-ad-ln px-4 pt-3.5 pb-3 text-sm font-medium text-ad-m first:pl-5 last:pr-5"
export const TD_CLASS = "px-4 py-3.5 first:pl-5 last:pr-5"
export const TR_CLASS = "relative border-b border-ad-ln transition-colors duration-150 last:border-0 hover:bg-ad-s2"

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="mt-4 rounded-3xl bg-ad-s px-6 py-14 text-center text-[17px] font-medium text-ad-m">{children}</div>
}

/** Bảng danh sách: cột đầu là link tới trang sửa, phủ cả dòng (bấm đâu trên dòng cũng mở). */
export function ListTable<Row extends { id: string }>({
  rows,
  columns,
  href,
  empty,
}: {
  rows: readonly Row[]
  columns: readonly [FirstColumn<Row>, ...Column<Row>[]]
  href: (row: Row) => string
  empty: ReactNode
}) {
  if (!rows.length) return <EmptyState>{empty}</EmptyState>
  const [first, ...rest] = columns
  const fitsPhone = columns.some((column) => column.wideOnly)
  const cellClass = (column: Column<Row>) => cn(column.wideOnly && "max-md:hidden", column.className)
  return (
    <TableCard>
      <table className={cn(TABLE_CLASS, fitsPhone ? "md:min-w-[760px]" : "min-w-[640px]")}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.header} scope="col" className={cn(TH_CLASS, cellClass(column))}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={TR_CLASS}>
              <th scope="row" className={cn(TD_CLASS, "font-normal", first.className)}>
                <div className="flex items-center gap-4">
                  {first.media?.(row)}
                  <div className="min-w-0">
                    <Link
                      href={href(row)}
                      className="text-base leading-snug font-bold after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-ad-p"
                    >
                      {first.cell(row)}
                      <LinkPending />
                    </Link>
                    {first.sub ? <div className="text-sm text-ad-m">{first.sub(row)}</div> : null}
                  </div>
                </div>
              </th>
              {rest.map((column) => (
                <td key={column.header} className={cn(TD_CLASS, cellClass(column))}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </TableCard>
  )
}

/** Ảnh nhỏ đầu dòng, ẩn trên điện thoại để nhường chỗ cho tên. `src` rỗng → ô trống cùng cỡ, để tên các dòng thẳng hàng. */
export function RowThumb({ src }: { src: string }) {
  const box = "h-12.5 w-18 shrink-0 rounded-xl bg-ad-ln object-cover object-[50%_30%] max-sm:hidden"
  if (!src) return <span aria-hidden className={box} />
  // eslint-disable-next-line @next/next/no-img-element -- ảnh đã có sẵn biến thể nhỏ (Thư viện ảnh / public)
  return <img src={src} alt="" loading="lazy" width={72} height={50} className={box} />
}

/** Hai dòng trong một ô: dòng chính, dòng phụ chữ nhỏ (đỏ khi gấp). */
export function TwoLines({ main, sub, urgent }: { main: ReactNode; sub: ReactNode; urgent?: boolean }) {
  return (
    <span className="block whitespace-nowrap tabular-nums">
      <span className="block">{main}</span>
      <span className={cn("block text-sm", urgent ? "font-medium text-ad-red" : "text-ad-m")}>{sub}</span>
    </span>
  )
}

/** Ô "Sửa lần cuối": người, ngày giờ. */
export function LastEditCell({ edit }: { edit: LastEdit | null }) {
  if (!edit) return <span className="text-ad-m">—</span>
  return <TwoLines main={edit.by ?? "Người dùng đã xoá"} sub={formatAdminDateTime(edit.at)} />
}
