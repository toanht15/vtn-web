import { randomUUID } from "node:crypto"

import type { Metadata } from "next"

import { JournalForm } from "@/components/admin/journal-form"
import { requirePermission } from "@/lib/admin/auth"
import { newEditState } from "@/lib/admin/edit-state"
import { courseCohortOptions } from "@/lib/admin/entities/journal"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Thêm nhật ký lớp học" }

/** Nhật ký mới: cấp id ngay, lần Lưu nháp / Xuất bản đầu dùng id này rồi chuyển sang /admin/lop-hoc-thuc-te/<id>. */
export default async function NewJournalPage() {
  await requirePermission("content.edit")
  const options = await courseCohortOptions(getContentDb())
  return <JournalForm isNew state={newEditState(randomUUID())} options={options} />
}
