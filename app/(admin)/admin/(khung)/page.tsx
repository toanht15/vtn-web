import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"

import { StatusBadge } from "@/components/admin/status-badge"
import { requireAdminUser } from "@/lib/admin/auth"
import { adminToday, formatAdminDate, formatAdminDateTime } from "@/lib/admin/format"
import { EMPTY_LEAD_FILTERS, leadListHref } from "@/lib/admin/lead-filters"
import { closingCohorts, DEADLINE_WINDOW_DAYS, newLeadsSummary, pendingDrafts } from "@/lib/admin/overview"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"
import { can } from "@/lib/admin/permissions"
import { roleLabel } from "@/lib/admin/roles"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Tổng quan" }

// Tổng quan (#172, plan §7.1): ba khối — Lead mới, nháp đang dở, đợt sắp hết hạn đăng ký — mỗi khối chỉ hiện
// (và chỉ được đọc) khi người dùng có quyền vào khu tương ứng.
export default async function AdminHomePage({ searchParams }: { searchParams: Promise<{ "khong-du-quyen"?: string }> }) {
  const user = await requireAdminUser()
  // requirePermission() đưa người thiếu quyền về đây (lib/admin/auth.ts).
  const forbidden = Boolean((await searchParams)["khong-du-quyen"])
  const db = getContentDb()
  const today = adminToday()
  const showLeads = can(user.role, "leads.manage")
  const showContent = can(user.role, "content.edit")
  const [leads, drafts, cohorts] = await Promise.all([
    showLeads ? newLeadsSummary(db) : null,
    showContent ? pendingDrafts(db) : null,
    showContent ? closingCohorts(db, today) : null,
  ])

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <header className="space-y-1">
        <h1 className="text-2xl font-black text-vtn-ink">Tổng quan</h1>
        <p className="text-sm text-neutral-600">
          Xin chào, {user.name} · {roleLabel(user.role)}. Sửa xong bấm Xuất bản thì khách mới thấy.
        </p>
      </header>
      {forbidden ? (
        <p role="alert" className="rounded-lg border border-vtn-accent/40 bg-vtn-accent/5 px-4 py-3 text-sm font-medium text-vtn-accent-ink">
          Bạn không có quyền vào khu đó. Liên hệ Quản trị viên nếu bạn cần.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {leads ? (
          <OverviewBlock
            title="Lead mới"
            count={leads.count}
            hint="Lead ở trạng thái Mới — chưa ai liên hệ."
            more={{ href: leadListHref(ADMIN_SECTIONS.leads, { ...EMPTY_LEAD_FILTERS, status: "moi" }), label: "Xem mọi Lead mới" }}
            empty="Không còn Lead mới nào chờ liên hệ."
          >
            {leads.latest.map((lead) => (
              <OverviewItem
                key={lead.id}
                href={editPath(ADMIN_SECTIONS.leads, lead.id)}
                title={lead.name}
                meta={[lead.course, lead.source, formatAdminDateTime(lead.receivedAt)].filter(Boolean).join(" · ")}
              />
            ))}
          </OverviewBlock>
        ) : null}

        {drafts ? (
          <OverviewBlock title="Nháp đang dở" count={drafts.count} hint="Đã lưu nháp nhưng chưa Xuất bản — khách chưa thấy." empty="Không có nháp nào đang dở.">
            {drafts.latest.map((draft) => (
              <OverviewItem
                key={draft.id}
                href={draft.href}
                title={draft.label}
                badge={<StatusBadge status={draft.status} />}
                meta={[draft.typeLabel, `${draft.savedBy ?? "Người dùng đã xoá"} · ${formatAdminDateTime(draft.savedAt)}`].join(" · ")}
              />
            ))}
          </OverviewBlock>
        ) : null}

        {cohorts ? (
          <OverviewBlock
            title="Đợt sắp hết hạn đăng ký"
            count={cohorts.length}
            hint={`Đợt đang tuyển hết hạn đăng ký trong ${DEADLINE_WINDOW_DAYS} ngày tới, như đếm ngược trên site.`}
            more={{ href: ADMIN_SECTIONS.courses, label: "Xem mọi khoá học" }}
            empty={`Không có đợt nào hết hạn đăng ký trong ${DEADLINE_WINDOW_DAYS} ngày tới.`}
          >
            {cohorts.map((cohort) => (
              <OverviewItem
                key={cohort.courseId}
                href={cohort.href}
                title={cohort.courseTitle}
                meta={
                  <>
                    {cohort.code} · hạn {formatAdminDate(cohort.deadline, today)} ·{" "}
                    <span className="font-medium text-vtn-accent-ink">{cohort.daysLeft === 0 ? "hết hạn hôm nay" : `còn ${cohort.daysLeft} ngày`}</span>
                  </>
                }
              />
            ))}
          </OverviewBlock>
        ) : null}
      </div>
    </div>
  )
}

function OverviewBlock({
  title,
  count,
  hint,
  more,
  empty,
  children,
}: {
  title: string
  count: number
  hint: string
  more?: { href: string; label: string }
  empty: string
  children: ReactNode[]
}) {
  const headingId = `khoi-${title.replace(/\s+/g, "-").toLowerCase()}`
  return (
    <section aria-labelledby={headingId} className="flex flex-col rounded-xl border border-neutral-200 bg-white">
      <header className="flex items-start justify-between gap-4 border-b border-neutral-100 px-5 py-4">
        <div className="space-y-0.5">
          <h2 id={headingId} className="text-base font-bold text-vtn-ink">
            {title}
          </h2>
          <p className="text-xs text-neutral-500">{hint}</p>
        </div>
        <p className="text-3xl font-black leading-none text-vtn-primary" data-testid="overview-count">
          {count}
          <span className="sr-only"> mục</span>
        </p>
      </header>
      {children.length ? (
        <ul className="divide-y divide-neutral-100">{children}</ul>
      ) : (
        <p className="px-5 py-6 text-sm text-neutral-600">{empty}</p>
      )}
      {more ? (
        <Link href={more.href} className="mt-auto border-t border-neutral-100 px-5 py-3 text-sm font-medium text-vtn-primary hover:underline">
          {more.label} →
        </Link>
      ) : null}
    </section>
  )
}

function OverviewItem({ href, title, meta, badge }: { href: string | null; title: string; meta: ReactNode; badge?: ReactNode }) {
  const body = (
    <>
      <span className="flex flex-wrap items-center gap-2 font-medium text-vtn-ink">
        {title}
        {badge}
      </span>
      <span className="block text-xs text-neutral-500">{meta}</span>
    </>
  )
  return (
    <li>
      {href ? (
        <Link href={href} className="block px-5 py-3 text-sm hover:bg-vtn-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-vtn-primary">
          {body}
        </Link>
      ) : (
        <div className="px-5 py-3 text-sm">{body}</div>
      )}
    </li>
  )
}
