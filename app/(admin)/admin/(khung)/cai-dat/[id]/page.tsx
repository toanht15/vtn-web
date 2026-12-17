import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { LegalDocumentForm } from "@/components/admin/legal-document-form"
import { CompanyInfoForm, FaqsForm, PartnerBadgesForm, SocialLinksForm } from "@/components/admin/site-settings-forms"
import { requirePermission } from "@/lib/admin/auth"
import { loadEditState } from "@/lib/admin/edit-state"
import { legalDocumentEntity, legalDocumentUpdatedAt } from "@/lib/admin/entities/legal-document"
import { companyInfoEntity, faqsEntity, partnerBadgesEntity, socialLinksEntity } from "@/lib/admin/entities/site-settings"
import { SETTINGS_SECTIONS } from "@/lib/admin/entities/site-settings-schema"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Sửa cài đặt site" }

// Trang sửa một mục của Cài đặt site (#169): id cố định của bốn mục (`SETTINGS_SECTIONS`), hoặc id một trang Pháp lý
// (`legal_documents.id`) — trang Pháp lý chỉ Quản trị viên (`legal.edit`; Biên tập viên về Tổng quan kèm thông báo).
export default async function EditSettingsPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()
  const { company, social, faq, partners } = SETTINGS_SECTIONS

  if (id === company.id) {
    const state = await loadEditState(db, companyInfoEntity, id)
    return state.published ? <CompanyInfoForm state={state} /> : notFound()
  }
  if (id === social.id) return <SocialLinksForm state={await loadEditState(db, socialLinksEntity, id)} />
  if (id === faq.id) return <FaqsForm state={await loadEditState(db, faqsEntity, id)} />
  if (id === partners.id) return <PartnerBadgesForm state={await loadEditState(db, partnerBadgesEntity, id)} />

  const updatedAt = await legalDocumentUpdatedAt(db, id)
  if (!updatedAt) notFound()
  await requirePermission("legal.edit")
  return <LegalDocumentForm state={await loadEditState(db, legalDocumentEntity, id)} updatedAt={updatedAt} />
}
