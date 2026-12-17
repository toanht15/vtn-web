import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { BlogPostForm } from "@/components/admin/blog-post-form"
import { requirePermission } from "@/lib/admin/auth"
import { loadEditState } from "@/lib/admin/edit-state"
import { blogCategoryOptions, blogPostEntity } from "@/lib/admin/entities/blog-post"
import { adminToday } from "@/lib/admin/format"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Sửa bài viết" }

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()
  const [state, categories] = await Promise.all([loadEditState(db, blogPostEntity, id), blogCategoryOptions(db)])
  if (!state.published && !state.draft) notFound()
  return <BlogPostForm state={state} isNew={false} categories={categories} today={adminToday()} />
}
