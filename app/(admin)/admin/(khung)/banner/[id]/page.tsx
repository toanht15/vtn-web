import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"

import { CareerBannerForm } from "@/components/admin/career-banner-form"
import { HeadbannerForm } from "@/components/admin/headbanner-form"
import { requirePermission } from "@/lib/admin/auth"
import { loadEditState } from "@/lib/admin/edit-state"
import { careerBannerEntity } from "@/lib/admin/entities/career-banner"
import { headbannerEntity } from "@/lib/admin/entities/headbanner"
import { getContentDb } from "@/lib/db/server"

export const metadata: Metadata = { title: "Sửa banner" }

// Trang sửa một banner (#168): id là của Headbanner một trang (`headbanner_pages.id`) hoặc của Banner nghề
// nghiệp (`career_banners.id`). Cả hai chỉ sửa được, không thêm / xoá — mục phải có trên site.
export default async function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()

  const headbanner = await loadEditState(db, headbannerEntity, id)
  if (headbanner.published) return <HeadbannerForm state={headbanner} page={headbanner.published.page} />

  const career = await loadEditState(db, careerBannerEntity, id)
  if (career.published) return <CareerBannerForm state={career} />

  notFound()
}
