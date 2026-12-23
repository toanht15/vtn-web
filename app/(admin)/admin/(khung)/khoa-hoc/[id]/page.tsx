import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { CourseForm } from "@/components/admin/course-form"
import { requirePermission } from "@/lib/admin/auth"
import { isNewItem, loadEditState } from "@/lib/admin/edit-state"
import { courseEntity, courseFormOptions, referencedCohorts } from "@/lib/admin/entities/course"
import { adminToday } from "@/lib/admin/format"
import { mediaThumbs } from "@/lib/admin/media"
import { isNewItemUrl, type NewItemSearch } from "@/lib/admin/paths"
import { getContentDb } from "@/lib/db/server"

type Props = { params: Promise<{ id: string }>; searchParams: Promise<NewItemSearch> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: isNewItemUrl(await searchParams) ? "Thêm khoá học" : "Sửa khoá học" }
}

export default async function EditCoursePage({ params, searchParams }: Props) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()
  const [state, options, refs] = await Promise.all([loadEditState(db, courseEntity, id), courseFormOptions(db), referencedCohorts(db, id)])
  const isNew = isNewItem(state, await searchParams)
  if (!state.published && !state.draft && !isNew) notFound()
  const live = state.published
  const liveImage = live?.image ? ((await mediaThumbs(db, [live.image.mediaId], 640)).get(live.image.mediaId) ?? "") : (live?.imagePath ?? "")
  return <CourseForm liveImage={liveImage} state={state} isNew={isNew} options={options} referencedCohorts={Object.fromEntries(refs)} today={adminToday()} />
}
