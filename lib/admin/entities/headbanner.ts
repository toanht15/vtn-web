import { asc, eq } from "drizzle-orm"

import type { EntityDefinition, FieldErrors } from "@/lib/admin-kit/publishing/types"
import { HEADBANNER_PAGES, slideColumns, toSlideValues } from "@/lib/db/banner-entities"
import { headbannerPages, headbannerSlides } from "@/lib/db/schema"

import { MEDIA_USAGE_FK, setMediaUsages } from "../media-usages"
import type { DbOrTx, DbTx } from "../publishing-store"
import { bannerMediaId } from "./banner-image"
import { constraintErrors } from "./db-errors"
import {
  HEADBANNER_TYPE,
  type HeadbannerData,
  headbannerDraftSchema,
  headbannerLabel,
  headbannerPublishSchema,
} from "./headbanner-schema"

// Headbanner của một trang (#168): một mục = một dòng `headbanner_pages` (id cố định của trang) + các slide
// của trang trong `headbanner_slides`. Trang có Headbanner là danh sách cố định (migration 0009), nên không có
// Thêm / Xoá: chỉ sửa và Xuất bản. Xuất bản thay cả danh sách slide (thứ tự = `position`).

const IMAGE_GONE = { slides: "Một ảnh vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác." }

/** Tên trường của một ảnh trong `media_usages`: "slides.0.image", "slides.0.mobileImage". */
const slideImageField = (index: number, field: "image" | "mobileImage") => `slides.${index}.${field}`

export const headbannerEntity: EntityDefinition<HeadbannerData, DbOrTx> = {
  type: HEADBANNER_TYPE,
  draftSchema: headbannerDraftSchema,
  publishSchema: headbannerPublishSchema,
  label: (data) => headbannerLabel(data.page),
  async readPublished(db, id) {
    const [page] = await db.select().from(headbannerPages).where(eq(headbannerPages.id, id))
    if (!page) return null
    const slides = await db
      .select()
      .from(headbannerSlides)
      .where(eq(headbannerSlides.page, page.page))
      .orderBy(asc(headbannerSlides.position))
    return { page: page.page, title: page.title, slides: slides.map(toSlideValues) }
  },
  async writePublished(db, id, data, before) {
    if (!before) throw new Error(`Headbanner ${id}: trang không có trong headbanner_pages`)
    await db.update(headbannerPages).set({ title: data.title }).where(eq(headbannerPages.id, id))
    await db.delete(headbannerSlides).where(eq(headbannerSlides.page, before.page))
    if (data.slides.length) {
      await db.insert(headbannerSlides).values(data.slides.map((slide, index) => slideColumns(before.page, slide, index)))
    }
    await setMediaUsages(
      db as DbTx,
      HEADBANNER_TYPE,
      id,
      Object.fromEntries(
        data.slides.flatMap((slide, index) => [
          [slideImageField(index, "image"), bannerMediaId(slide.image)],
          [slideImageField(index, "mobileImage"), bannerMediaId(slide.mobileImage)],
        ]),
      ),
    )
  },
  checkPublish: (data, before): FieldErrors | null => {
    if (!before) return { "": "Không tìm thấy Headbanner của trang này. Tải lại trang." }
    return before.page !== data.page ? { page: "Không đổi được trang của Headbanner." } : null
  },
  dbErrorToFields: constraintErrors({
      [MEDIA_USAGE_FK]: IMAGE_GONE,
      headbanner_slides_image_media_id_media_id_fk: IMAGE_GONE,
      headbanner_slides_mobile_image_media_id_media_id_fk: IMAGE_GONE,
      headbanner_slides_page_slug_unique: { slides: "Hai slide trùng nhau. Tải lại trang rồi thử lại." },
  }),
}

/** Nhãn trường ảnh trong `media_usages` (màn Thư viện ảnh): "slides.0.mobileImage" → "Slide 1 · Ảnh điện thoại". */
export function headbannerImageFieldLabel(field: string): string {
  const match = /^slides\.(\d+)\.(image|mobileImage)$/.exec(field)
  if (!match) return field
  return `Slide ${Number(match[1]) + 1} · ${match[2] === "image" ? "Ảnh máy tính" : "Ảnh điện thoại"}`
}

/** Mọi trang có Headbanner, theo thứ tự HEADBANNER_PAGES, cho màn danh sách Banner. */
export async function listPublishedHeadbanners(db: DbOrTx) {
  const pages = await db.select().from(headbannerPages)
  const slides = await db.select({ page: headbannerSlides.page }).from(headbannerSlides)
  return HEADBANNER_PAGES.flatMap((info) => {
    const row = pages.find((page) => page.page === info.page)
    if (!row) return []
    return [{ id: row.id, info, slideCount: slides.filter((slide) => slide.page === info.page).length }]
  })
}
