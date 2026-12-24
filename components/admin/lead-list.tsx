import Link from "next/link"

import { Button } from "@/lib/admin-kit/ui/button"
import { Input } from "@/lib/admin-kit/ui/input"
import { Select } from "@/lib/admin-kit/ui/select"
import { formatAdminDateTime } from "@/lib/admin/format"
import {
  EMPTY_LEAD_FILTERS,
  hasExtraFilters,
  hasFoldedFilters,
  LEAD_PARAMS,
  type LeadFilters,
  leadFiltersToParams,
  leadListHref,
  leadTabSlug,
} from "@/lib/admin/lead-filters"
import type { LeadListResult, LeadListRow } from "@/lib/admin/leads"
import { editPath } from "@/lib/admin/paths"
import { LEAD_STATUSES } from "@/lib/lead-status"

import { DuplicateBadge, LeadCallback, LeadStatusBadge, LeadWait, SheetSyncBadge } from "./lead-badges"
import { LeadCall } from "./lead-call"
import { MoreFilters } from "./lead-forms"
import { LinkPending } from "./link-pending"
import { FilterPill, FilterPills, ListTable, SearchInput } from "./list-page"

// Màn danh sách Lead (#171), server component, theo mẫu docs/admin-ui.md §3: hàng tab trạng thái kèm số lượng, một hàng
// lọc, phân trang ở server. Từ 1024px là bảng, hẹp hơn là danh sách để gọi bằng một tay; phần không dùng ở bề rộng đang
// xem là `display: none`, nên trình đọc màn hình chỉ gặp mỗi Lead một lần. Mọi bộ lọc nằm trên query string
// (lib/admin/lead-filters.ts) nên link Xuất CSV luôn mang đúng bộ lọc đang xem.

export function LeadStatusTabs({ basePath, filters, counts }: { basePath: string; filters: LeadFilters; counts: LeadListResult["counts"] }) {
  const tab = (label: string, count: number, target: Pick<LeadFilters, "status" | "callback">) => ({ label, count, filters: { ...filters, ...target } })
  const [first, ...others] = LEAD_STATUSES.map(({ value, label }) => tab(label, counts[value], { status: value, callback: false }))
  // Hẹn gọi lại đứng ngay sau Mới: hai tab đó là việc phải gọi, các tab sau là kết quả.
  const tabs = [tab("Tất cả", counts.all, { status: null, callback: false }), first, tab("Hẹn gọi lại", counts.callback, { status: null, callback: true }), ...others]
  return (
    <div className="mt-5">
      <FilterPills label="Lọc theo trạng thái">
        {tabs.map((tab) => (
          <FilterPill
            key={tab.label}
            href={leadListHref(basePath, tab.filters)}
            current={leadTabSlug(tab.filters) === leadTabSlug(filters)}
            label={tab.label}
            count={tab.count}
          />
        ))}
      </FilterPills>
    </div>
  )
}

export function LeadFilterForm({
  basePath,
  filters,
  options,
}: {
  basePath: string
  filters: LeadFilters
  options: { courses: string[]; sources: string[] }
}) {
  const { status, callback } = filters
  const cleared: LeadFilters = { ...EMPTY_LEAD_FILTERS, status, callback }
  const tab = leadTabSlug(filters)
  return (
    <form
      // Ô nhập giữ giá trị riêng: đổi bộ lọc bằng link (Xoá bộ lọc, "2 lần gửi") thì dựng lại form cho khớp.
      key={leadFiltersToParams({ ...filters, status: null, callback: false }).toString()}
      role="search"
      action={basePath}
      className="mt-3 flex flex-wrap items-center gap-2.5"
    >
      {tab ? <input type="hidden" name={LEAD_PARAMS.status} value={tab} /> : null}
      <SearchInput name={LEAD_PARAMS.q} label="Tìm theo tên hoặc SĐT" defaultValue={filters.q} />
      <FilterSelect name={LEAD_PARAMS.course} label="Khoá quan tâm" all="Mọi khoá" value={filters.course} options={options.courses} />
      <MoreFilters inUse={hasFoldedFilters(filters)}>
        <FilterSelect name={LEAD_PARAMS.source} label="Nguồn" all="Mọi nguồn" value={filters.source} options={options.sources} />
        <FilterDate name={LEAD_PARAMS.from} label="Nhận từ ngày" value={filters.from} />
        <FilterDate name={LEAD_PARAMS.to} label="Đến ngày" value={filters.to} />
      </MoreFilters>
      <Button type="submit" variant="outline">
        Lọc
      </Button>
      {hasExtraFilters(filters) ? (
        <Link href={leadListHref(basePath, cleared)} className="relative inline-flex min-h-11 items-center rounded-full px-3 font-medium text-ad-a hover:underline">
          Xoá bộ lọc
          <LinkPending />
        </Link>
      ) : null}
    </form>
  )
}

function FilterSelect({ name, label, all, value, options }: { name: string; label: string; all: string; value: string | null; options: string[] }) {
  return (
    <Select name={name} aria-label={label} defaultValue={value ?? ""} className="sm:w-64" selectClassName="h-11 rounded-full pl-4.5">
      <option value="">{all}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </Select>
  )
}

function FilterDate({ name, label, value }: { name: string; label: string; value: string | null }) {
  return (
    <label className="flex items-center gap-2.5 text-sm font-medium text-ad-m max-sm:w-full">
      <span className="max-sm:w-24 max-sm:shrink-0">{label}</span>
      <Input name={name} type="date" defaultValue={value ?? ""} className="h-11 rounded-full px-4.5 sm:w-42" />
    </label>
  )
}

type ListProps = { rows: readonly LeadListRow[]; basePath: string }

/** Bảng, từ 1024px. */
export function LeadTable({ rows, basePath }: ListProps) {
  return (
    <div className="max-lg:hidden">
      <ListTable
        rows={rows}
        href={(row) => editPath(basePath, row.id)}
        empty={null}
        columns={[
          {
            header: "Khách",
            cell: (row) => row.name,
            sub: (row) => (
              <span className="flex flex-wrap items-center gap-x-3">
                <span className="tabular-nums">{row.phone}</span>
                <RepeatNotes row={row} basePath={basePath} />
              </span>
            ),
          },
          { header: "Khoá quan tâm", className: "min-w-36", cell: (row) => row.course ?? <span className="text-ad-m">—</span> },
          // 1024–1279px không đủ chỗ: Nguồn xem ở trang Lead.
          { header: "Nguồn", className: "max-xl:hidden", cell: (row) => row.source },
          { header: "Nhận lúc", cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatAdminDateTime(row.receivedAt)}</span> },
          {
            header: "Trạng thái",
            cell: (row) => (
              <>
                <LeadStatusBadge status={row.status} />
                {/* Thụt vào bằng bề rộng chấm trạng thái, để thẳng với chữ ở dòng trên. */}
                <LeadWait status={row.status} receivedAt={row.receivedAt} className="block pl-4.5" />
                <LeadCallback at={row.callBackAt} className="block pl-4.5" />
              </>
            ),
          },
          { header: "Sheet", cell: (row) => <SheetSyncBadge sync={row.sync} /> },
        ]}
      />
    </div>
  )
}

/** Danh sách dưới 1024px: bấm vào mục để mở, Lead còn phải gọi (Mới, có hẹn) có nút Gọi ngay tại chỗ. */
export function LeadPhoneList({ rows, basePath }: ListProps) {
  return (
    <ul aria-label="Danh sách Lead" className="mt-4 rounded-3xl bg-ad-s px-1 lg:hidden">
      {rows.map((row) => (
        <li key={row.id} className="relative flex items-center gap-3 border-b border-ad-ln px-4 py-4 last:border-0">
          <div className="min-w-0 flex-1 space-y-1">
            <Link
              href={editPath(basePath, row.id)}
              className="block text-[17px] leading-snug font-bold break-words after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-ad-p"
            >
              {row.name}
              <LinkPending />
            </Link>
            <p className="line-clamp-2 text-[15px] leading-snug break-words text-ad-m">{row.course ?? "Chưa chọn khoá"}</p>
            <p className="flex flex-wrap items-center gap-x-2.5">
              <LeadStatusBadge status={row.status} />
              <LeadWait status={row.status} receivedAt={row.receivedAt} />
              <LeadCallback at={row.callBackAt} />
              <RepeatNotes row={row} basePath={basePath} />
              {row.sync.state === "failed" ? (
                <span className="flex items-center gap-1 text-sm text-ad-m">
                  Sheet: <SheetSyncBadge sync={row.sync} />
                </span>
              ) : null}
            </p>
          </div>
          {row.status === "moi" || row.callBackAt ? (
            <LeadCall lead={{ id: row.id, name: row.name, phone: row.phone, status: row.status, callBackAt: row.callBackAt }} className="relative z-10" />
          ) : null}
        </li>
      ))}
    </ul>
  )
}

/** Nhóm theo SĐT (D19): số lần số này đã gửi (bấm để lọc mọi Lead của số đó, nằm trên lớp link phủ cả dòng) và cảnh báo gửi lại. */
function RepeatNotes({ row, basePath }: { row: LeadListRow; basePath: string }) {
  return (
    <>
      {row.phoneCount > 1 ? (
        <Link
          href={leadListHref(basePath, { ...EMPTY_LEAD_FILTERS, q: row.phone })}
          className="relative z-10 inline-flex min-h-6 items-center rounded-sm text-sm font-medium whitespace-nowrap text-ad-a hover:underline max-lg:-my-2.5 max-lg:min-h-11"
        >
          {row.phoneCount} lần gửi
          <LinkPending />
        </Link>
      ) : null}
      {row.recentDuplicate ? <DuplicateBadge /> : null}
    </>
  )
}

export function LeadPagination({ basePath, filters, result }: { basePath: string; filters: LeadFilters; result: LeadListResult }) {
  if (result.pageCount <= 1) return null
  const { page, pageCount } = result
  return (
    <nav aria-label="Phân trang" className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-1.5 text-ad-m">
      <span>
        Trang {page}/{pageCount} · {result.total} Lead
      </span>
      <span className="flex gap-2.5">
        {page > 1 ? <PageLink href={leadListHref(basePath, filters, page - 1)}>← Trang trước</PageLink> : null}
        {page < pageCount ? <PageLink href={leadListHref(basePath, filters, page + 1)}>Trang sau →</PageLink> : null}
      </span>
    </nav>
  )
}

function PageLink({ href, children }: { href: string; children: string }) {
  return (
    <Button asChild variant="outline" className="relative">
      <Link href={href}>
        {children}
        <LinkPending />
      </Link>
    </Button>
  )
}
