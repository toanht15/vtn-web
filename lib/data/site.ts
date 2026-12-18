import type { CareerBanner } from "@/lib/career-banner"
import type { CompanyInfo, FaqItem, HeadbannerSlide, PartnerBadge, SocialLink } from "@/lib/types"

export const companyInfo: CompanyInfo = {
  name: "Công ty Giáo dục Việt Tinh Nguyên",
  address: "Cơ sở Sài Gòn: 154/30/3 Phạm Văn Hai, P. Tân Sơn Hòa, TP. HCM",
  hotline: "038.260.2840",
  website: "https://www.viettinhnguyen.vn/",
  email: "hotro247@viettinhnguyen.com",
  zaloUrl: "https://zalo.me/0382602840",
  headOffice: "243/4/25 Hoàng Diệu, Phường Khánh Hội, TP. Hồ Chí Minh",
  officeAddress: "Block B - Tầng 16, Luxcity\n528 Huỳnh Tấn Phát\nPhường Tân Thuận, TP. Hồ Chí Minh",
  partnerPhone: "0785.427.056",
  partnerEmail: "doitac.ctv@viettinhnguyen.com",
  legalName: "Công ty TNHH Giáo dục Việt Tinh Nguyên",
  taxCode: "0318813550",
  brandName: "Việt Tinh Nguyên",
}

// <h1> ẩn của từng trang có Headbanner: chép đúng headline in trong ảnh (CONTEXT.md → Headbanner).
// Rỗng = trang đã có <h1> thật (Blog: tiêu đề "Blog"; Bài viết: tên bài).
export const headbannerTitles = {
  home: "Kết nối học tập — Đồng hành phát triển nghề nghiệp",
  "khoa-hoc": "Danh mục khoá học",
  blog: "",
  "lien-he": "Liên hệ Việt Tinh Nguyên",
  "lop-hoc-thuc-te": "Lớp học thực tế",
} as const

// Headbanner trang chủ (HOME-01). Hiện mới có một slide nên carousel không
// hiện dots; thêm ảnh vào mảng là carousel tự bật.
export const homeHeadbannerSlides: HeadbannerSlide[] = [
  {
    id: "ket-noi-hoc-tap",
    image: "/home/banner-home01-headbanner.webp",
    mobileImage: "/home/bannermobile-home01-headbanner.webp",
    alt: "Kết nối học tập — Đồng hành phát triển nghề nghiệp. Hỗ trợ từ đăng ký đến hoàn thành khóa học.",
  },
]

// Headbanner trang Blog và Bài viết (BLOG-01, POST-01).
export const blogHeadbannerSlides: HeadbannerSlide[] = [
  {
    id: "blog",
    image: "/blog/banner-blog01-headbanner.webp",
    mobileImage: "/blog/bannermobile-blog01-headbanner.webp",
    alt: "Blog Việt Tinh Nguyên — tin tức, sự kiện, ưu đãi và tài liệu.",
  },
]

// Headbanner trang Liên hệ (CONTACT-01) — ảnh đã phủ tím sẵn.
export const contactHeadbannerSlides: HeadbannerSlide[] = [
  {
    id: "lien-he",
    image: "/contact/banner-contact01-headbanner.webp",
    mobileImage: "/contact/bannermobile-contact01-headbanner.webp",
    alt: "",
  },
]

// Headbanner trang Lớp học thực tế (CLASS-01).
export const classHeadbannerSlides: HeadbannerSlide[] = [
  {
    id: "lop-hoc-thuc-te",
    image: "/class/banner-libary01-headbanner.webp",
    mobileImage: "/class/bannermobile-libary01-headbanner.webp",
    alt: "",
  },
]

// Headbanner trang khoá học (COURSE-01).
export const courseHeadbannerSlides: HeadbannerSlide[] = [
  {
    id: "danh-muc-khoa-hoc",
    image: "/course/banner-course01-headbanner.webp",
    mobileImage: "/course/bannermobile-course01-headbanner.webp",
    alt: "Danh mục khoá học Việt Tinh Nguyên.",
  },
]

// Icon mạng xã hội ở footer (HOME-10), cao 24px.
// TODO: cả 4 icon đang trỏ tạm về trang chủ ("/"). Khi có URL thật thì thay
// href và bỏ isPlaceholder để link mở sang tab mới.
// URL Facebook đã biết (giữ lại kẻo thất lạc): https://www.facebook.com/vietinhnguyen
export const socialLinks: SocialLink[] = [
  {
    id: "facebook",
    label: "Facebook Việt Tinh Nguyên",
    icon: "/footer/fb-home10-icon.svg",
    href: "/",
    isPlaceholder: true,
  },
  {
    id: "linkedin",
    label: "LinkedIn Việt Tinh Nguyên",
    icon: "/footer/linkedin-home10-icon.svg",
    href: "/",
    isPlaceholder: true,
  },
  {
    id: "threads",
    label: "Threads Việt Tinh Nguyên",
    icon: "/footer/threads-home10-icon.svg",
    href: "/",
    isPlaceholder: true,
  },
  {
    id: "instagram",
    label: "Instagram Việt Tinh Nguyên",
    icon: "/footer/instagram-home10-icon.svg",
    href: "/",
    isPlaceholder: true,
  },
]

export const partnerBadges: PartnerBadge[] = [
  { label: "USSH", size: 86, background: "#1a237e", fontSize: 13 },
  { label: "SGT", size: 56, background: "#0d47a1", fontSize: 10 },
  { label: "VINH\nUNIVERSITY", size: 98, background: "#1565c0", fontSize: 9 },
  { label: "ĐHSP", size: 62, background: "#4527a0", fontSize: 10 },
  { label: "Edu", size: 50, background: "#6a1b9a", fontSize: 10 },
  { label: "Cert", size: 72, background: "#283593", fontSize: 10 },
  { label: "ĐH\nMở", size: 44, background: "#1a237e", fontSize: 9 },
]

export const faqs: FaqItem[] = [
  {
    question: "Chưa đóng học phí dù có được tham gia vào lớp học không",
    answer:
      "Học viên cần hoàn tất học phí trước khi lớp học bắt đầu để đảm bảo chỗ ngồi và tài liệu học tập. Liên hệ phòng tư vấn để được hỗ trợ.",
  },
  {
    question: "Học xong bao lâu sẽ nhận được chứng chỉ",
    answer:
      "Sau khi hoàn thành khoá học và đạt yêu cầu kiểm tra, học viên sẽ nhận được chứng chỉ trong vòng 2-4 tuần.",
  },
  {
    question: "Chứng chỉ có giá trị trong thời gian bao lâu",
    answer:
      "Chứng chỉ được Bộ Giáo dục và Đào tạo cấp có giá trị toàn quốc và sử dụng vĩnh viễn theo quy định hiện hành.",
  },
  {
    question: "Trong quá trình học cần giấy xác nhận đang theo học để nộp hồ sơ sơ thi có được ...",
    answer:
      "Có. Học viên gửi yêu cầu tới phòng đào tạo, giấy xác nhận sẽ được cấp trong vòng 2-3 ngày làm việc.",
  },
  {
    question: "Đã có chứng chỉ, nhưng bị mất/thất lạc thì có được hỗ trợ cấp lại chứng chỉ mới ...",
    answer:
      "Có hỗ trợ cấp lại chứng chỉ bản sao. Học viên liên hệ phòng đào tạo để được hướng dẫn thủ tục.",
  },
]

// HOME-07 · Banner nghề nghiệp — chế độ "Hình + chữ" (mặc định). Đổi sang { mode: "image", alt, … }
// khi muốn đăng ảnh đã thiết kế sẵn chữ (xem CONTEXT.md → Banner nghề nghiệp).
export const careerBanner: CareerBanner = {
  mode: "text",
  href: "/khoa-hoc",
  image: "/home/banner-home07-bg.webp",
  mobileImage: "/home/banner-home07-bg-mobile.webp",
  label: "Đừng để thiếu chứng chỉ",
  title: "Chậm lộ trình\nnghề nghiệp",
}
