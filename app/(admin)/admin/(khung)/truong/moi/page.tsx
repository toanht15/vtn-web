import { randomUUID } from "node:crypto"

import type { Metadata } from "next"

import { UniversityForm } from "@/components/admin/university-form"
import { requireAdminUser } from "@/lib/admin/auth"
import { newEditState } from "@/lib/admin/edit-state"

export const metadata: Metadata = { title: "Thêm trường" }

/** Mục mới: cấp id ngay, lần Lưu nháp / Xuất bản đầu dùng id này rồi chuyển sang /admin/truong/<id>. */
export default async function NewUniversityPage() {
  await requireAdminUser()
  return (
    <UniversityForm
      isNew
      state={newEditState(randomUUID())}
    />
  )
}
