import type { Metadata } from "next"

import { OverviewCallbacks, OverviewLeads } from "@/components/admin/overview-leads"
import { OverviewShortcuts } from "@/components/admin/overview-shortcuts"
import { OverviewLink, OverviewList, OverviewRow } from "@/components/admin/overview-tile"
import { OverviewTrend } from "@/components/admin/overview-trend"
import { PageHeader } from "@/components/admin/page-header"
import { StatusBadge } from "@/components/admin/status-badge"
import { requireAdminUser } from "@/lib/admin/auth"
import { URGENT_DAYS } from "@/lib/admin/course-cohort-label"
import { adminToday, formatAdminDate, formatAdminDateTime } from "@/lib/admin/format"
import { dayLabel, leadTrend, trendStart } from "@/lib/admin/lead-trend"
import { closingCohorts, DEADLINE_WINDOW_DAYS, dueCallbacks, leadCountsByDay, pendingDrafts, waitingLeads } from "@/lib/admin/overview"
import { ADMIN_SECTIONS } from "@/lib/admin/paths"
import { can } from "@/lib/admin/permissions"
import { getContentDb } from "@/lib/db/server"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Tổng quan" }

// Tổng quan (#172, plan §7.1): mở ra biết ngay việc cần làm. Hẹn gọi lại và Lead chờ gọi đứng đầu (cả trên điện thoại), rồi Lead 30
// ngày, lối tắt, đợt sắp hết hạn đăng ký, nháp đang dở. Mỗi khối chỉ hiện (và chỉ được đọc) khi người dùng có quyền vào
// khu tương ứng.
export default async function AdminHomePage({ searchParams }: { searchParams: Promise<{ "khong-du-quyen"?: string }> }) {
  const user = await requireAdminUser()
  // requirePermission() đưa người thiếu quyền về đây (lib/admin/auth.ts).
  const forbidden = Boolean((await searchParams)["khong-du-quyen"])
  const db = getContentDb()
  const today = adminToday()
  const showLeads = can(user.role, "leads.manage")
  const showContent = can(user.role, "content.edit")
  const [leads, callbacks, countsByDay, drafts, cohorts] = await Promise.all([
    showLeads ? waitingLeads(db) : null,
    showLeads ? dueCallbacks(db) : null,
    showLeads ? leadCountsByDay(db, trendStart(today)) : null,
    showContent ? pendingDrafts(db) : null,
    showContent ? closingCohorts(db, today) : null,
  ])

  return (
    <div className="mx-auto max-w-310 space-y-5">
      <PageHeader title="Tổng quan" hint={`Chào ${user.name}. ${dayLabel(today, today)}`} />
      {forbidden ? (
        <p role="alert" className="rounded-2xl border border-ad-red/40 bg-ad-red/5 px-5 py-3.5 font-medium text-ad-red">
          Bạn không có quyền vào khu đó. Liên hệ Quản trị viên nếu bạn cần.
        </p>
      ) : null}

      {/* Không có quyền Lead thì hàng này chỉ còn ba lối tắt, trải hết bề ngang. */}
      <div className={cn("grid gap-5", leads && "xl:grid-cols-[1.58fr_1fr]")}>
        {leads ? (
          <div className="flex min-w-0 flex-col gap-5">
            {callbacks?.count ? <OverviewCallbacks callbacks={callbacks} /> : null}
            <OverviewLeads leads={leads} />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col gap-5">
          {countsByDay ? <OverviewTrend trend={leadTrend(countsByDay, today)} /> : null}
          {showContent ? <OverviewShortcuts /> : null}
        </div>
      </div>

      {drafts && cohorts ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <OverviewList
            title="Đợt sắp hết hạn đăng ký"
            count={cohorts.length}
            hint={`Trong ${DEADLINE_WINDOW_DAYS} ngày tới, như đếm ngược trên site.`}
            empty={`Không có đợt nào hết hạn đăng ký trong ${DEADLINE_WINDOW_DAYS} ngày tới.`}
            more={<OverviewLink href={ADMIN_SECTIONS.courses}>Xem mọi khoá học</OverviewLink>}
          >
            {cohorts.map((cohort) => (
              <OverviewRow
                key={cohort.courseId}
                href={cohort.href}
                title={cohort.courseTitle}
                sub={`${cohort.code}, hạn ${formatAdminDate(cohort.deadline, today)}`}
                side={
                  <span className={cn("font-bold", cohort.daysLeft <= URGENT_DAYS && "text-ad-red")}>
                    {cohort.daysLeft === 0 ? "Hết hạn hôm nay" : `Còn ${cohort.daysLeft} ngày`}
                  </span>
                }
              />
            ))}
          </OverviewList>

          <OverviewList
            title="Nháp đang dở"
            count={drafts.count}
            hint="Đã lưu nhưng chưa Xuất bản, khách chưa thấy."
            empty="Không có nháp nào đang dở."
            more={
              drafts.count > drafts.latest.length ? (
                <p className="py-2 text-sm text-ad-m">Còn {drafts.count - drafts.latest.length} nháp lưu trước đó, xem ở màn của từng khu.</p>
              ) : null
            }
          >
            {drafts.latest.map((draft) => (
              <OverviewRow
                key={draft.id}
                href={draft.href}
                title={draft.label}
                sub={`${draft.typeLabel} · ${draft.savedBy ?? "Người dùng đã xoá"} lưu ${formatAdminDateTime(draft.savedAt)}`}
                side={<StatusBadge status={draft.status} />}
              />
            ))}
          </OverviewList>
        </div>
      ) : null}
    </div>
  )
}
