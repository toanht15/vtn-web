import type { NavItem } from "@/lib/types"

// Cấu hình site gắn với code — KHÔNG phải nội dung (#129): menu chính trỏ đúng các route trong app/,
// địa chỉ gốc dùng cho metadataBase, sitemap, robots và JSON-LD. Đổi chúng là đổi code, nên chúng ở đây
// thay vì trong Postgres. Nội dung (bài viết, banner, thông tin công ty…) đọc qua lib/content.ts.

export const navItems: NavItem[] = [
  { label: "Trang chủ", href: "/" },
  { label: "Khoá học", href: "/khoa-hoc" },
  { label: "Blog", href: "/blog" },
  { label: "Lớp học thực tế", href: "/lop-hoc-thuc-te" },
  { label: "Liên hệ", href: "/lien-he" },
  { label: "Giới thiệu", href: "/gioi-thieu" },
]

/** Địa chỉ gốc của site thật. */
export const siteUrl = "https://www.viettinhnguyen.vn"
