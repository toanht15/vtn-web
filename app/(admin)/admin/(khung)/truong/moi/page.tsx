import { randomUUID } from "node:crypto"

import { redirect } from "next/navigation"

import { requireAdminUser } from "@/lib/admin/auth"
import { ADMIN_SECTIONS, newItemPath } from "@/lib/admin/paths"

/** Thêm trường: cấp id rồi mở form trống ngay ở trang sửa của id đó (vì sao: `newItemPath`). */
export default async function NewUniversityPage() {
  await requireAdminUser()
  redirect(newItemPath(ADMIN_SECTIONS.universities, randomUUID()))
}
