import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { DuplicateBadge, LeadStatusBadge, SheetSyncBadge } from "@/components/admin/lead-badges"
import { LeadNoteForm, LeadSheetRetryButton, LeadStatusForm } from "@/components/admin/lead-forms"
import { requirePermission } from "@/lib/admin/auth"
import { formatAdminDateTime } from "@/lib/admin/format"
import { formatCsvDateTime } from "@/lib/admin/lead-csv"
import { EMPTY_LEAD_FILTERS, leadListHref } from "@/lib/admin/lead-filters"
import { getLead, LEAD_DUPLICATE_WINDOW_HOURS, type LeadSheetSync } from "@/lib/admin/leads"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"
import { leadSheetConfigFromEnv } from "@/lib/lead-sheet"

// Trang một Lead (#171): dữ liệu khách gửi + bằng chứng đồng ý (D22), xử lý (trạng thái, ghi chú), bản chép
// Google Sheet, các lần gửi khác cùng SĐT (D19), Lịch sử. Tên Lead không đặt vào <title> (lịch sử trình duyệt).

export const metadata: Metadata = { title: "Lead" }

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-xl border border-neutral-200 bg-white p-6">
      <h2 className="mb-4 text-base font-black text-vtn-ink">{title}</h2>
      {children}
    </section>
  )
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-neutral-500">{label}</dt>
      <dd className="mt-0.5 break-words text-sm text-vtn-ink">{children ?? <span className="text-neutral-500">—</span>}</dd>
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
  await requirePermission("leads.manage", editPath(ADMIN_SECTIONS.leads, id))
  const lead = await getLead(getContentDb(), id)
  if (!lead) notFound()
  const sheetConfigured = Boolean(leadSheetConfigFromEnv())
  const lastError = lead.sync.state === "failed" || lead.sync.state === "pending" ? lead.sync.lastError : null

  return (
    <div className="mx-auto max-w-4xl pb-12">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
        <Link href={ADMIN_SECTIONS.leads} className="hover:text-vtn-primary hover:underline">
          Lead
        </Link>
        <span aria-hidden> / </span>
        <span className="text-vtn-ink">{lead.name}</span>
      </nav>
      <header className="mt-2 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-black text-vtn-ink">{lead.name}</h1>
        <LeadStatusBadge status={lead.status} />
      </header>

      {lead.recentDuplicate ? (
        <div role="note" className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-vtn-accent/40 bg-vtn-accent/5 px-4 py-3 text-sm text-vtn-ink">
          <DuplicateBadge />
          <span>
            Số {lead.phone} đã gửi một Lead khác chưa tới {LEAD_DUPLICATE_WINDOW_HOURS} giờ trước lần này. Xem bên dưới trước khi gọi để không
            gọi trùng.
          </span>
        </div>
      ) : null}

      <div className="space-y-6">
        <Card title="Thông tin khách gửi">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Item label="Họ tên">{lead.name}</Item>
            <Item label="Số điện thoại">
              <a href={`tel:${lead.phone}`} className="font-medium text-vtn-primary hover:underline">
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
          <dl className="mt-4 grid gap-4 border-t border-neutral-100 pt-4 sm:grid-cols-2">
            <Item label="Phiên bản Chính sách bảo mật khách đã thấy">{lead.policyVersion}</Item>
            <Item label="Dòng đồng ý hiện ra lúc">{formatCsvDateTime(lead.consentShownAt)}</Item>
          </dl>
        </Card>

        <Card title="Xử lý">
          <div className="grid gap-8 md:grid-cols-[1fr_2fr]">
            <LeadStatusForm key={lead.status} leadId={lead.id} status={lead.status} />
            <LeadNoteForm key={lead.note} leadId={lead.id} note={lead.note} />
          </div>
        </Card>

        <Card title="Chép sang Google Sheet">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl space-y-1 text-sm text-neutral-700">
              <p className="flex items-center gap-2">
                <span className="text-xs font-medium text-neutral-500">Trạng thái:</span>
                <SheetSyncBadge sync={lead.sync} />
              </p>
              <p>{syncDescription(lead.sync, sheetConfigured)}</p>
              {lastError ? <p className="text-xs text-neutral-500">Lỗi gần nhất: {lastError}</p> : null}
            </div>
            {lead.sync.state === "failed" ? <LeadSheetRetryButton leadId={lead.id} /> : null}
          </div>
        </Card>

        <Card title={`Cùng số điện thoại (${lead.samePhone.length})`}>
          {lead.samePhone.length ? (
            <>
              <ul className="divide-y divide-neutral-100 text-sm">
                {lead.samePhone.map((other) => (
                  <li key={other.id} className="flex flex-wrap items-center gap-3 py-2">
                    <Link href={editPath(ADMIN_SECTIONS.leads, other.id)} className="min-h-9 content-center font-medium text-vtn-primary hover:underline">
                      {formatAdminDateTime(other.receivedAt)} · {other.name}
                    </Link>
                    <span className="text-neutral-600">{other.source}</span>
                    <LeadStatusBadge status={other.status} />
                  </li>
                ))}
              </ul>
              <Link
                href={leadListHref(ADMIN_SECTIONS.leads, { ...EMPTY_LEAD_FILTERS, q: lead.phone })}
                className="mt-3 inline-block text-sm font-medium text-vtn-primary hover:underline"
              >
                Xem trong danh sách
              </Link>
            </>
          ) : (
            <p className="text-sm text-neutral-600">Số này mới gửi một lần.</p>
          )}
        </Card>

        <Card title="Lịch sử">
          {lead.history.length ? (
            <ol className="space-y-3 text-sm">
              {lead.history.map((entry) => (
                <li key={entry.id} className="border-l-2 border-neutral-200 pl-3">
                  <p className="text-xs text-neutral-500">
                    {entry.actorName} · {formatAdminDateTime(entry.at)}
                  </p>
                  <p className="whitespace-pre-line text-vtn-ink">{entry.summary}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-neutral-600">Chưa ai xử lý Lead này.</p>
          )}
        </Card>
      </div>
    </div>
  )
}
