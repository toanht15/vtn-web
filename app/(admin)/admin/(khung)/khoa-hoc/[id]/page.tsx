import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { CourseForm } from "@/components/admin/course-form"
import { requirePermission } from "@/lib/admin/auth"
import { loadEditState } from "@/lib/admin/edit-state"
import { courseEntity, courseFormOptions, referencedCohorts } from "@/lib/admin/entities/course"
import { adminToday } from "@/lib/admin/format"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Sửa khoá học" }

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()
  const [state, options, refs] = await Promise.all([loadEditState(db, courseEntity, id), courseFormOptions(db), referencedCohorts(db, id)])
  if (!state.published && !state.draft) notFound()
  return <CourseForm state={state} isNew={false} options={options} referencedCohorts={Object.fromEntries(refs)} today={adminToday()} />
}
