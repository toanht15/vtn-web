import { ADMIN_HOME } from "./paths"

// Menu bên trái của Trang quản trị. Mỗi màn mới (Khoá học, Bài viết, Lead… — plan §7.1) thêm một mục ở
// đây khi có route. Nhãn tiếng Việt theo CONTEXT.md ("Đợt", không "Cohort").

export type AdminNavItem = { href: string; label: string }

export const ADMIN_NAV: readonly AdminNavItem[] = [{ href: ADMIN_HOME, label: "Tổng quan" }]
