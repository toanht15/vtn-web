export type NavItem = {
  label: string
  href: string
}

// ---- Khoá học ----

export type Category = {
  id: string
  label: string
  /** false = không hiện trên thanh danh mục (khoá vẫn tìm được qua Ô tìm kiếm). */
  listed?: boolean
}

export type University = {
  id: string
  shortName: string
  fullName: string
}

/**
 * Một đợt khai giảng của khoá học (xem CONTEXT.md → Cohort, Đợt đang tuyển).
 * startDate / registrationDeadline là ISO (YYYY-MM-DD); schedule là free text.
 */
export type Cohort = {
  code: string
  startDate: string
  /** Hạn đăng ký của đợt. Còn hạn (và là đợt đang tuyển) → khoá lên homepage kèm countdown. */
  registrationDeadline?: string
  /** Số buổi học của đợt. */
  sessionCount: number
  schedule: string
}

export type Course = {
  slug: string
  title: string
  categoryId: string
  universityId: string
  /** Khoá đại diện của danh mục — hiện khi bấm danh mục (tối đa 1 khoá / danh mục). */
  featured?: boolean
  summary: string
  image: string
  /** Văn bản thuần — Đối tượng học. */
  audience: string
  /** Văn bản thuần — Chứng chỉ (viết tay, không suy từ University). */
  certificate: string
  /** Markdown — danh sách giảng viên. */
  instructors: string
  /** Markdown — Thông tin khoá học (hình thức, học phí). */
  info: string
  /** Markdown — Chương trình giảng dạy. */
  syllabus: string
  cohorts: Cohort[]
}

// ---- Blog ----

export type BlogCategory = {
  id: string
  label: string
}

export type BlogPost = {
  slug: string
  title: string
  categoryId: string
  excerpt: string
  /** ISO (YYYY-MM-DD). */
  publishedAt: string
  image: string
  /** Chỉ dùng cho bài thuộc category "uu-dai": hiển thị ở "Ưu đãi đang chạy" (home) và "Ưu đãi hot" (blog). */
  hotOffer?: boolean
  /** Markdown — nội dung bài viết. */
  body: string
  /** Chủ đề gắn tay, không có dấu # (vd "nvsp"). */
  hashtags?: string[]
}

// ---- Dùng chung ----

export type CompanyInfo = {
  name: string
  address: string
  hotline: string
  website: string
}

export type FaqItem = {
  question: string
  answer: string
}

export type FooterContact = {
  label: string
  value: string
}

export type PartnerBadge = {
  label: string
  size: number
  background: string
  fontSize: number
}

/**
 * Một liên kết mạng xã hội ở footer (HOME-10). `href` rỗng nghĩa là chưa có
 * URL thật — icon sẽ không được render, tránh dẫn người dùng tới link chết.
 * `isPlaceholder` đánh dấu link tạm (trỏ nội bộ trong khi chờ URL thật): link
 * loại này mở ngay trong tab hiện tại thay vì mở tab mới.
 */
export type SocialLink = {
  id: string
  label: string
  icon: string
  href: string
  isPlaceholder?: boolean
}

/**
 * Một slide của Headbanner (HOME-01 / COURSE-01). Ảnh đã bake sẵn chữ nên
 * `alt` phải chép lại đúng nội dung chữ trong ảnh cho screen reader.
 */
export type HeadbannerSlide = {
  id: string
  /** Ảnh website/tablet. */
  image: string
  /** Ảnh riêng cho điện thoại (≤ 767px) — không cắt từ ảnh ngang. */
  mobileImage?: string
  /** Phải khớp chữ đã bake trong ảnh. */
  alt: string
}
