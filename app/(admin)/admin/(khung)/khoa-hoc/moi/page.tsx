import { randomUUID } from "node:crypto"

import type { Metadata } from "next"

import { CourseForm } from "@/components/admin/course-form"
import { requirePermission } from "@/lib/admin/auth"
import { newEditState } from "@/lib/admin/edit-state"
import { courseFormOptions } from "@/lib/admin/entities/course"
import { adminToday } from "@/lib/admin/format"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Thêm khoá học" }

/** Khoá mới: cấp id ngay, lần Lưu nháp / Xuất bản đầu dùng id này rồi chuyển sang /admin/khoa-hoc/<id>. */
export default async function NewCoursePage() {
  await requirePermission("content.edit")
  const options = await courseFormOptions(getContentDb())
  return <CourseForm isNew state={newEditState(randomUUID())} options={options} referencedCohorts={{}} today={adminToday()} />
}
