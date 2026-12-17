import { asc, count, eq, sql } from "drizzle-orm"

import type { EntityDefinition } from "@/lib/admin-kit/publishing/types"
import { coursePath } from "@/lib/course-catalog"
import { universityColumns } from "@/lib/db/catalog-entities"
import { courses, universities } from "@/lib/db/schema"

import type { DbOrTx } from "../publishing-store"
import { constraintErrors } from "./db-errors"
import {
  UNIVERSITY_TYPE,
  type UniversityData,
  universityDraftSchema,
  universityPublishSchema,
} from "./university-schema"

// Trường: đọc/ghi bảng `universities`. Ràng buộc DB giữ nguyên (#127): slug unique + đúng định dạng,
// khoá của trường chặn Xoá (FK RESTRICT).

type Row = typeof universities.$inferSelect

export const toUniversityData = (row: Row): UniversityData => ({
  slug: row.slug,
  fullName: row.fullName,
  shortName: row.shortName,
})

export const universityEntity: EntityDefinition<UniversityData, DbOrTx> = {
  type: UNIVERSITY_TYPE,
  draftSchema: universityDraftSchema,
  publishSchema: universityPublishSchema,
  label: (data) => String(data.fullName || data.slug || "Trường chưa đặt tên"),
  async readPublished(db, id) {
    const [row] = await db.select().from(universities).where(eq(universities.id, id))
    return row ? toUniversityData(row) : null
  },
  async writePublished(db, id, data, before) {
    if (before) {
      await db.update(universities).set(universityColumns(data)).where(eq(universities.id, id))
      return
    }
    await db.insert(universities).values({
      id,
      ...universityColumns(data),
      position: sql`(select coalesce(max(${universities.position}), -1) + 1 from ${universities})`,
    })
  },
  checkPublish: (data, before) =>
    before && before.slug !== data.slug ? { slug: "Trường đã xuất bản thì không đổi đường dẫn được." } : null,
  dbErrorToFields: constraintErrors({
    universities_slug_unique: { slug: "Đường dẫn này đã có trường khác dùng." },
    universities_slug_format: { slug: "Chỉ dùng chữ thường không dấu, số và dấu gạch nối." },
  }),
  async usages(db, id) {
    const rows = await db
      .select({ slug: courses.slug, title: courses.title })
      .from(courses)
      .where(eq(courses.universityId, id))
      .orderBy(asc(courses.position))
    return rows.map((row) => ({ label: row.title, href: coursePath(row.slug) }))
  },
  async deletePublished(db, id) {
    await db.delete(universities).where(eq(universities.id, id))
  },
}

export async function listPublishedUniversities(db: DbOrTx) {
  const rows = await db
    .select({ row: universities, courseCount: count(courses.id) })
    .from(universities)
    .leftJoin(courses, eq(courses.universityId, universities.id))
    .groupBy(universities.id)
    .orderBy(asc(universities.position))
  return rows.map(({ row, courseCount }) => ({ id: row.id, position: row.position, data: toUniversityData(row), courseCount }))
}
