import type { EntityData, EntityDefinition } from "@/lib/admin-kit/publishing/types"
import { CONTENT_TAGS, type ContentTag } from "@/lib/content-tags"

import type { DbOrTx } from "../publishing-store"
import { categoryEntity } from "./category"
import { courseEntity } from "./course"
import { universityEntity } from "./university"

// Các loại mục sửa được bằng Nháp / Xuất bản, và cache tag của site cần làm mới sau khi Xuất bản / Xoá
// (lib/content-tags.ts). Thêm loại mục mới (#162 Khoá học, #163…) = thêm một dòng ở đây.

type Registered = { definition: EntityDefinition<EntityData, DbOrTx>; tags: readonly ContentTag[] }

const reg = <T extends EntityData>(definition: EntityDefinition<T, DbOrTx>, tags: readonly ContentTag[]): Registered => ({
  definition: definition as unknown as EntityDefinition<EntityData, DbOrTx>,
  tags,
})

export const ENTITIES = {
  // Danh mục + Trường đọc cùng khoá học (một tag) — lib/content-tags.ts.
  category: reg(categoryEntity, [CONTENT_TAGS.courses]),
  university: reg(universityEntity, [CONTENT_TAGS.courses]),
  // Khoá học + Đợt (#164): site, Ô tìm kiếm, sitemap và Trợ lý đều đọc qua tag courses. Nhật ký lớp học
  // ghi tên khoá lấy từ catalog (cùng tag), nên không cần làm mới tag journal.
  course: reg(courseEntity, [CONTENT_TAGS.courses]),
} as const satisfies Record<string, Registered>

export type EntityType = keyof typeof ENTITIES

export function isEntityType(value: unknown): value is EntityType {
  return typeof value === "string" && Object.hasOwn(ENTITIES, value)
}
