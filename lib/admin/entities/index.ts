import type { EntityData, EntityDefinition } from "@/lib/admin-kit/publishing/types"
import { CONTENT_TAGS, type ContentTag } from "@/lib/content-tags"

import type { Permission } from "../permissions"
import type { DbOrTx } from "../publishing-store"
import { blogPostEntity } from "./blog-post"
import { careerBannerEntity } from "./career-banner"
import { categoryEntity } from "./category"
import { courseEntity } from "./course"
import { headbannerEntity } from "./headbanner"
import { journalEntity } from "./journal"
import { legalDocumentEntity } from "./legal-document"
import { reviewEntity } from "./review"
import { companyInfoEntity, faqsEntity, partnerBadgesEntity, socialLinksEntity } from "./site-settings"
import { universityEntity } from "./university"

// Các loại mục sửa được bằng Nháp / Xuất bản, và cache tag của site cần làm mới sau khi Xuất bản / Xoá
// (lib/content-tags.ts). Thêm loại mục mới (#162 Khoá học, #163…) = thêm một dòng ở đây.

// `permission`: quyền cần để Lưu nháp / Xuất bản / Khôi phục / Xoá (lib/admin/permissions.ts) — Server Action kiểm
// lại, không tin trang đã chặn. Mặc định `content.edit`.

type Registered = { definition: EntityDefinition<EntityData, DbOrTx>; tags: readonly ContentTag[]; permission: Permission }

const reg = <T extends EntityData>(
  definition: EntityDefinition<T, DbOrTx>,
  tags: readonly ContentTag[],
  permission: Permission = "content.edit",
): Registered => ({
  definition: definition as unknown as EntityDefinition<EntityData, DbOrTx>,
  tags,
  permission,
})

export const ENTITIES = {
  // Danh mục + Trường đọc cùng khoá học (một tag) — lib/content-tags.ts. Nhật ký
  // lớp học không đọc hai bảng này nên không cần tag journal.
  category: reg(categoryEntity, [CONTENT_TAGS.courses]),
  university: reg(universityEntity, [CONTENT_TAGS.courses]),
  // Headbanner mọi trang + Banner nghề nghiệp: một tag (#168).
  headbanner: reg(headbannerEntity, [CONTENT_TAGS.banners]),
  "career-banner": reg(careerBannerEntity, [CONTENT_TAGS.banners]),
  // Khoá học + Đợt (#164): site, Ô tìm kiếm, sitemap và Trợ lý đều đọc qua tag courses. Tag journal vì
  // `readClassJournal` cache kèm slug khoá và mã đợt (#219). Đổi slug ghi chuyển hướng (#165).
  course: reg(courseEntity, [CONTENT_TAGS.courses, CONTENT_TAGS.journal, CONTENT_TAGS.redirects]),
  // Bài viết (#166): /blog, trang bài, trang chủ, sitemap và Ô tìm kiếm đều đọc qua tag blog.
  "blog-post": reg(blogPostEntity, [CONTENT_TAGS.blog, CONTENT_TAGS.redirects]),
  // Lớp học thực tế (#167): Nhật ký lớp học + bộ ảnh, Cảm nhận học viên — trang Lớp học thực tế, trang từng
  // nhật ký, "Lớp học gần đây" ở trang chủ, sitemap đều đọc qua tag journal.
  journal: reg(journalEntity, [CONTENT_TAGS.journal, CONTENT_TAGS.redirects]),
  review: reg(reviewEntity, [CONTENT_TAGS.journal]),
  // Cài đặt site (#169): header, footer, trang Liên hệ, popup Gọi lại đọc qua tag settings.
  "company-info": reg(companyInfoEntity, [CONTENT_TAGS.settings]),
  "social-links": reg(socialLinksEntity, [CONTENT_TAGS.settings]),
  faqs: reg(faqsEntity, [CONTENT_TAGS.settings]),
  "partner-badges": reg(partnerBadgesEntity, [CONTENT_TAGS.settings]),
  // Trang Pháp lý (#169): chỉ Quản trị viên. /chinh-sach-bao-mat, /dieu-khoan-su-dung, sitemap và
  // policy_version của Lead đọc qua tag legal.
  "legal-document": reg(legalDocumentEntity, [CONTENT_TAGS.legal], "legal.edit"),
} as const satisfies Record<string, Registered>

export type EntityType = keyof typeof ENTITIES

export function isEntityType(value: unknown): value is EntityType {
  return typeof value === "string" && Object.hasOwn(ENTITIES, value)
}
