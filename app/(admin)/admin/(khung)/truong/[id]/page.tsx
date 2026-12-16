import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { UniversityForm } from "@/components/admin/university-form"
import { requireAdminUser } from "@/lib/admin/auth"
import { loadEditState } from "@/lib/admin/edit-state"
import { universityEntity } from "@/lib/admin/entities/university"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Sửa trường" }

export default async function EditUniversityPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminUser()
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const state = await loadEditState(getContentDb(), universityEntity, id)
  if (!state.published && !state.draft) notFound()
  return <UniversityForm state={state} isNew={false} />
}
