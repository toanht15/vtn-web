import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { CategoryForm } from "@/components/admin/category-form"
import { requireAdminUser } from "@/lib/admin/auth"
import { isNewItem, loadEditState } from "@/lib/admin/edit-state"
import { categoryEntity } from "@/lib/admin/entities/category"
import { isNewItemUrl, type NewItemSearch } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<NewItemSearch> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: isNewItemUrl(await searchParams) ? "Thêm danh mục" : "Sửa danh mục" }
}

export default async function EditCategoryPage({ params, searchParams }: Props) {
  await requireAdminUser()
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const state = await loadEditState(getContentDb(), categoryEntity, id)
  const isNew = isNewItem(state, await searchParams)
  if (!state.published && !state.draft && !isNew) notFound()
  return <CategoryForm state={state} isNew={isNew} />
}
