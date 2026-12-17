import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { JournalForm } from "@/components/admin/journal-form"
import { requirePermission } from "@/lib/admin/auth"
import { loadEditState } from "@/lib/admin/edit-state"
import { courseCohortOptions, journalEntity } from "@/lib/admin/entities/journal"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Sửa nhật ký lớp học" }

export default async function EditJournalPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()
  const [state, options] = await Promise.all([loadEditState(db, journalEntity, id), courseCohortOptions(db)])
  if (!state.published && !state.draft) notFound()
  return <JournalForm state={state} isNew={false} options={options} />
}
