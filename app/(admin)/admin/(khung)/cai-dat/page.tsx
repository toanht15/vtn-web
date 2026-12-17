import type { Metadata } from "next"

import { LastEditCell, ListHeader, ListTable, StatusTabs } from "@/components/admin/list-page"
import { StatusBadge } from "@/components/admin/status-badge"
import { requirePermission } from "@/lib/admin/auth"
import { listRows } from "@/lib/admin/edit-state"
import { listLegalDocuments } from "@/lib/admin/entities/legal-document"
import { LEGAL_DOCUMENT_TYPE, type LegalDocumentData } from "@/lib/admin/entities/legal-document-schema"
import { readSettingsSections } from "@/lib/admin/entities/site-settings"
import { SETTINGS_SECTIONS } from "@/lib/admin/entities/site-settings-schema"
import { ADMIN_SECTIONS, editPath } from "@/lib/admin/paths"
import { can } from "@/lib/admin/permissions"
import { filterList, statusFilter } from "@/lib/admin/status"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Cài đặt site" }

type SearchParams = Promise<{ "trang-thai"?: string; q?: string }>

type Extra = { name: string; where: string; detail: string; order: number }

// Màn Cài đặt site (#169): bốn mục cố định (Thông tin công ty, Mạng xã hội, FAQ, Huy hiệu đối tác) và — chỉ với
// Quản trị viên (`legal.edit`) — hai trang Pháp lý. Không Thêm / Xoá; giữ thứ tự cố định thay vì "sửa gần nhất".
export default async function SettingsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requirePermission("content.edit")
  const params = await searchParams
  const filter = statusFilter(params["trang-thai"])
  const query = typeof params.q === "string" ? params.q : ""
  const db = getContentDb()
  const legalAllowed = can(user.role, "legal.edit")
  const [sections, legal] = await Promise.all([readSettingsSections(db), legalAllowed ? listLegalDocuments(db) : []])

  const { company, social, faq, partners } = SETTINGS_SECTIONS
  const settingsRows = await Promise.all([
    listRows(db, company.type, sections.company ? [{ id: company.id, data: sections.company, extra: row(company.label, "Footer mọi trang, Liên hệ", sections.company.hotline, 0) }] : []),
    listRows(db, social.type, [{ id: social.id, data: sections.social, extra: row(social.label, "Footer, Liên hệ, Giới thiệu", `${sections.social.links.length} mạng`, 1) }]),
    listRows(db, faq.type, [{ id: faq.id, data: sections.faq, extra: row(faq.label, "/lien-he", `${sections.faq.items.length} câu`, 2) }]),
    listRows(db, partners.type, [
      { id: partners.id, data: sections.partners, extra: row(partners.label, "Chưa hiện trên site", `${sections.partners.badges.length} huy hiệu`, 3) },
    ]),
  ])
  const legalRows = await listRows<LegalDocumentData, Extra>(
    db,
    LEGAL_DOCUMENT_TYPE,
    legal.map((doc, index) => ({
      id: doc.id,
      data: doc.data,
      extra: row(doc.data.title, `/${doc.data.slug}`, `Cập nhật ${doc.updatedAt.split("-").reverse().join("/")}`, 10 + index),
    })),
  )
  type Row = (typeof legalRows)[number]
  const all = ([...settingsRows.flat(), ...legalRows] as unknown as Row[])
    .filter((item) => item.extra !== null)
    .sort((a, b) => a.extra!.order - b.extra!.order)
  const { rows, counts } = filterList(all, { filter, query, name: (item) => item.extra?.name ?? "" })

  return (
    <div className="mx-auto max-w-6xl pb-12">
      <ListHeader
        title="Cài đặt site"
        hint={
          legalAllowed
            ? "Thông tin liên hệ, mạng xã hội, câu hỏi thường gặp và trang Pháp lý. Sửa xong bấm Xuất bản thì khách mới thấy."
            : "Thông tin liên hệ, mạng xã hội, câu hỏi thường gặp. Sửa xong bấm Xuất bản thì khách mới thấy. Trang Pháp lý chỉ Quản trị viên sửa."
        }
      />
      <StatusTabs basePath={ADMIN_SECTIONS.settings} active={filter} counts={counts} query={query} />
      <ListTable
        rows={rows}
        href={(item) => editPath(ADMIN_SECTIONS.settings, item.id)}
        empty={query ? `Không có mục nào khớp “${query}”.` : `Chưa có mục nào ở trạng thái ${filter.label}.`}
        columns={[
          { header: "Mục", cell: (item) => item.extra?.name },
          { header: "Hiện ở", cell: (item) => item.extra?.where },
          { header: "Nội dung", cell: (item) => item.extra?.detail },
          { header: "Trạng thái", cell: (item) => <StatusBadge status={item.status} /> },
          { header: "Sửa lần cuối", cell: (item) => <LastEditCell edit={item.lastEdit} /> },
        ]}
      />
    </div>
  )
}

function row(name: string, where: string, detail: string, order: number): Extra {
  return { name, where, detail, order }
}
