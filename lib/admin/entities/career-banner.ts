import { eq } from "drizzle-orm"

import type { EntityDefinition } from "@/lib/admin-kit/publishing/types"
import { careerColumns, toCareerValues } from "@/lib/db/banner-entities"
import { careerBanners } from "@/lib/db/schema"

import { MEDIA_USAGE_FK, setMediaUsages } from "../media-usages"
import type { DbOrTx, DbTx } from "../publishing-store"
import { bannerMediaId } from "./banner-image"
import {
  CAREER_BANNER_LABEL,
  CAREER_BANNER_TYPE,
  type CareerBannerData,
  careerBannerDraftSchema,
  careerBannerPublishSchema,
} from "./career-banner-schema"
import { constraintErrors } from "./db-errors"

// Banner nghề nghiệp (HOME-07, #168): một mục = dòng `career_banners` có `placement = 'home'` (chỗ đặt duy nhất).
// Không Thêm / Xoá: chỉ sửa và Xuất bản.

export const CAREER_PLACEMENT = "home"

export const careerBannerEntity: EntityDefinition<CareerBannerData, DbOrTx> = {
  type: CAREER_BANNER_TYPE,
  draftSchema: careerBannerDraftSchema,
  publishSchema: careerBannerPublishSchema,
  label: () => CAREER_BANNER_LABEL,
  async readPublished(db, id) {
    const [row] = await db.select().from(careerBanners).where(eq(careerBanners.id, id))
    return row ? toCareerValues(row) : null
  },
  async writePublished(db, id, data, before) {
    if (!before) throw new Error(`Banner nghề nghiệp ${id}: không có trong career_banners`)
    await db.update(careerBanners).set(careerColumns(data)).where(eq(careerBanners.id, id))
    await setMediaUsages(db as DbTx, CAREER_BANNER_TYPE, id, {
      image: bannerMediaId(data.image),
      mobileImage: bannerMediaId(data.mobileImage),
    })
  },
  checkPublish: (_data, before) => (before ? null : { "": "Không tìm thấy Banner nghề nghiệp. Tải lại trang." }),
  dbErrorToFields: constraintErrors({
      [MEDIA_USAGE_FK]: { image: "Một ảnh vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác." },
      career_banners_image_media_id_media_id_fk: { image: "Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác." },
      career_banners_mobile_image_media_id_media_id_fk: { mobileImage: "Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác." },
  }),
}

/** Banner nghề nghiệp ở trang chủ (màn danh sách Banner); null nếu DB chưa có. */
export async function getCareerBannerRow(db: DbOrTx) {
  const [row] = await db.select().from(careerBanners).where(eq(careerBanners.placement, CAREER_PLACEMENT))
  return row ? { id: row.id, data: toCareerValues(row) } : null
}
