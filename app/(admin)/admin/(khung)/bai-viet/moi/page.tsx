import { randomUUID } from "node:crypto"

import { redirect } from "next/navigation"

import { requirePermission } from "@/lib/admin/auth"
import { ADMIN_SECTIONS, newItemPath } from "@/lib/admin/paths"

/** Thêm bài viết: cấp id rồi mở form trống ngay ở trang sửa của id đó (vì sao: `newItemPath`). */
export default async function NewBlogPostPage() {
  await requirePermission("content.edit")
  redirect(newItemPath(ADMIN_SECTIONS.blogPosts, randomUUID()))
}
