// Danh mục và Trường như các loại mục của Nháp / Xuất bản: tên loại mục (`entity_type` trong drafts /
// revisions / audit_log), cách đổi dữ liệu form thành cột bảng typed — dùng chung cho Xuất bản
// (lib/admin/entities/*) và Xem trước (`RowOverlay`, lib/db/draft-overlay.ts). Site không import khu admin,
// nên phần dùng chung nằm ở đây.
import { draftBoolean, draftLines, draftText, type RowOverlay } from "./draft-overlay"
import type * as s from "./schema"

export const CATEGORY_ENTITY = "category"
export const UNIVERSITY_ENTITY = "university"

/** Dữ liệu form của Danh mục (CategoryData ở lib/admin/entities/category-schema.ts). */
export type CategoryValues = { slug: string; label: string; shortLabel: string; listed: boolean }
/** Dữ liệu form của Trường (UniversityData). */
export type UniversityValues = { slug: string; fullName: string; shortName: string }

/** Cột bảng `categories` từ dữ liệu form. Tên ngắn bỏ trống → NULL (thanh danh mục dùng Tên danh mục). */
export const categoryColumns = (data: CategoryValues) => ({
  slug: data.slug,
  label: data.label,
  shortLabel: data.shortLabel || null,
  listed: data.listed,
})

export const universityColumns = (data: UniversityValues) => ({
  slug: data.slug,
  fullName: data.fullName,
  shortName: data.shortName,
})

type CategoryRow = typeof s.categories.$inferSelect
type UniversityRow = typeof s.universities.$inferSelect

export const categoryOverlay: RowOverlay<CategoryRow> = {
  entityType: CATEGORY_ENTITY,
  toRow(data, current) {
    const slug = draftText(data.slug, current?.slug)
    const label = draftText(data.label, current?.label)
    if (!slug || !label) return null
    return categoryColumns({
      slug,
      label,
      shortLabel: draftLines(data.shortLabel, current?.shortLabel ?? ""),
      listed: draftBoolean(data.listed, current?.listed ?? true),
    })
  },
}

export const universityOverlay: RowOverlay<UniversityRow> = {
  entityType: UNIVERSITY_ENTITY,
  toRow(data, current) {
    const slug = draftText(data.slug, current?.slug)
    const fullName = draftText(data.fullName, current?.fullName)
    const shortName = draftLines(data.shortName, "") || current?.shortName || fullName
    if (!slug || !fullName || !shortName) return null
    return universityColumns({ slug, fullName, shortName })
  },
}
