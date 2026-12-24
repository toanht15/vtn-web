import { leadStatusLabel } from "@/lib/lead-status"

import { CAREER_BANNER_FIELDS } from "./entities/career-banner-schema"
import { CATEGORY_FIELDS } from "./entities/category-schema"
import { COURSE_FIELDS } from "./entities/course-schema"
import { BLOG_POST_FIELDS } from "./entities/blog-post-schema"
import { HEADBANNER_FIELDS } from "./entities/headbanner-schema"
import { JOURNAL_FIELDS } from "./entities/journal-schema"
import { LEGAL_DOCUMENT_FIELDS } from "./entities/legal-document-schema"
import { REVIEW_FIELDS } from "./entities/review-schema"
import {
  COMPANY_INFO_FIELDS,
  FAQS_FIELDS,
  PARTNER_BADGES_FIELDS,
  SOCIAL_LINKS_FIELDS,
} from "./entities/site-settings-schema"
import { UNIVERSITY_FIELDS } from "./entities/university-schema"
import { callbackChange, callbackSuffix } from "./lead-callback"
import { ADMIN_SECTIONS, editPath } from "./paths"
import { roleLabel } from "./roles"

// Cách Tổng quan và Nhật ký hoạt động (#172) nói về một dòng `drafts` / `audit_log`: tên loại nội dung, khu admin
// (link tới trang của mục), nhãn trường (cho "các trường đổi" khi Xuất bản) và câu mô tả hành động.
// Hàm thuần, không đọc DB. Thêm loại mục mới (ENTITIES) hoặc loại nhật ký mới (user, lead, media…) = thêm một
// dòng vào ACTIVITY_TYPES — `activity-types.test.ts` báo thiếu.

export type ActivityType = {
  /** Tên loại nội dung, dùng trong bộ lọc và cột "Nội dung". */
  label: string
  /** Khu admin; có thì tên mục là link tới `<section>/<entity_id>`. */
  section?: string
  /** Nhãn trường (key của dữ liệu form) → câu "Đổi: Tên, Đường dẫn". */
  fields?: Readonly<Record<string, string>>
}

export const ACTIVITY_TYPES: Readonly<Record<string, ActivityType>> = {
  course: { label: "Khoá học", section: ADMIN_SECTIONS.courses, fields: COURSE_FIELDS },
  category: { label: "Danh mục", section: ADMIN_SECTIONS.categories, fields: CATEGORY_FIELDS },
  university: { label: "Trường", section: ADMIN_SECTIONS.universities, fields: UNIVERSITY_FIELDS },
  "blog-post": { label: "Bài viết", section: ADMIN_SECTIONS.blogPosts, fields: BLOG_POST_FIELDS },
  journal: { label: "Nhật ký lớp học", section: ADMIN_SECTIONS.journal, fields: JOURNAL_FIELDS },
  review: { label: "Cảm nhận học viên", section: ADMIN_SECTIONS.reviews, fields: REVIEW_FIELDS },
  headbanner: { label: "Headbanner", section: ADMIN_SECTIONS.banners, fields: HEADBANNER_FIELDS },
  "career-banner": { label: "Banner nghề nghiệp", section: ADMIN_SECTIONS.banners, fields: CAREER_BANNER_FIELDS },
  // Cài đặt site (#169): bốn mục id cố định + trang Pháp lý, cùng trang sửa /admin/cai-dat/<id>.
  "company-info": { label: "Thông tin công ty", section: ADMIN_SECTIONS.settings, fields: COMPANY_INFO_FIELDS },
  "social-links": { label: "Mạng xã hội", section: ADMIN_SECTIONS.settings, fields: SOCIAL_LINKS_FIELDS },
  faqs: { label: "Câu hỏi thường gặp", section: ADMIN_SECTIONS.settings, fields: FAQS_FIELDS },
  "partner-badges": { label: "Huy hiệu đối tác", section: ADMIN_SECTIONS.settings, fields: PARTNER_BADGES_FIELDS },
  "legal-document": { label: "Trang pháp lý", section: ADMIN_SECTIONS.settings, fields: LEGAL_DOCUMENT_FIELDS },
  media: { label: "Thư viện ảnh", section: ADMIN_SECTIONS.media },
  lead: { label: "Lead", section: ADMIN_SECTIONS.leads },
  user: { label: "Người dùng", section: ADMIN_SECTIONS.users },
}

/** Loại nội dung của một `entity_type`; loại chưa khai báo thì hiện nguyên tên, không link. */
export function activityType(entityType: string): ActivityType {
  return ACTIVITY_TYPES[entityType] ?? { label: entityType }
}

/**
 * Link tới trang của mục; `null` nếu loại không có trang, mục đã bị xoá, hoặc dòng không thuộc mục nào
 * (`entity_id` NULL — Xuất CSV Lead, #199).
 */
export function activityHref(entityType: string, entityId: string | null, action?: string): string | null {
  const section = activityType(entityType).section
  if (!section || !entityId || action === "delete") return null
  return editPath(section, entityId)
}

const ACTION_LABELS: Readonly<Record<string, string>> = {
  publish: "Xuất bản",
  restore: "Khôi phục bản cũ thành nháp",
  delete: "Xoá",
  upload: "Tải ảnh lên",
  "update-alt": "Sửa mô tả ảnh (alt)",
  invite: "Mời",
  "invite-resend": "Gửi lại lời mời",
  "role-change": "Đổi vai trò",
  lock: "Khoá tài khoản",
  unlock: "Mở khoá tài khoản",
  "status-change": "Đổi trạng thái",
  callback: "Hẹn gọi lại",
  note: "Sửa ghi chú",
  "sheet-retry": "Gửi lại sang Google Sheet",
  export: "Xuất CSV",
}

/** Tên hành động ("Xuất bản", "Đổi vai trò"…); hành động lạ hiện nguyên mã. */
export function activityActionLabel(action: string, detail?: unknown): string {
  if (action === "publish" && record(detail).created === true) return "Xuất bản lần đầu"
  return ACTION_LABELS[action] ?? action
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

/** Câu chi tiết của một dòng nhật ký, từ `detail` (rỗng nếu không có gì thêm). */
export function activityDetail(entityType: string, action: string, detail: unknown): string {
  const d = record(detail)
  switch (action) {
    case "publish": {
      if (d.created === true) return ""
      const changed = Array.isArray(d.changedFields) ? d.changedFields.filter((f): f is string => typeof f === "string") : []
      if (!changed.length) return ""
      const labels = activityType(entityType).fields
      return `Đổi: ${changed.map((field) => labels?.[field] ?? field).join(", ")}`
    }
    case "delete":
      return d.published === false ? "Mục chưa từng xuất bản (chỉ xoá nháp)" : ""
    case "role-change":
    case "invite":
      return d.from ? `${roleLabel(d.from)} → ${roleLabel(d.to)}` : d.role ? `Vai trò: ${roleLabel(d.role)}` : ""
    case "update-alt":
      return typeof d.alt === "string" ? `“${d.alt}”` : ""
    case "upload":
      return typeof d.width === "number" && typeof d.height === "number" ? `${d.width} × ${d.height}` : ""
    case "status-change":
      return d.from ? `${leadStatusLabel(String(d.from))} → ${leadStatusLabel(String(d.to))}${callbackSuffix(d)}` : ""
    case "callback":
      return callbackChange(d)
    case "note":
      return typeof d.note === "string" && d.note ? `“${d.note}”` : "Xoá ghi chú"
    case "export":
      return exportFilters(record(d.filters))
    default:
      return ""
  }
}

/** `dd/MM/yyyy` — đủ năm, vì nhật ký đọc lại lâu sau. */
const fullDate = (iso: unknown) => (typeof iso === "string" ? iso.split("-").reverse().join("/") : "")

/** Bộ lọc của một lần Xuất CSV Lead (#199). Chuỗi tìm không bao giờ được ghi — chỉ biết là "có tìm". */
function exportFilters(f: Record<string, unknown>): string {
  const parts: string[] = []
  if (typeof f.status === "string") parts.push(`Trạng thái: ${leadStatusLabel(f.status)}`)
  if (f.callback === true) parts.push("Có hẹn gọi lại")
  if (typeof f.course === "string") parts.push(`Khoá: ${f.course}`)
  if (typeof f.source === "string") parts.push(`Nguồn: ${f.source}`)
  if (f.from && f.to) parts.push(`Từ ${fullDate(f.from)} đến ${fullDate(f.to)}`)
  else if (f.from) parts.push(`Từ ${fullDate(f.from)}`)
  else if (f.to) parts.push(`Đến ${fullDate(f.to)}`)
  if (f.search === true) parts.push("Có tìm theo từ khoá")
  return parts.length ? parts.join("; ") : "Toàn bộ Lead (không lọc)"
}
