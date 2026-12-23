import { ADMIN_HOME, ADMIN_SECTIONS } from "./paths"
import { can, type Permission } from "./permissions"
import type { Role } from "./roles"

// Menu của Trang quản trị (docs/admin-ui.md §1): bốn nhóm, nhóm đầu không tiêu đề. Khu người dùng không có quyền →
// ẩn hẳn; nhóm không còn mục nào → ẩn cả tiêu đề. Nhãn tiếng Việt theo CONTEXT.md. Trên điện thoại, ba khu hay dùng
// nằm ở thanh dưới đáy, còn lại trong bảng "Thêm".

export type AdminNavIcon = "overview" | "courses" | "categories" | "universities" | "blog-posts" | "journal" | "banners" | "media" | "leads" | "settings" | "users" | "activity"

export type AdminNavItem = {
  href: string
  label: string
  icon: AdminNavIcon
  /** Quyền cần để thấy khu này (lib/admin/permissions.ts); bỏ trống = mọi vai trò. */
  permission?: Permission
}

export type AdminNavGroup = { title: string | null; items: readonly AdminNavItem[] }

export const ADMIN_NAV: readonly AdminNavGroup[] = [
  {
    title: null,
    items: [
      { href: ADMIN_HOME, label: "Tổng quan", icon: "overview" },
      { href: ADMIN_SECTIONS.leads, label: "Lead", icon: "leads", permission: "leads.manage" },
    ],
  },
  {
    title: "Nội dung",
    items: [
      { href: ADMIN_SECTIONS.courses, label: "Khoá học", icon: "courses", permission: "content.edit" },
      { href: ADMIN_SECTIONS.blogPosts, label: "Bài viết", icon: "blog-posts", permission: "content.edit" },
      { href: ADMIN_SECTIONS.journal, label: "Lớp học thực tế", icon: "journal", permission: "content.edit" },
      { href: ADMIN_SECTIONS.banners, label: "Banner", icon: "banners", permission: "content.edit" },
      { href: ADMIN_SECTIONS.media, label: "Thư viện ảnh", icon: "media", permission: "content.edit" },
    ],
  },
  {
    title: "Phân loại",
    items: [
      { href: ADMIN_SECTIONS.categories, label: "Danh mục", icon: "categories" },
      { href: ADMIN_SECTIONS.universities, label: "Trường", icon: "universities" },
    ],
  },
  {
    title: "Hệ thống",
    items: [
      // Cài đặt site (#169): mọi vai trò; trang Pháp lý bên trong chỉ Quản trị viên (`legal.edit`).
      { href: ADMIN_SECTIONS.settings, label: "Cài đặt site", icon: "settings", permission: "content.edit" },
      { href: ADMIN_SECTIONS.users, label: "Người dùng", icon: "users", permission: "users.manage" },
      { href: ADMIN_SECTIONS.activity, label: "Nhật ký hoạt động", icon: "activity", permission: "audit.view" },
    ],
  },
]

export function navFor(role: Role): AdminNavGroup[] {
  return ADMIN_NAV.map((group) => ({ ...group, items: group.items.filter((item) => !item.permission || can(role, item.permission)) })).filter(
    (group) => group.items.length > 0,
  )
}

/** Khu ưu tiên cho thanh dưới đáy điện thoại; thiếu quyền khu nào thì khu kế tiếp thế chỗ. */
const PHONE_PRIORITY: readonly AdminNavIcon[] = ["overview", "leads", "courses", "blog-posts", "media"]
const PHONE_TABS = 3

/** Điện thoại: `tabs` ở thanh dưới đáy, `more` trong bảng "Thêm" (giữ thứ tự của menu). */
export function phoneNavFor(role: Role): { tabs: AdminNavItem[]; more: AdminNavItem[] } {
  const all = navFor(role).flatMap((group) => group.items)
  const tabs = PHONE_PRIORITY.flatMap((icon) => all.filter((item) => item.icon === icon)).slice(0, PHONE_TABS)
  return { tabs, more: all.filter((item) => !tabs.includes(item)) }
}

/** Mục đang mở: trùng đường dẫn, hoặc trang con của khu (Tổng quan chỉ khi đúng /admin). */
export function isActiveNav(item: Pick<AdminNavItem, "href">, pathname: string): boolean {
  if (item.href === ADMIN_HOME) return pathname === ADMIN_HOME
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}
