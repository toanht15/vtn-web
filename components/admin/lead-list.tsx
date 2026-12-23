import { Download, Search } from "lucide-react"
import Link from "next/link"

import { Button } from "@/lib/admin-kit/ui/button"
import { Input } from "@/lib/admin-kit/ui/input"
import { Select } from "@/lib/admin-kit/ui/select"
import { hasExtraFilters, LEAD_PARAMS, type LeadFilters, leadFiltersToParams, leadListHref } from "@/lib/admin/lead-filters"
import type { LeadListResult } from "@/lib/admin/leads"
import { LEAD_STATUSES, leadStatusSlug } from "@/lib/lead-status"
import { cn } from "@/lib/utils"

import { FilterPill, FilterPills } from "./list-page"

// Màn danh sách Lead (#171), server component, theo mẫu docs/admin-ui.md §3: hàng tab trạng thái kèm số lượng,
// bộ lọc riêng của khu (khoá học, nguồn, khoảng ngày) cạnh ô tìm, phân trang ở server. Mọi bộ lọc nằm trên
// query string (lib/admin/lead-filters.ts) nên link Xuất CSV luôn mang đúng bộ lọc đang xem.

export function LeadStatusTabs({ basePath, filters, counts }: { basePath: string; filters: LeadFilters; counts: LeadListResult["counts"] }) {
  const tabs = [{ value: null, label: "Tất cả", count: counts.all }, ...LEAD_STATUSES.map((s) => ({ value: s.value, label: s.label, count: counts[s.value] }))]
  return (
    <div className="mt-5">
      <FilterPills label="Lọc theo trạng thái">
        {tabs.map((tab) => (
          <FilterPill
            key={tab.value ?? "tat-ca"}
            href={leadListHref(basePath, { ...filters, status: tab.value })}
            current={tab.value === filters.status}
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
    <form role="search" action={basePath} className="mt-4 grid gap-3 rounded-3xl bg-ad-s p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.5fr_1.5fr_1fr_1fr]">
      {filters.status ? <input type="hidden" name={LEAD_PARAMS.status} value={leadStatusSlug(filters.status)} /> : null}
      <label className="space-y-1 text-sm font-medium text-ad-m">
        <span>Tìm theo tên hoặc SĐT</span>
        <span className="relative block">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ad-m" />
          <Input name={LEAD_PARAMS.q} type="search" defaultValue={filters.q} placeholder="vd Nguyễn An, 0901…" className="h-10 bg-ad-s pl-9" />
        </span>
      </label>
      <label className="space-y-1 text-sm font-medium text-ad-m">
        <span>Khoá quan tâm</span>
        <Select name={LEAD_PARAMS.course} defaultValue={filters.course ?? ""}>
          <option value="">Mọi khoá</option>
          {options.courses.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </Select>
      </label>
      <label className="space-y-1 text-sm font-medium text-ad-m">
        <span>Nguồn</span>
        <Select name={LEAD_PARAMS.source} defaultValue={filters.source ?? ""}>
          <option value="">Mọi nguồn</option>
          {options.sources.map((source) => (
            <option key={source} value={source}>
              {source}
            </option>
          ))}
        </Select>
      </label>
      <label className="space-y-1 text-sm font-medium text-ad-m">
        <span>Nhận từ ngày</span>
        <Input name={LEAD_PARAMS.from} type="date" defaultValue={filters.from ?? ""} className="h-10 bg-ad-s" />
      </label>
      <label className="space-y-1 text-sm font-medium text-ad-m">
        <span>Đến ngày</span>
        <Input name={LEAD_PARAMS.to} type="date" defaultValue={filters.to ?? ""} className="h-10 bg-ad-s" />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-5">
        <Button type="submit">Lọc</Button>
        {hasExtraFilters(filters) ? (
          <Link href={leadListHref(basePath, { ...filters, course: null, source: null, from: null, to: null, q: "" })} className="text-sm font-medium text-ad-a hover:underline">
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
    <nav aria-label="Phân trang" className="mt-4 flex items-center justify-between gap-4 text-sm text-ad-m">
      <span>
        Trang {page}/{pageCount} · {result.total} Lead
      </span>
      <span className="flex gap-2">
        {page > 1 ? (
          <Link href={leadListHref(basePath, filters, page - 1)} className={cn(link, "border border-ad-in bg-ad-s text-ad-t hover:bg-ad-s2")}>
            ← Trang trước
          </Link>
        ) : null}
        {page < pageCount ? (
          <Link href={leadListHref(basePath, filters, page + 1)} className={cn(link, "border border-ad-in bg-ad-s text-ad-t hover:bg-ad-s2")}>
            Trang sau →
          </Link>
        ) : null}
      </span>
    </nav>
  )
}
