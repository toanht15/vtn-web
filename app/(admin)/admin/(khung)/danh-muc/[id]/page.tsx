import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { CategoryForm } from "@/components/admin/category-form"
import { requireAdminUser } from "@/lib/admin/auth"
import { loadEditState } from "@/lib/admin/edit-state"
import { categoryEntity } from "@/lib/admin/entities/category"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Sửa danh mục" }

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminUser()
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const state = await loadEditState(getContentDb(), categoryEntity, id)
  if (!state.published && !state.draft) notFound()
  return <CategoryForm state={state} isNew={false} />
}
