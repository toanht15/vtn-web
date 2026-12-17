import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { ReviewForm } from "@/components/admin/review-form"
import { requirePermission } from "@/lib/admin/auth"
import { loadEditState } from "@/lib/admin/edit-state"
import { courseCohortOptions } from "@/lib/admin/entities/journal"
import { reviewEntity } from "@/lib/admin/entities/review"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Sửa cảm nhận học viên" }

export default async function EditReviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()
  const [state, options] = await Promise.all([loadEditState(db, reviewEntity, id), courseCohortOptions(db)])
  if (!state.published && !state.draft) notFound()
  return <ReviewForm state={state} isNew={false} options={options} />
}
