import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { BlogPostForm } from "@/components/admin/blog-post-form"
import { requirePermission } from "@/lib/admin/auth"
import { isNewItem, loadEditState } from "@/lib/admin/edit-state"
import { blogCategoryOptions, blogPostEntity } from "@/lib/admin/entities/blog-post"
import { imageCover, liveCoverUrl } from "@/lib/admin/entities/cover"
import { adminToday } from "@/lib/admin/format"
import { isNewItemUrl, type NewItemSearch } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<NewItemSearch> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: isNewItemUrl(await searchParams) ? "Thêm bài viết" : "Sửa bài viết" }
}

export default async function EditBlogPostPage({ params, searchParams }: Props) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()
  const [state, categories] = await Promise.all([loadEditState(db, blogPostEntity, id), blogCategoryOptions(db)])
  const isNew = isNewItem(state, await searchParams)
  if (!state.published && !state.draft && !isNew) notFound()
  const liveImage = await liveCoverUrl(db, state.published && imageCover(state.published))
  return <BlogPostForm liveImage={liveImage} state={state} isNew={isNew} categories={categories} today={adminToday()} />
}
