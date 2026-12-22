import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { ReviewForm } from "@/components/admin/review-form"
import { requirePermission } from "@/lib/admin/auth"
import { isNewItem, loadEditState } from "@/lib/admin/edit-state"
import { courseCohortOptions } from "@/lib/admin/entities/journal"
import { reviewEntity } from "@/lib/admin/entities/review"
import { isNewItemUrl, type NewItemSearch } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<NewItemSearch> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: isNewItemUrl(await searchParams) ? "Thêm cảm nhận học viên" : "Sửa cảm nhận học viên" }
}

export default async function EditReviewPage({ params, searchParams }: Props) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()
  const [state, options] = await Promise.all([loadEditState(db, reviewEntity, id), courseCohortOptions(db)])
  const isNew = isNewItem(state, await searchParams)
  if (!state.published && !state.draft && !isNew) notFound()
  return <ReviewForm state={state} isNew={isNew} options={options} />
}
