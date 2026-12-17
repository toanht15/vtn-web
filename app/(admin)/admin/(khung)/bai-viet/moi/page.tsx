import { randomUUID } from "node:crypto"

import type { Metadata } from "next"

import { BlogPostForm } from "@/components/admin/blog-post-form"
import { requirePermission } from "@/lib/admin/auth"
import { newEditState } from "@/lib/admin/edit-state"
import { blogCategoryOptions } from "@/lib/admin/entities/blog-post"
import { adminToday } from "@/lib/admin/format"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Thêm bài viết" }

/** Bài mới: cấp id ngay, lần Lưu nháp / Xuất bản đầu dùng id này rồi chuyển sang /admin/bai-viet/<id>. */
export default async function NewBlogPostPage() {
  await requirePermission("content.edit")
  const categories = await blogCategoryOptions(getContentDb())
  return <BlogPostForm isNew state={newEditState(randomUUID())} categories={categories} today={adminToday()} />
}
