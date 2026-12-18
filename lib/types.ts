import type { MediaImage, SiteImage } from "@/lib/media"

export type { SiteImage }

export type NavItem = {
  label: string
  href: string
}

// ---- Khoá học ----

export type Category = {
  id: string
  label: string
  /** Tên ngắn chia dòng sẵn ("\n") cho thanh/cột danh mục, vd "Văn thư\nlưu trữ". */
  shortLabel?: string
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
  /** URL ảnh khoá (ảnh có sẵn trong `public/`, hoặc một cỡ WebP của ảnh từ Thư viện ảnh). */
  image: string
  /** Ảnh từ Thư viện ảnh (#164): mọi cỡ AVIF/WebP, để vẽ bằng <MediaPicture>. Không có = ảnh `public/`. */
  imageMedia?: MediaImage
  /** Mô tả ảnh (alt) nhập ở Trang quản trị. Không có → dùng tên khoá. */
  imageAlt?: string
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
  /** URL ảnh (ảnh có sẵn trong `public/`, hoặc một cỡ WebP của ảnh từ Thư viện ảnh). */
  image: string
  /** Mô tả ảnh (alt) nhập ở Trang quản trị (#166). Thẻ bài vẽ ảnh như trang trí; popup dùng alt này. */
  imageAlt?: string
  /** Chỉ dùng cho bài thuộc category "uu-dai": hiển thị ở "Ưu đãi đang chạy" (home) và "Ưu đãi hot" (blog). */
  hotOffer?: boolean
  /** Markdown — nội dung bài viết. */
  body: string
  /** Chủ đề gắn tay, không có dấu # (vd "nvsp"). */
  hashtags?: string[]
}

// ---- Lớp học thực tế (CONTEXT.md → Nhật ký lớp học) ----

export type ClassJournalType = "Khai giảng" | "Bế giảng" | "Trao chứng chỉ" | "Buổi học"

export type ClassJournalEntry = {
  slug: string
  type: ClassJournalType
  /** → Course.slug */
  courseSlug: string
  /** → Cohort.code của khoá đó (kể cả đợt đã qua). */
  cohortCode: string
  /** ISO YYYY-MM-DD */
  date: string
  place: string
  /** Hình thức học, vd "Trực tuyến qua Google Meet". */
  mode: string
  students: number
  certificate: string
  title: string
  /** Markdown */
  body: string
  photos: string[]
  /**
   * Alt riêng của từng ảnh, cùng thứ tự với `photos` (#197); "" = dùng alt mặc định (`journalPhotoAlt`). Không có
   * khi không ảnh nào có alt riêng (dữ liệu seed).
   */
  photoAlts?: string[]
}

/** Cảm nhận học viên — chỉ hiển thị khi học viên đã đồng ý (consent). */
export type StudentReview = {
  /** Tên viết tắt, vd "Chị N.T.H" */
  name: string
  job: string
  courseSlug: string
  cohortCode: string
  date: string
  text: string
  consent: boolean
}

/** Trang văn bản pháp lý (Chính sách bảo mật, Điều khoản sử dụng) — route riêng `/<slug>`. */
export type LegalDocument = {
  slug: string
  title: string
  /** Ngày cập nhật, ISO `YYYY-MM-DD` */
  updatedAt: string
  /** Một câu tóm tắt — dùng làm meta description */
  summary: string
  /** Markdown */
  body: string
}

/** Một con số ở khối giới thiệu VTN trên trang Lớp học thực tế (CLASS-03). */
export type ClassProfileStat = {
  /** Nhãn đầy đủ (cột phải website), vd "lớp đã tổ chức" */
  label: string
  /** Nhãn ngắn (khối giới thiệu điện thoại), vd "lớp" */
  short: string
  /** Số thật do VTN cung cấp; `null` = chưa có. */
  value: number | null
}

// ---- Dùng chung ----

export type CompanyInfo = {
  name: string
  address: string
  /** Chỉ số điện thoại Phòng Đào tạo, vd "038.260.2840" (link: `telHref`, lib/contact.ts). */
  hotline: string
  website: string
  /** Email hỗ trợ (footer). */
  email: string
  /** Link Zalo tư vấn (popup Gọi lại). */
  zaloUrl: string
  /** Trụ sở chính (footer, trang Liên hệ). */
  headOffice: string
  /** Văn phòng nhận hồ sơ online; "\n" = xuống dòng ở footer. */
  officeAddress: string
  /** Hợp tác tuyển sinh (footer). */
  partnerPhone: string
  partnerEmail: string
  /** Tên pháp nhân đầy đủ (footer → Thông tin doanh nghiệp), vd "Công ty TNHH Giáo dục Việt Tinh Nguyên" (#198). */
  legalName: string
  /** Mã số thuế: 10 chữ số, hoặc 10 chữ số + "-" + mã chi nhánh 3 chữ số. */
  taxCode: string
  /** Tên thương hiệu (footer: dòng Tên thương hiệu, © Copyright). */
  brandName: string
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
  /** Ảnh website/tablet: ảnh tĩnh trong public/ hoặc ảnh từ Thư viện ảnh (#168). */
  image: SiteImage
  /** Ảnh riêng cho điện thoại (≤ 767px) — không cắt từ ảnh ngang. */
  mobileImage?: SiteImage
  /** Phải khớp chữ đã bake trong ảnh. */
  alt: string
  /** Bấm slide dẫn tới đâu; không có = slide không phải link. */
  href?: string
}

// ---- Dữ liệu đã cắt gọn cho component client (seam dữ liệu ② · #125) ----
// Server (lib/content.ts) chỉ gửi xuống trình duyệt những trường UI thật sự dùng.

/** Bài viết không kèm `body` — đủ cho thẻ bài, cột Ưu đãi hot, danh sách /blog. */
export type BlogPostSummary = Omit<BlogPost, "body">

/** Khoá học cho HOME-04 (Khám phá các khoá học): không cần Thông tin khoá học và Chương trình giảng dạy. */
export type ExplorerCourse = Omit<Course, "info" | "syllabus">

/** Course.slug → Course.title, để Lớp học thực tế ghi tên khoá mà không cần cả danh mục khoá học. */
export type CourseTitles = Record<string, string>

/** Một ảnh của dải "Lớp học gần đây" (HOME-08). */
export type RecentClass = {
  slug: string
  title: string
  type: ClassJournalType
  date: string
  photo: string
  /** "Văn thư – Lưu trữ · Khóa 37" */
  courseLabel: string
}

/** Cấu hình dùng chung toàn site (header, footer, thông tin công ty) — sau này là bảng site_settings. */
export type SiteSettings = {
  navItems: NavItem[]
  socialLinks: SocialLink[]
  companyInfo: CompanyInfo
}
