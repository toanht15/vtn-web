import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { UniversityForm } from "@/components/admin/university-form"
import { requireAdminUser } from "@/lib/admin/auth"
import { isNewItem, loadEditState } from "@/lib/admin/edit-state"
import { universityEntity } from "@/lib/admin/entities/university"
import { isNewItemUrl, type NewItemSearch } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<NewItemSearch> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: isNewItemUrl(await searchParams) ? "Thêm trường" : "Sửa trường" }
}

export default async function EditUniversityPage({ params, searchParams }: Props) {
  await requireAdminUser()
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const state = await loadEditState(getContentDb(), universityEntity, id)
  const isNew = isNewItem(state, await searchParams)
  if (!state.published && !state.draft && !isNew) notFound()
  return <UniversityForm state={state} isNew={isNew} />
}
