import { asc, count, eq, sql } from "drizzle-orm"

import type { EntityDefinition } from "@/lib/admin-kit/publishing/types"
import { coursePath } from "@/lib/course-catalog"
import { categories, courses } from "@/lib/db/schema"

import type { DbOrTx } from "../publishing-store"
import {
  CATEGORY_TYPE,
  type CategoryData,
  categoryDraftSchema,
  categoryPublishSchema,
} from "./category-schema"
import { constraintErrors } from "./db-errors"

// Danh mục: đọc/ghi bảng `categories` cho cơ chế Nháp / Xuất bản. Ràng buộc DB giữ nguyên (#127):
// slug unique + đúng định dạng, `listed`, khoá thuộc danh mục chặn Xoá (FK RESTRICT).

type Row = typeof categories.$inferSelect

export const toCategoryData = (row: Row): CategoryData => ({
  slug: row.slug,
  label: row.label,
  shortLabel: row.shortLabel ?? "",
  listed: row.listed,
})

export const categoryEntity: EntityDefinition<CategoryData, DbOrTx> = {
  type: CATEGORY_TYPE,
  draftSchema: categoryDraftSchema,
  publishSchema: categoryPublishSchema,
  label: (data) => String(data.label || data.slug || "Danh mục chưa đặt tên"),
  async readPublished(db, id) {
    const [row] = await db.select().from(categories).where(eq(categories.id, id))
    return row ? toCategoryData(row) : null
  },
  async writePublished(db, id, data, before) {
    const values = { slug: data.slug, label: data.label, shortLabel: data.shortLabel || null, listed: data.listed }
    if (before) {
      await db.update(categories).set(values).where(eq(categories.id, id))
      return
    }
    // Danh mục mới đứng cuối thanh danh mục.
    await db.insert(categories).values({
      id,
      ...values,
      position: sql`(select coalesce(max(${categories.position}), -1) + 1 from ${categories})`,
    })
  },
  checkPublish: (data, before) =>
    before && before.slug !== data.slug ? { slug: "Danh mục đã xuất bản thì không đổi đường dẫn được." } : null,
  dbErrorToFields: constraintErrors({
    categories_slug_unique: { slug: "Đường dẫn này đã có danh mục khác dùng." },
    categories_slug_format: { slug: "Chỉ dùng chữ thường không dấu, số và dấu gạch nối." },
  }),
  async usages(db, id) {
    const rows = await db
      .select({ slug: courses.slug, title: courses.title })
      .from(courses)
      .where(eq(courses.categoryId, id))
      .orderBy(asc(courses.position))
    return rows.map((row) => ({ label: row.title, href: coursePath(row.slug) }))
  },
  async deletePublished(db, id) {
    await db.delete(categories).where(eq(categories.id, id))
  },
}

/** Dòng bảng typed cho màn danh sách: dữ liệu + số khoá thuộc danh mục. */
export async function listPublishedCategories(db: DbOrTx) {
  const rows = await db
    .select({ row: categories, courseCount: count(courses.id) })
    .from(categories)
    .leftJoin(courses, eq(courses.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.position))
  return rows.map(({ row, courseCount }) => ({ id: row.id, position: row.position, data: toCategoryData(row), courseCount }))
}
