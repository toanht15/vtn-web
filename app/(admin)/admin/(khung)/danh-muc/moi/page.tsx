import { randomUUID } from "node:crypto"

import { redirect } from "next/navigation"

import { requireAdminUser } from "@/lib/admin/auth"
import { ADMIN_SECTIONS, newItemPath } from "@/lib/admin/paths"

/** Thêm danh mục: cấp id rồi mở form trống ngay ở trang sửa của id đó (vì sao: `newItemPath`). */
export default async function NewCategoryPage() {
  await requireAdminUser()
  redirect(newItemPath(ADMIN_SECTIONS.categories, randomUUID()))
}
