import { randomUUID } from "node:crypto"

import type { Metadata } from "next"

import { ReviewForm } from "@/components/admin/review-form"
import { requirePermission } from "@/lib/admin/auth"
import { newEditState } from "@/lib/admin/edit-state"
import { courseCohortOptions } from "@/lib/admin/entities/journal"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Thêm cảm nhận học viên" }

export default async function NewReviewPage() {
  await requirePermission("content.edit")
  const options = await courseCohortOptions(getContentDb())
  return <ReviewForm isNew state={newEditState(randomUUID())} options={options} />
}
