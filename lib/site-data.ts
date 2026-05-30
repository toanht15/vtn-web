import type { BlogPost, CourseCategory, FaqItem, NavItem, PartnerBadge } from "@/lib/types"

export const navItems: NavItem[] = [
  { label: "Trang chủ", href: "/" },
  { label: "Khoá học", href: "/khoa-hoc" },
  { label: "Blog", href: "/blog" },
  { label: "Liên hệ", href: "/lien-he" },
  { label: "Giới thiệu", href: "/gioi-thieu" },
]

export const courseCategories: CourseCategory[] = [
  { label: "Văn thư lưu trữ" },
  { label: "Báo chí" },
  { label: "Tâm lý học đường" },
  { label: "Kế toán trường học sự nghiệp" },
  { label: "Kỹ năng sống" },
  { label: "Chuyên viên" },
  { label: "Chuyên viên chính" },
  { label: "Kế toán viên" },
  { label: "Quản lý giáo dục" },
  { label: "Nghiệp vụ sư phạm" },
  { label: "Tiếng Anh chứng chỉ" },
  { label: "Quản trị nhân sự" },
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

export const newsPosts: BlogPost[] = [
  {
    title: "Hết tháng 7 - Giảm 200K cho các khóa học nghiệp vụ sư phạm!",
    meta: "16/5/2026",
    excerpt: "Cập nhật ưu đãi mới cho học viên đăng ký theo nhóm và đăng ký sớm.",
    tag: "Ưu đãi",
  },
  {
    title: "Chính phủ định hướng sắp xếp, sáp nhập trường học trên cả nước.",
    meta: "16/5/2026",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Tin tức",
  },
  {
    title: "Hot tháng 7 – Giảm 200K cho các khóa học nghiệp vụ sư phạm!",
    meta: "24/5/2026 · 2.8K lượt xem",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Ưu đãi",
  },
  {
    title: "Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.",
    meta: "24/5/2026 · 2.8K lượt xem",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Tin tức",
  },
  {
    title: "Lịch khai giảng các lớp bồi dưỡng nghiệp vụ hè 2026.",
    meta: "24/5/2026 · 2.8K lượt xem",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Sự kiện",
  },
  {
    title: "Học online vẫn tốt như offline khi có lộ trình và hỗ trợ đúng lúc.",
    meta: "24/5/2026 · 2.8K lượt xem",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Cộng đồng",
  },
]

export const offers: BlogPost[] = Array.from({ length: 3 }, (_, index) => ({
  title: "Hết tháng 7 – Giảm 200K cho các khóa học nghiệp vụ sư phạm!",
  meta: "Ưu đãi",
  tag: index === 0 ? "Hot" : "Ưu đãi",
}))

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
