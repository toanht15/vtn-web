export type NavItem = {
  label: string
  href: string
}

// ---- Khoá học ----

export type Category = {
  id: string
  label: string
}

export type University = {
  id: string
  shortName: string
  fullName: string
}

/** Một đợt khai giảng của khoá học. schedule là free text. startDate là ISO (YYYY-MM-DD). */
export type Cohort = {
  code: string
  startDate: string
  schedule: string
}

export type Course = {
  slug: string
  title: string
  categoryId: string
  universityId: string
  summary: string
  image: string
  /** ISO (YYYY-MM-DD). Nếu ở tương lai, khoá được hiển thị ở homepage kèm countdown. */
  registrationDeadline: string
  /** Markdown — danh sách giảng viên. */
  instructors: string
  /** Markdown — Thông tin khoá học (đối tượng, chứng chỉ, hình thức, học phí). */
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
  image: string
  alt: string
}
