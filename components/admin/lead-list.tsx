import { Download, Search } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { hasExtraFilters, LEAD_PARAMS, type LeadFilters, leadFiltersToParams, leadListHref } from "@/lib/admin/lead-filters"
import type { LeadListResult } from "@/lib/admin/leads"
import { LEAD_STATUSES, leadStatusSlug } from "@/lib/lead-status"
import { cn } from "@/lib/utils"

// Màn danh sách Lead (#171), server component, theo mẫu docs/admin-ui.md §3: hàng tab trạng thái kèm số lượng,
// bộ lọc riêng của khu (khoá học, nguồn, khoảng ngày) cạnh ô tìm, phân trang ở server. Mọi bộ lọc nằm trên
// query string (lib/admin/lead-filters.ts) nên link Xuất CSV luôn mang đúng bộ lọc đang xem.

const SELECT =
  "h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-vtn-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vtn-primary"

export function LeadStatusTabs({ basePath, filters, counts }: { basePath: string; filters: LeadFilters; counts: LeadListResult["counts"] }) {
  const tabs = [{ value: null, label: "Tất cả", count: counts.all }, ...LEAD_STATUSES.map((s) => ({ value: s.value, label: s.label, count: counts[s.value] }))]
  return (
    <nav aria-label="Lọc theo trạng thái" className="-mb-px mt-6 flex gap-6 overflow-x-auto border-b border-neutral-200">
      {tabs.map((tab) => {
        const current = tab.value === filters.status
        return (
          <Link
            key={tab.value ?? "tat-ca"}
            href={leadListHref(basePath, { ...filters, status: tab.value })}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-1.5 whitespace-nowrap border-b-2 text-sm font-medium",
              current ? "border-vtn-primary text-vtn-primary" : "border-transparent text-neutral-600 hover:text-vtn-ink",
            )}
          >
            {tab.label}
            <span className="text-xs text-neutral-500">· {tab.count}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export function LeadFilterForm({
  basePath,
  exportPath,
  filters,
  options,
}: {
  basePath: string
  exportPath: string
  filters: LeadFilters
  options: { courses: string[]; sources: string[] }
}) {
  const exportQs = leadFiltersToParams(filters).toString()
  return (
    <form role="search" action={basePath} className="mt-4 grid gap-3 rounded-xl border border-neutral-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.5fr_1.5fr_1fr_1fr]">
      {filters.status ? <input type="hidden" name={LEAD_PARAMS.status} value={leadStatusSlug(filters.status)} /> : null}
      <label className="space-y-1 text-xs font-medium text-neutral-600">
        <span>Tìm theo tên hoặc SĐT</span>
        <span className="relative block">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500" />
          <Input name={LEAD_PARAMS.q} type="search" defaultValue={filters.q} placeholder="vd Nguyễn An, 0901…" className="h-10 bg-white pl-9" />
        </span>
      </label>
      <label className="space-y-1 text-xs font-medium text-neutral-600">
        <span>Khoá quan tâm</span>
        <select name={LEAD_PARAMS.course} defaultValue={filters.course ?? ""} className={SELECT}>
          <option value="">Mọi khoá</option>
          {options.courses.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1 text-xs font-medium text-neutral-600">
        <span>Nguồn</span>
        <select name={LEAD_PARAMS.source} defaultValue={filters.source ?? ""} className={SELECT}>
          <option value="">Mọi nguồn</option>
          {options.sources.map((source) => (
            <option key={source} value={source}>
              {source}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1 text-xs font-medium text-neutral-600">
        <span>Nhận từ ngày</span>
        <Input name={LEAD_PARAMS.from} type="date" defaultValue={filters.from ?? ""} className="h-10 bg-white" />
      </label>
      <label className="space-y-1 text-xs font-medium text-neutral-600">
        <span>Đến ngày</span>
        <Input name={LEAD_PARAMS.to} type="date" defaultValue={filters.to ?? ""} className="h-10 bg-white" />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-5">
        <Button type="submit">Lọc</Button>
        {hasExtraFilters(filters) ? (
          <Link href={leadListHref(basePath, { ...filters, course: null, source: null, from: null, to: null, q: "" })} className="text-sm font-medium text-vtn-primary hover:underline">
            Xoá bộ lọc
          </Link>
        ) : null}
        <Button asChild variant="outline" className="ml-auto">
          <a href={exportQs ? `${exportPath}?${exportQs}` : exportPath} download>
            <Download aria-hidden className="size-4" />
            Xuất CSV
          </a>
        </Button>
      </div>
    </form>
  )
}

export function LeadPagination({ basePath, filters, result }: { basePath: string; filters: LeadFilters; result: LeadListResult }) {
  if (result.pageCount <= 1) return null
  const { page, pageCount } = result
  const link = "inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium"
  return (
    <nav aria-label="Phân trang" className="mt-4 flex items-center justify-between gap-4 text-sm text-neutral-600">
      <span>
        Trang {page}/{pageCount} · {result.total} Lead
      </span>
      <span className="flex gap-2">
        {page > 1 ? (
          <Link href={leadListHref(basePath, filters, page - 1)} className={cn(link, "border border-neutral-300 bg-white text-vtn-ink hover:bg-neutral-100")}>
            ← Trang trước
          </Link>
        ) : null}
        {page < pageCount ? (
          <Link href={leadListHref(basePath, filters, page + 1)} className={cn(link, "border border-neutral-300 bg-white text-vtn-ink hover:bg-neutral-100")}>
            Trang sau →
          </Link>
        ) : null}
      </span>
    </nav>
  )
}
