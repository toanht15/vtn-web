import { randomUUID } from "node:crypto"

import type { Metadata } from "next"

import { CategoryForm } from "@/components/admin/category-form"
import { requireAdminUser } from "@/lib/admin/auth"
import { newEditState } from "@/lib/admin/edit-state"

export const metadata: Metadata = { title: "Thêm danh mục" }

/** Mục mới: cấp id ngay, lần Lưu nháp / Xuất bản đầu dùng id này rồi chuyển sang /admin/danh-muc/<id>. */
export default async function NewCategoryPage() {
  await requireAdminUser()
  return (
    <CategoryForm
      isNew
      state={newEditState(randomUUID())}
    />
  )
}
