import { ArrowRight } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { DuplicateBadge, LeadCallback, LeadStatusBadge, SheetSyncBadge } from "@/components/admin/lead-badges"
import { LeadCall, LeadStatusPicker } from "@/components/admin/lead-call"
import { LeadCallbackActions } from "@/components/admin/lead-callback-card"
import { LeadNoteForm, LeadSheetRetryButton } from "@/components/admin/lead-forms"
import { LinkPending } from "@/components/admin/link-pending"
import { BackLink, PageTitle } from "@/components/admin/page-header"
import { Button } from "@/lib/admin-kit/ui/button"
import { requirePermission } from "@/lib/admin/auth"
import { formatAdminDateTime, formatWait } from "@/lib/admin/format"
import { formatCsvDateTime } from "@/lib/admin/lead-csv"
import { EMPTY_LEAD_FILTERS, leadListHref } from "@/lib/admin/lead-filters"
import { getLead, LEAD_DUPLICATE_WINDOW_HOURS, type LeadSheetSync, nextWaitingLead } from "@/lib/admin/leads"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"
import { leadSheetConfigFromEnv } from "@/lib/lead-sheet"
import { cn } from "@/lib/utils"

// Trang một Lead (#171): dữ liệu khách gửi + bằng chứng đồng ý (D22), xử lý (trạng thái, ghi chú), bản chép
// Google Sheet, các lần gửi khác cùng SĐT (D19), Lịch sử. Tên Lead không đặt vào <title> (lịch sử trình duyệt).

export const metadata: Metadata = { title: "Lead" }

const CARD_CLASS = "rounded-3xl bg-ad-s p-5 sm:p-7.5"

function Card({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className={cn(CARD_CLASS, className)}>
      <h2 className="mb-4 text-[19px] font-black">{title}</h2>
      {children}
    </section>
  )
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-ad-m">{label}</dt>
      <dd className="mt-0.5 break-words font-medium">{children ?? <span className="text-ad-m">—</span>}</dd>
    </div>
  )
}

function syncDescription(sync: LeadSheetSync, sheetConfigured: boolean): string {
  switch (sync.state) {
    case "done":
      return sync.at ? `Đã chép sang Google Sheet lúc ${formatAdminDateTime(sync.at)}.` : "Đã chép sang Google Sheet."
    case "pending":
      if (!sheetConfigured) return "Chưa bật chép sang Google Sheet trên máy chủ này. Lead sẽ được chép khi bật."
      return sync.attempts > 0
        ? `Đang chờ thử lại (đã thử ${sync.attempts} lần). Máy chủ tự thử lại, không cần làm gì.`
        : "Đang chờ chép — thường xong trong vài giây."
    case "failed":
      return `Chép không được sau ${sync.attempts} lần thử. Kiểm tra Google Sheet / Apps Script rồi bấm Gửi lại.`
    case "none":
      return "Lead này không có việc chép sang Sheet."
  }
}

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requirePermission("leads.manage")
  const db = getContentDb()
  const lead = await getLead(db, id)
  if (!lead) notFound()
  const next = await nextWaitingLead(db, lead.id)
  const sheetConfigured = Boolean(leadSheetConfigFromEnv())
  const lastError = lead.sync.state === "failed" || lead.sync.state === "pending" ? lead.sync.lastError : null

  const wait = formatWait(lead.receivedAt)
  const callable = { id: lead.id, name: lead.name, phone: lead.phone, status: lead.status, callBackAt: lead.callBackAt }

  return (
    <div className="mx-auto max-w-310">
      <div className="px-1.5">
        <BackLink href={ADMIN_SECTIONS.leads}>Lead</BackLink>
      </div>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
          <PageTitle className="min-w-0">{lead.name}</PageTitle>
          <LeadStatusBadge status={lead.status} />
        </div>
        {next ? (
          <Button asChild variant="outline" className="relative max-w-full shrink">
            <Link href={editPath(ADMIN_SECTIONS.leads, next.id)}>
              <span className="truncate">Lead tiếp: {next.name}</span>
              <ArrowRight aria-hidden />
              <LinkPending />
            </Link>
          </Button>
        ) : null}
      </header>

      {lead.recentDuplicate ? (
        <div role="note" className="mb-5 flex flex-wrap items-center gap-3 rounded-3xl border border-ad-red/40 bg-ad-s px-5 py-4 text-ad-t">
          <DuplicateBadge />
          <span>
            Số {lead.phone} đã gửi một Lead khác chưa tới {LEAD_DUPLICATE_WINDOW_HOURS} giờ trước lần này. Xem bên dưới trước khi gọi để không
            gọi trùng.
          </span>
        </div>
      ) : null}

      {/* Từ 1280px là hai cột; hẹp hơn, cột phải tan ra (`contents`) nên Trạng thái và Ghi chú đứng ngay sau ô Gọi, riêng ô
          Google Sheet, ít khi cần, xuống cuối. Hàng hai là `1fr` để cột phải cao hơn cũng không kéo giãn hàng của ô Gọi. */}
      <div className="flex flex-col gap-5 xl:grid xl:grid-cols-[minmax(0,1fr)_432px] xl:grid-rows-[auto_1fr] xl:items-start">
        <section aria-label="Gọi khách" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-3xl bg-ad-s px-5 py-6 sm:px-7.5">
          <div>
            <p className="text-[28px] leading-tight font-black tabular-nums lg:text-[34px]">{lead.phone}</p>
            {lead.status === "moi" ? (
              <p className={cn("mt-1 font-medium", wait.overdue ? "text-ad-red" : "text-ad-m")}>Đã chờ {wait.text}, chưa ai gọi</p>
            ) : (
              <p className="mt-1 text-ad-m">Nhận lúc {formatAdminDateTime(lead.receivedAt)}</p>
            )}
          </div>
          <LeadCall lead={callable} primary large className="max-sm:w-full" />
        </section>

        <div className="contents xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:block xl:space-y-5">
          <Card title="Trạng thái">
            <LeadStatusPicker lead={callable} />
          </Card>

          <Card title="Hẹn gọi lại">
            <p className="mb-3">
              {lead.callBackAt ? <LeadCallback at={lead.callBackAt} className="text-base font-bold" /> : <span className="text-ad-m">Chưa hẹn. Tới ngày hẹn, Lead hiện lại ở Tổng quan.</span>}
            </p>
            <LeadCallbackActions lead={callable} />
          </Card>

          <div className={CARD_CLASS}>
            <LeadNoteForm key={`${lead.id}:${lead.note}`} leadId={lead.id} note={lead.note} />
          </div>

          <Card title="Chép sang Google Sheet" className="max-xl:order-last">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-xl space-y-1 text-sm text-ad-t">
                <p className="flex items-center gap-2">
                  <span className="text-sm text-ad-m">Trạng thái:</span>
                  <SheetSyncBadge sync={lead.sync} />
                </p>
                <p>{syncDescription(lead.sync, sheetConfigured)}</p>
                {lastError ? <p className="text-sm text-ad-m">Lỗi gần nhất: {lastError}</p> : null}
              </div>
              {lead.sync.state === "failed" ? <LeadSheetRetryButton leadId={lead.id} /> : null}
            </div>
          </Card>
        </div>

        <div className="space-y-5 xl:col-start-1 xl:row-start-2">
          <Card title="Thông tin khách gửi">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Item label="Họ tên">{lead.name}</Item>
              <Item label="Số điện thoại">
                <a href={`tel:${lead.phone}`} className="font-medium text-ad-a hover:underline">
                  {lead.phone}
                </a>
              </Item>
              <Item label="Ngày sinh">{lead.birthday}</Item>
              <Item label="Giới tính">{lead.gender}</Item>
              <Item label="Email">{lead.email}</Item>
              <Item label="Khoá quan tâm">{lead.course}</Item>
              <Item label="Nguồn">{lead.source}</Item>
              <Item label="Nhận lúc">{formatCsvDateTime(lead.receivedAt)}</Item>
            </dl>
            <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-ad-ln pt-5 sm:grid-cols-2">
              <Item label="Phiên bản Chính sách bảo mật khách đã thấy">{lead.policyVersion}</Item>
              <Item label="Dòng đồng ý hiện ra lúc">{formatCsvDateTime(lead.consentShownAt)}</Item>
            </dl>
          </Card>

          <Card title={`Cùng số điện thoại (${lead.samePhone.length})`}>
            {lead.samePhone.length ? (
              <>
                <ul className="-mt-2 divide-y divide-ad-ln">
                  {lead.samePhone.map((other) => (
                    <li key={other.id} className="flex flex-wrap items-center gap-x-3 py-1">
                      <Link href={editPath(ADMIN_SECTIONS.leads, other.id)} className="relative min-h-11 content-center rounded-lg font-medium text-ad-a hover:underline">
                        {formatAdminDateTime(other.receivedAt)} · {other.name}
                        <LinkPending />
                      </Link>
                      <span className="text-sm text-ad-m">{other.source}</span>
                      <LeadStatusBadge status={other.status} />
                    </li>
                  ))}
                </ul>
                <Link
                  href={leadListHref(ADMIN_SECTIONS.leads, { ...EMPTY_LEAD_FILTERS, q: lead.phone })}
                  className="relative -mb-2.5 inline-flex min-h-11 items-center rounded-lg font-medium text-ad-a hover:underline"
                >
                  Xem trong danh sách
                  <LinkPending />
                </Link>
              </>
            ) : (
              <p className="text-ad-m">Số này mới gửi một lần.</p>
            )}
          </Card>

          <Card title="Lịch sử">
            {lead.history.length ? (
              <ol className="space-y-3.5">
                {lead.history.map((entry) => (
                  <li key={entry.id} className="border-l-2 border-ad-ln pl-3">
                    <p className="text-sm text-ad-m">
                      {entry.actorName} · {formatAdminDateTime(entry.at)}
                    </p>
                    <p className="whitespace-pre-line break-words font-medium">{entry.summary}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-ad-m">Chưa ai xử lý Lead này.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
