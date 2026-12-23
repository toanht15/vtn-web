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

import { bannerImageUrls } from "../image-urls"

export const metadata: Metadata = { title: "Sửa banner" }

/** Ô "Khách đang thấy" cắt banner dẹt vào khung cao nên cần biến thể rộng hơn ảnh nhỏ của danh sách. */
const LIVE_IMAGE_WIDTH = 960

// Trang sửa một banner (#168): id là của Headbanner một trang (`headbanner_pages.id`) hoặc của Banner nghề
// nghiệp (`career_banners.id`). Cả hai chỉ sửa được, không thêm / xoá — mục phải có trên site.
export default async function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.edit")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const db = getContentDb()

  const headbanner = await loadEditState(db, headbannerEntity, id)
  if (headbanner.published) {
    const [liveImage] = await bannerImageUrls(db, [headbanner.published.slides[0]?.image], LIVE_IMAGE_WIDTH)
    return <HeadbannerForm state={headbanner} page={headbanner.published.page} liveImage={liveImage} />
  }

  const career = await loadEditState(db, careerBannerEntity, id)
  if (career.published) {
    const [liveImage] = await bannerImageUrls(db, [career.published.image], LIVE_IMAGE_WIDTH)
    return <CareerBannerForm state={career} liveImage={liveImage} />
  }

  notFound()
}
