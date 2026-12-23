import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { DuplicateBadge, LeadStatusBadge, SheetSyncBadge } from "@/components/admin/lead-badges"
import { LeadCall, LeadStatusPicker } from "@/components/admin/lead-call"
import { LeadNoteForm, LeadSheetRetryButton } from "@/components/admin/lead-forms"
import { BackLink, PageTitle } from "@/components/admin/page-header"
import { requirePermission } from "@/lib/admin/auth"
import { formatAdminDateTime, formatWait } from "@/lib/admin/format"
import { formatCsvDateTime } from "@/lib/admin/lead-csv"
import { EMPTY_LEAD_FILTERS, leadListHref } from "@/lib/admin/lead-filters"
import { getLead, LEAD_DUPLICATE_WINDOW_HOURS, type LeadSheetSync } from "@/lib/admin/leads"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"
import { leadSheetConfigFromEnv } from "@/lib/lead-sheet"
import { cn } from "@/lib/utils"

// Trang một Lead (#171): dữ liệu khách gửi + bằng chứng đồng ý (D22), xử lý (trạng thái, ghi chú), bản chép
// Google Sheet, các lần gửi khác cùng SĐT (D19), Lịch sử. Tên Lead không đặt vào <title> (lịch sử trình duyệt).

export const metadata: Metadata = { title: "Lead" }

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-3xl bg-ad-s p-5 sm:p-7.5">
      <h2 className="mb-4 text-[19px] font-black">{title}</h2>
      {children}
    </section>
  )
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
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
  const lead = await getLead(getContentDb(), id)
  if (!lead) notFound()
  const sheetConfigured = Boolean(leadSheetConfigFromEnv())
  const lastError = lead.sync.state === "failed" || lead.sync.state === "pending" ? lead.sync.lastError : null

  const wait = formatWait(lead.receivedAt)
  const callable = { id: lead.id, name: lead.name, phone: lead.phone, status: lead.status }

  return (
    <div className="mx-auto max-w-4xl">
      <BackLink href={ADMIN_SECTIONS.leads}>Lead</BackLink>
      <header className="mb-5 flex flex-wrap items-center gap-3">
        <PageTitle>{lead.name}</PageTitle>
        <LeadStatusBadge status={lead.status} />
      </header>

      {lead.recentDuplicate ? (
        <div role="note" className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-ad-red/40 bg-ad-red/5 px-4 py-3 text-sm text-ad-t">
          <DuplicateBadge />
          <span>
            Số {lead.phone} đã gửi một Lead khác chưa tới {LEAD_DUPLICATE_WINDOW_HOURS} giờ trước lần này. Xem bên dưới trước khi gọi để không
            gọi trùng.
          </span>
        </div>
      ) : null}

      <div className="space-y-5">
        <section aria-label="Gọi khách" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-3xl bg-ad-s px-5 py-6 sm:px-7.5">
          <div>
            <p className="text-[28px] leading-tight font-black tabular-nums lg:text-[34px]">{lead.phone}</p>
            {lead.status === "moi" ? (
              <p className={cn("mt-1 font-medium", wait.overdue ? "text-ad-red" : "text-ad-m")}>Đã chờ {wait.text}, chưa ai gọi</p>
            ) : null}
          </div>
          <LeadCall lead={callable} primary large />
        </section>

        <Card title="Thông tin khách gửi">
          <dl className="grid gap-4 sm:grid-cols-2">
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
          <dl className="mt-4 grid gap-4 border-t border-ad-ln pt-4 sm:grid-cols-2">
            <Item label="Phiên bản Chính sách bảo mật khách đã thấy">{lead.policyVersion}</Item>
            <Item label="Dòng đồng ý hiện ra lúc">{formatCsvDateTime(lead.consentShownAt)}</Item>
          </dl>
        </Card>

        <Card title="Xử lý">
          <div className="grid gap-8 md:grid-cols-[1fr_2fr]">
            <div>
              <h3 className="mb-2 font-bold">Trạng thái</h3>
              <LeadStatusPicker lead={callable} />
            </div>
            <LeadNoteForm key={lead.note} leadId={lead.id} note={lead.note} />
          </div>
        </Card>

        <Card title="Chép sang Google Sheet">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl space-y-1 text-sm text-ad-t">
              <p className="flex items-center gap-2">
                <span className="text-sm text-ad-m">Trạng thái:</span>
                <SheetSyncBadge sync={lead.sync} />
              </p>
              <p>{syncDescription(lead.sync, sheetConfigured)}</p>
              {lastError ? <p className="text-xs text-ad-m">Lỗi gần nhất: {lastError}</p> : null}
            </div>
            {lead.sync.state === "failed" ? <LeadSheetRetryButton leadId={lead.id} /> : null}
          </div>
        </Card>

        <Card title={`Cùng số điện thoại (${lead.samePhone.length})`}>
          {lead.samePhone.length ? (
            <>
              <ul className="divide-y divide-ad-ln text-sm">
                {lead.samePhone.map((other) => (
                  <li key={other.id} className="flex flex-wrap items-center gap-3 py-2">
                    <Link href={editPath(ADMIN_SECTIONS.leads, other.id)} className="min-h-9 content-center font-medium text-ad-a hover:underline">
                      {formatAdminDateTime(other.receivedAt)} · {other.name}
                    </Link>
                    <span className="text-ad-m">{other.source}</span>
                    <LeadStatusBadge status={other.status} />
                  </li>
                ))}
              </ul>
              <Link
                href={leadListHref(ADMIN_SECTIONS.leads, { ...EMPTY_LEAD_FILTERS, q: lead.phone })}
                className="mt-3 inline-block text-sm font-medium text-ad-a hover:underline"
              >
                Xem trong danh sách
              </Link>
            </>
          ) : (
            <p className="text-sm text-ad-m">Số này mới gửi một lần.</p>
          )}
        </Card>

        <Card title="Lịch sử">
          {lead.history.length ? (
            <ol className="space-y-3 text-sm">
              {lead.history.map((entry) => (
                <li key={entry.id} className="border-l-2 border-ad-ln pl-3">
                  <p className="text-xs text-ad-m">
                    {entry.actorName} · {formatAdminDateTime(entry.at)}
                  </p>
                  <p className="whitespace-pre-line text-ad-t">{entry.summary}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-ad-m">Chưa ai xử lý Lead này.</p>
          )}
        </Card>
      </div>
    </div>
  )
}
