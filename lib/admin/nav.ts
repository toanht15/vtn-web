import { ADMIN_HOME, ADMIN_SECTIONS } from "./paths"
import { can, type Permission } from "./permissions"
import type { Role } from "./roles"

// Sidebar của Trang quản trị (docs/admin-ui.md §1). Thứ tự theo plan §7.1: Tổng quan, Khoá học, Danh mục,
// Trường, Bài viết, Lớp học thực tế, Banner, Thư viện ảnh, Lead, Cài đặt site, Người dùng, Nhật ký hoạt động.
// Mỗi khu được thêm vào đúng chỗ khi có màn (#160, #162–#164…). Khu người dùng không có quyền → ẩn hẳn.
// Nhãn tiếng Việt theo CONTEXT.md.

export type AdminNavIcon = "overview" | "courses" | "categories" | "universities" | "blog-posts" | "journal" | "banners" | "media" | "leads" | "settings" | "users" | "activity"

export type AdminNavItem = {
  href: string
  label: string
  icon: AdminNavIcon
  /** Quyền cần để thấy khu này (lib/admin/permissions.ts); bỏ trống = mọi vai trò. */
  permission?: Permission
}

export const ADMIN_NAV: readonly AdminNavItem[] = [
  { href: ADMIN_HOME, label: "Tổng quan", icon: "overview" },
  { href: ADMIN_SECTIONS.courses, label: "Khoá học", icon: "courses", permission: "content.edit" },
  { href: ADMIN_SECTIONS.categories, label: "Danh mục", icon: "categories" },
  { href: ADMIN_SECTIONS.universities, label: "Trường", icon: "universities" },
  { href: ADMIN_SECTIONS.blogPosts, label: "Bài viết", icon: "blog-posts", permission: "content.edit" },
  { href: ADMIN_SECTIONS.journal, label: "Lớp học thực tế", icon: "journal", permission: "content.edit" },
  { href: ADMIN_SECTIONS.banners, label: "Banner", icon: "banners", permission: "content.edit" },
  { href: ADMIN_SECTIONS.media, label: "Thư viện ảnh", icon: "media", permission: "content.edit" },
  { href: ADMIN_SECTIONS.leads, label: "Lead", icon: "leads", permission: "leads.manage" },
  // Cài đặt site (#169): mọi vai trò; trang Pháp lý bên trong chỉ Quản trị viên (`legal.edit`).
  { href: ADMIN_SECTIONS.settings, label: "Cài đặt site", icon: "settings", permission: "content.edit" },
  { href: ADMIN_SECTIONS.users, label: "Người dùng", icon: "users", permission: "users.manage" },
  { href: ADMIN_SECTIONS.activity, label: "Nhật ký hoạt động", icon: "activity", permission: "audit.view" },
]

export function navFor(role: Role): AdminNavItem[] {
  return ADMIN_NAV.filter((item) => !item.permission || can(role, item.permission))
}

/** Mục đang mở: trùng đường dẫn, hoặc trang con của khu (Tổng quan chỉ khi đúng /admin). */
export function isActiveNav(item: Pick<AdminNavItem, "href">, pathname: string): boolean {
  if (item.href === ADMIN_HOME) return pathname === ADMIN_HOME
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}
