import type { EntityData, EntityDefinition } from "@/lib/admin-kit/publishing/types"
import { CONTENT_TAGS, type ContentTag } from "@/lib/content-tags"

import type { DbOrTx } from "../publishing-store"
import { blogPostEntity } from "./blog-post"
import { careerBannerEntity } from "./career-banner"
import { categoryEntity } from "./category"
import { courseEntity } from "./course"
import { headbannerEntity } from "./headbanner"
import { journalEntity } from "./journal"
import { reviewEntity } from "./review"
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
  // Headbanner mọi trang + Banner nghề nghiệp: một tag (#168).
  headbanner: reg(headbannerEntity, [CONTENT_TAGS.banners]),
  "career-banner": reg(careerBannerEntity, [CONTENT_TAGS.banners]),
  // Khoá học + Đợt (#164): site, Ô tìm kiếm, sitemap và Trợ lý đều đọc qua tag courses. Nhật ký lớp học
  // ghi tên khoá lấy từ catalog (cùng tag), nên không cần làm mới tag journal. Đổi slug ghi chuyển hướng (#165).
  course: reg(courseEntity, [CONTENT_TAGS.courses, CONTENT_TAGS.redirects]),
  // Bài viết (#166): /blog, trang bài, trang chủ, sitemap và Ô tìm kiếm đều đọc qua tag blog.
  "blog-post": reg(blogPostEntity, [CONTENT_TAGS.blog, CONTENT_TAGS.redirects]),
  // Lớp học thực tế (#167): Nhật ký lớp học + bộ ảnh, Cảm nhận học viên — trang Lớp học thực tế, trang từng
  // nhật ký, "Lớp học gần đây" ở trang chủ, sitemap đều đọc qua tag journal.
  journal: reg(journalEntity, [CONTENT_TAGS.journal]),
  review: reg(reviewEntity, [CONTENT_TAGS.journal]),
} as const satisfies Record<string, Registered>

export type EntityType = keyof typeof ENTITIES

export function isEntityType(value: unknown): value is EntityType {
  return typeof value === "string" && Object.hasOwn(ENTITIES, value)
}
