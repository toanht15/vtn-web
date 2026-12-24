import { CheckCheck } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { formatWait } from "@/lib/admin/format"
import { formatCallback } from "@/lib/admin/lead-callback"
import { EMPTY_LEAD_FILTERS, leadListHref } from "@/lib/admin/lead-filters"
import type { DueCallbacks, WaitingLeads } from "@/lib/admin/overview"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"
import { DEFAULT_LEAD_STATUS } from "@/lib/lead-status"
import { cn } from "@/lib/utils"

import { type CallableLead, LeadCall } from "./lead-call"
import { LinkPending } from "./link-pending"
import { OverviewLink, OverviewTile } from "./overview-tile"

const WAITING_HREF = leadListHref(ADMIN_SECTIONS.leads, { ...EMPTY_LEAD_FILTERS, status: DEFAULT_LEAD_STATUS })
const CALLBACK_HREF = leadListHref(ADMIN_SECTIONS.leads, { ...EMPTY_LEAD_FILTERS, callback: true })

/** Ô "Lead chờ gọi": việc đầu tiên trong ngày. Chờ lâu nhất đứng đầu; gọi xong (đổi trạng thái) thì Lead rời danh sách. */
export function OverviewLeads({ leads: { count, oldest } }: { leads: WaitingLeads }) {
  const rest = count - oldest.length
  return (
    <OverviewTile label="Lead mới chờ gọi" className="flex-1">
      {count ? (
        <>
          <header className="flex items-center gap-4.5 pb-4 sm:pb-5">
            <p aria-hidden className="text-[64px] leading-none font-black tracking-tight text-ad-a sm:text-[72px]">
              {count}
            </p>
            <div>
              <h2 className="text-[22px] leading-tight font-black">
                <span className="sr-only">{count} </span>
                Lead chờ gọi
              </h2>
              <p className="mt-0.5 text-ad-m">Lâu nhất: {formatWait(oldest[0].receivedAt).text}</p>
            </div>
          </header>
          <ul>
            {oldest.map((lead, index) => {
              const wait = formatWait(lead.receivedAt)
              return (
                <LeadRow key={lead.id} lead={{ ...lead, callBackAt: null }} primary={index === 0} urgent={wait.overdue}>
                  <span className="sm:sr-only">Đã chờ </span>
                  {wait.text}
                </LeadRow>
              )
            })}
          </ul>
          <div className="mt-auto -mb-2 pt-2">
            <OverviewLink href={WAITING_HREF}>{rest > 0 ? `Xem ${rest} Lead còn lại` : "Xem mọi Lead mới"}</OverviewLink>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <span aria-hidden className="mb-4 grid size-16 place-items-center rounded-full bg-ad-soft text-ad-a">
            <CheckCheck className="size-8" />
          </span>
          <h2 className="text-[22px] leading-tight font-black">Không còn Lead nào chờ gọi</h2>
          <p className="mt-1 mb-2 text-ad-m">Khách gửi thông tin trên site thì hiện ngay ở đây.</p>
          <OverviewLink href={ADMIN_SECTIONS.leads}>Xem mọi Lead</OverviewLink>
        </div>
      )}
    </OverviewTile>
  )
}

/** Ô "Hẹn gọi lại hôm nay", chỉ hiện khi có hẹn. Đứng trên Lead mới: đây là giờ đã hứa với khách. */
export function OverviewCallbacks({ callbacks: { count, soonest } }: { callbacks: DueCallbacks }) {
  const rest = count - soonest.length
  const now = new Date()
  return (
    <OverviewTile label="Hẹn gọi lại hôm nay">
      <h2 className="flex items-baseline justify-between gap-4 pb-3 text-xl font-black">
        Hẹn gọi lại hôm nay
        <span className="text-base font-medium text-ad-m tabular-nums">{count}</span>
      </h2>
      <ul>
        {soonest.map((lead, index) => {
          const overdue = lead.callBackAt <= now
          return (
            <LeadRow key={lead.id} lead={lead} primary={index === 0} urgent={overdue}>
              {overdue ? "Tới hẹn" : "Hẹn"} {formatCallback(lead.callBackAt, now)}
            </LeadRow>
          )
        })}
      </ul>
      <div className="mt-auto -mb-2 pt-2">
        <OverviewLink href={CALLBACK_HREF}>{rest > 0 ? `Xem ${rest} Lead còn lại` : "Xem mọi lịch hẹn"}</OverviewLink>
      </div>
    </OverviewTile>
  )
}

/** Một Lead cần gọi. `children`: chờ bao lâu hoặc hẹn lúc nào. */
function LeadRow({ lead, primary, urgent, children }: { lead: CallableLead & { course: string | null }; primary: boolean; urgent: boolean; children: ReactNode }) {
  return (
    // `flex-wrap`: bấm Gọi trên máy tính thì nút đổi thành số và các nút kết quả, xuống dòng dưới khi không đủ chỗ.
    <li className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 border-t border-ad-ln py-2">
      <Link
        href={editPath(ADMIN_SECTIONS.leads, lead.id)}
        className="relative -ml-3 min-w-0 flex-1 basis-40 items-center justify-between gap-4 rounded-2xl px-3 py-1.5 transition-colors duration-150 hover:bg-ad-s2 sm:flex sm:basis-72"
      >
        <span className="block min-w-0 wrap-anywhere">
          <span className="block text-base leading-snug font-bold">{lead.name}</span>
          <span className="block text-sm text-ad-m">{lead.course ?? "Chưa chọn khoá học"}</span>
        </span>
        <span className={cn("block shrink-0 text-sm font-medium", urgent ? "text-ad-red" : "text-ad-m")}>{children}</span>
        <LinkPending />
      </Link>
      <LeadCall
        lead={{ id: lead.id, name: lead.name, phone: lead.phone, status: lead.status, callBackAt: lead.callBackAt }}
        primary={primary}
        className="max-lg:h-13 max-lg:px-6 max-lg:text-base"
      />
    </li>
  )
}
