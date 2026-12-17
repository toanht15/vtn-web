// Cache tag của nội dung site (#128, #129, production-plan §8 mục 1).
//
// lib/content.ts gắn tag vào dữ liệu đọc từ DB (unstable_cache). Khi nội dung trong DB đổi — sau này là
// lúc Xuất bản trong Trang quản trị — code server gọi `revalidateTag(tag, "max")` (hoặc `updateTag(tag)`
// trong Server Action để người sửa thấy ngay bản mới) với đúng tag của phần đã đổi; các trang dùng
// phần đó đọc lại DB ở request kế tiếp, phần khác giữ cache. Xem docs/db.md → Cache theo tag.
//
// Không có `import "server-only"`: test và (sau này) code admin import được hằng số này.

export const CONTENT_TAGS = {
  /** Khoá học + Đợt + Danh mục + Trường: luôn đọc và Xuất bản cùng nhau. */
  courses: "content:courses",
  /** Danh mục bài viết + Bài viết + hashtag (#129). */
  blog: "content:blog",
  /** Nhật ký lớp học + ảnh, Cảm nhận học viên, số liệu hồ sơ lớp (#129). */
  journal: "content:journal",
  /** Headbanner mọi trang + Banner nghề nghiệp (#129). */
  banners: "content:banners",
  /** Thông tin công ty, mạng xã hội, FAQ, huy hiệu đối tác (#129). */
  settings: "content:settings",
  /** Chính sách bảo mật, Điều khoản sử dụng (#129). */
  legal: "content:legal",
  /** Chuyển hướng từ đường dẫn cũ khi đổi slug Khoá học / Bài viết (#165). */
  redirects: "content:redirects",
} as const

export type ContentTag = (typeof CONTENT_TAGS)[keyof typeof CONTENT_TAGS]

/**
 * Lưới an toàn khi chưa có Xuất bản gọi revalidateTag (vd sửa DB bằng tay trên staging): dữ liệu cache
 * cũ quá ngần này giây thì request kế tiếp vẫn nhận bản cũ, đồng thời Next đọc lại DB ở nền
 * (stale-while-revalidate). DB lỗi lúc đọc lại → giữ bản cũ.
 */
export const CONTENT_REVALIDATE_SECONDS = 300
