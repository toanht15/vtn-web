import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { JournalForm } from "@/components/admin/journal-form"
import { requirePermission } from "@/lib/admin/auth"
import { isNewItem, loadEditState } from "@/lib/admin/edit-state"
import { liveCoverUrl } from "@/lib/admin/entities/cover"
import { courseCohortOptions, journalEntity } from "@/lib/admin/entities/journal"
import { isNewItemUrl, type NewItemSearch } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<NewItemSearch> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: isNewItemUrl(await searchParams) ? "Thêm nhật ký lớp học" : "Sửa nhật ký lớp học" }
}

export default async function EditJournalPage({ params, searchParams }: Props) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()
  const [state, options] = await Promise.all([loadEditState(db, journalEntity, id), courseCohortOptions(db)])
  const isNew = isNewItem(state, await searchParams)
  if (!state.published && !state.draft && !isNew) notFound()
  const liveImage = await liveCoverUrl(db, state.published?.photos[0])
  return <JournalForm liveImage={liveImage} state={state} isNew={isNew} options={options} />
}
