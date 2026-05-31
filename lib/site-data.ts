import type { BlogPost, CourseCategory, CourseListing, FaqItem, NavItem, PartnerBadge, SocialLink } from "@/lib/types"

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

export const universities = ["Đại học Nhân văn Hồ Chí Minh", "Đại học Nhân văn Hà Nội"]

export const courseCodes = ["K32", "K33", "K34", "K35", "K36"]

export const courseCatalog: CourseListing[] = [
  {
    slug: "van-thu-luu-tru-k29-hcm",
    category: "Văn thư lưu trữ",
    university: "Đại học Nhân văn Hồ Chí Minh",
    code: "K34",
    title: "Nghiệp vụ Văn thư - Lưu trữ (Khóa 34)",
    teachers: "ThS. Hoàng Quang Trường, ThS. Lê Thị Thái, ThS. Nguyễn Trọng Tín",
    schedule: "05/2026 - 07/2026 | Cuối tuần thứ 2, 3 - 4h",
    audience:
      "Người đang công tác tại cơ quan, tổ chức hành chính sự nghiệp; nhân sự phụ trách văn thư, lưu trữ hoặc cần hoàn thiện chứng chỉ nghiệp vụ.",
    certificate: "Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.",
    format: "Trực tuyến qua Google Meet",
    tuition: "3.000.000 đồng/học viên",
    image: "/images/generated/course-hero.webp",
    imageAlt: "Học viên học online khóa văn thư lưu trữ",
  },
  {
    slug: "nghiep-vu-su-pham-k35-hcm",
    category: "Nghiệp vụ sư phạm",
    university: "Đại học Nhân văn Hồ Chí Minh",
    code: "K35",
    title: "Nghiệp vụ Sư phạm dành cho giáo viên, giảng viên (Khóa 35)",
    teachers: "PGS.TS Nguyễn Văn Tường, TS. Nguyễn Viên Thông, TS. Phan Công Khanh",
    schedule: "06/2026 - 08/2026 | Tối thứ 2 - 4 - 6",
    audience:
      "Giáo viên, giảng viên, người chuẩn bị tham gia giảng dạy cần bổ sung chứng chỉ nghiệp vụ sư phạm theo yêu cầu hồ sơ.",
    certificate: "Chứng chỉ do đơn vị đào tạo liên kết cấp, được sử dụng theo quy định hiện hành.",
    format: "Học online có hỗ trợ học vụ",
    tuition: "2.800.000 đồng/học viên",
    image: "/images/generated/course-classroom.webp",
    imageAlt: "Giảng viên hướng dẫn học viên trong lớp nghiệp vụ sư phạm",
  },
  {
    slug: "tam-ly-hoc-duong-k33-hn",
    category: "Tâm lý học đường",
    university: "Đại học Nhân văn Hà Nội",
    code: "K33",
    title: "Bồi dưỡng Tâm lý học đường cho giáo viên chủ nhiệm (Khóa 33)",
    teachers: "TS. Lê Minh Châu, ThS. Nguyễn Hoài An",
    schedule: "06/2026 - 07/2026 | Tối thứ 3 - 5",
    audience:
      "Giáo viên chủ nhiệm, cán bộ đoàn đội, nhân sự hỗ trợ học sinh cần kỹ năng nhận diện và can thiệp ban đầu.",
    certificate: "Chứng nhận hoàn thành chương trình bồi dưỡng tâm lý học đường.",
    format: "Trực tuyến kết hợp bài tập tình huống",
    tuition: "2.500.000 đồng/học viên",
    image: "/images/generated/about-gallery-workshop.webp",
    imageAlt: "Buổi workshop kỹ năng tâm lý học đường",
  },
  {
    slug: "ke-toan-truong-hoc-k32-hn",
    category: "Kế toán trường học sự nghiệp",
    university: "Đại học Nhân văn Hà Nội",
    code: "K32",
    title: "Kế toán trường học và đơn vị sự nghiệp công lập (Khóa 32)",
    teachers: "ThS. Phạm Thu Hà, ThS. Trần Quốc Bình",
    schedule: "07/2026 - 08/2026 | Cuối tuần",
    audience:
      "Nhân sự kế toán, hành chính tại trường học và đơn vị sự nghiệp cần cập nhật nghiệp vụ, hồ sơ và quy trình.",
    certificate: "Chứng nhận bồi dưỡng nghiệp vụ kế toán trường học.",
    format: "Online cuối tuần",
    tuition: "2.700.000 đồng/học viên",
    image: "/images/generated/registration-step-documents.webp",
    imageAlt: "Hồ sơ và tài liệu khóa kế toán trường học",
  },
  {
    slug: "ky-nang-song-k36-hcm",
    category: "Kỹ năng sống",
    university: "Đại học Nhân văn Hồ Chí Minh",
    code: "K36",
    title: "Phương pháp giảng dạy Giá trị sống và Kỹ năng sống (Khóa 36)",
    teachers: "PGS.TS Nguyễn Văn Tường, TS. Hồ Văn Phúc",
    schedule: "Dự kiến khai giảng 29/06/2026 | 14 buổi tối",
    audience:
      "Giáo viên, nhân sự giáo dục ngoài giờ, người tổ chức hoạt động trải nghiệm và kỹ năng sống cho học sinh.",
    certificate: "Chứng chỉ bồi dưỡng kỹ năng sống do đơn vị đào tạo liên kết cấp.",
    format: "Trực tuyến trên Google Meet",
    tuition: "3.000.000 đồng/học viên",
    image: "/images/generated/about-gallery-community.webp",
    imageAlt: "Cộng đồng học viên tham gia khóa kỹ năng sống",
  },
]

export const socialLinks: SocialLink[] = [
  { label: "Facebook Việt Tinh Nguyên", href: "https://www.facebook.com/tinhnguyen.com.vn/" },
  { label: "Website Việt Tinh Nguyên", href: "https://www.viettinhnguyen.vn/" },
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
    slug: "giam-200k-khoa-hoc-su-pham",
    title: "Hết tháng 7 - Giảm 200K cho các khóa học nghiệp vụ sư phạm!",
    meta: "16/5/2026",
    excerpt: "Cập nhật ưu đãi mới cho học viên đăng ký theo nhóm và đăng ký sớm.",
    tag: "Ưu đãi",
    image: "/images/generated/blog-news-offer.webp",
    imageAlt: "Học viên đang được tư vấn ưu đãi khóa học nghiệp vụ sư phạm",
    body: "Nhân dịp hè 2026, Việt Tinh Nguyên triển khai chương trình ưu đãi giảm 200.000 đồng học phí cho tất cả các khóa học nghiệp vụ sư phạm khai giảng trong tháng 7. Đây là cơ hội tốt để các giáo viên, giảng viên hoàn thiện hồ sơ chuyên môn với chi phí tiết kiệm nhất trong năm.\n\nƯu đãi áp dụng cho học viên đăng ký theo nhóm từ 2 người trở lên, hoặc đăng ký sớm trước ngày 20/7/2026. Các khóa học bao gồm: Nghiệp vụ Sư phạm bậc Tiểu học, THCS, THPT và Giáo dục Nghề nghiệp — tất cả đều được cấp chứng chỉ bởi Bộ Giáo dục và Đào tạo, có giá trị sử dụng toàn quốc.\n\nĐể đăng ký hoặc nhận tư vấn chi tiết, học viên liên hệ Phòng Đào tạo qua hotline 038.260.2840 hoặc để lại thông tin để tư vấn viên liên hệ lại trong vòng 24 giờ.",
  },
  {
    slug: "sap-nhap-truong-hoc-ca-nuoc",
    title: "Chính phủ định hướng sắp xếp, sáp nhập trường học trên cả nước.",
    meta: "16/5/2026",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Tin tức",
    image: "/images/generated/blog-news-policy.webp",
    imageAlt: "Giảng viên và học viên trao đổi về cập nhật chính sách giáo dục",
    body: "Bộ Giáo dục và Đào tạo vừa ban hành văn bản hướng dẫn các địa phương thực hiện lộ trình sắp xếp, sáp nhập các cơ sở giáo dục theo Nghị quyết của Chính phủ. Theo đó, nhiều trường tiểu học, THCS quy mô nhỏ tại vùng nông thôn sẽ được sáp nhập để tối ưu nguồn lực và nâng cao chất lượng giảng dạy.\n\nQuá trình sáp nhập đặt ra nhu cầu lớn về bồi dưỡng nghiệp vụ cho đội ngũ cán bộ quản lý và giáo viên: từ quản lý hành chính đến cập nhật chương trình dạy học tích hợp. Đây cũng là thời điểm nhiều giáo viên cần hoàn thiện các chứng chỉ còn thiếu để đáp ứng yêu cầu của đơn vị mới sau sáp nhập.\n\nViệt Tinh Nguyên đang mở các lớp bồi dưỡng nghiệp vụ phù hợp với lộ trình này. Liên hệ để được tư vấn khóa học phù hợp với nhu cầu của bạn.",
  },
  {
    slug: "hot-thang-7-uu-dai-su-pham",
    title: "Hot tháng 7 – Giảm 200K cho các khóa học nghiệp vụ sư phạm!",
    meta: "24/5/2026 · 2.8K lượt xem",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Ưu đãi",
    image: "/images/generated/offer-early-bird.webp",
    imageAlt: "Tư vấn viên hỗ trợ học viên đăng ký ưu đãi tháng 7",
    body: "Tháng 7 này, Việt Tinh Nguyên tiếp tục duy trì ưu đãi giảm 200.000 đồng cho tất cả khóa học nghiệp vụ sư phạm — một trong những chương trình được học viên đón nhận tích cực nhất từ đầu năm 2026 đến nay.\n\nCác khóa học trong diện ưu đãi bao gồm toàn bộ chương trình nghiệp vụ sư phạm từ bậc Tiểu học đến Đại học, học trực tuyến qua Google Meet, thời lượng 14 buổi linh hoạt vào cuối tuần. Chứng chỉ do các trường Đại học uy tín cấp, được Bộ GD&ĐT công nhận.\n\nHọc viên đã đăng ký trong tháng 6 nhưng chưa hoàn tất có thể liên hệ để được áp dụng mức giá ưu đãi này. Số lượng suất có hạn — đăng ký sớm để giữ chỗ.",
  },
  {
    slug: "bo-truong-ra-soat-hoi-thi",
    title: "Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.",
    meta: "24/5/2026 · 2.8K lượt xem",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Tin tức",
    image: "/images/generated/blog-news-teacher.webp",
    imageAlt: "Giáo viên tham gia buổi bồi dưỡng chuyên môn",
    body: "Bộ trưởng Bộ Giáo dục và Đào tạo Hoàng Minh Sơn vừa chỉ đạo rà soát toàn bộ các hội thi, cuộc thi dành cho giáo viên trong năm học 2025–2026. Mục tiêu là cắt giảm các hội thi hình thức, trả lại thời gian để giáo viên tập trung vào công tác giảng dạy và nâng cao chuyên môn thực chất.\n\nTheo chỉ đạo, các Sở GD&ĐT cần rà soát và chỉ giữ lại những hội thi thực sự có giá trị bồi dưỡng chuyên môn, gắn với yêu cầu thực tiễn của từng cấp học. Việc cắt giảm hội thi dự kiến giúp giáo viên tiết kiệm từ 20–30% thời gian chuẩn bị hồ sơ mỗi học kỳ.\n\nChủ trương này cũng phù hợp với xu hướng đầu tư vào các chứng chỉ nghiệp vụ có giá trị lâu dài thay vì các giải thưởng ngắn hạn. Việt Tinh Nguyên đồng hành cùng giáo viên trong hành trình hoàn thiện hồ sơ chuyên môn đúng hướng.",
  },
  {
    slug: "lich-khai-giang-he-2026",
    title: "Lịch khai giảng các lớp bồi dưỡng nghiệp vụ hè 2026.",
    meta: "24/5/2026 · 2.8K lượt xem",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Sự kiện",
    image: "/images/generated/blog-news-schedule.webp",
    imageAlt: "Lớp học trực tuyến chuẩn bị khai giảng mùa hè",
    body: "Việt Tinh Nguyên công bố lịch khai giảng các lớp bồi dưỡng nghiệp vụ trong mùa hè 2026. Đây là thời điểm lý tưởng để thầy cô tranh thủ thời gian nghỉ hè hoàn thiện các chứng chỉ còn thiếu trước năm học mới.\n\nCác lớp dự kiến khai giảng trong tháng 6–7/2026 bao gồm: Nghiệp vụ Văn thư – Lưu trữ (Khóa 30), Tâm lý học đường, Kỹ năng sống, Nghiệp vụ Sư phạm các cấp. Tất cả đều học trực tuyến, lịch học linh hoạt vào buổi tối hoặc cuối tuần để không ảnh hưởng đến công việc.\n\nĐăng ký sớm trước ngày 10/6/2026 để nhận ưu đãi học phí và được xếp lịch theo nhóm cùng đồng nghiệp. Liên hệ hotline 038.260.2840 để được tư vấn và gửi hồ sơ.",
  },
  {
    slug: "hoc-online-hieu-qua-viet-tinh-nguyen",
    title: "Học online vẫn tốt như offline khi có lộ trình và hỗ trợ đúng lúc.",
    meta: "24/5/2026 · 2.8K lượt xem",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Cộng đồng",
    image: "/images/generated/blog-news-online.webp",
    imageAlt: "Học viên học online với giảng viên hỗ trợ từ xa",
    body: "Nhiều giáo viên ban đầu còn e ngại khi học trực tuyến, lo lắng về chất lượng và khả năng tương tác với giảng viên. Tuy nhiên, sau hơn 500 khóa học được tổ chức tại Việt Tinh Nguyên, kết quả cho thấy tỷ lệ hoàn thành và hài lòng của học viên online không thua kém học trực tiếp.\n\nBí quyết nằm ở ba yếu tố: lộ trình học tập rõ ràng với tài liệu chuẩn bị trước, giảng viên chủ động tương tác qua Google Meet, và đội ngũ hỗ trợ học vụ phản hồi trong vòng 2 giờ cho mọi thắc mắc. Học viên ở các tỉnh xa như Cần Thơ, Đà Nẵng, Hải Phòng đều phản hồi tích cực về trải nghiệm học online.\n\nViệt Tinh Nguyên cam kết đồng hành cùng học viên từ ngày đầu đăng ký đến khi nhận chứng chỉ — học ở đâu cũng được, miễn là học đúng nơi.",
  },
]

export const offers: BlogPost[] = [
  {
    title: "Giảm 200K cho học viên đăng ký sớm khóa nghiệp vụ sư phạm.",
    meta: "Ưu đãi",
    tag: "Hot",
    image: "/images/generated/offer-early-bird.webp",
    imageAlt: "Học viên đăng ký sớm khóa học nghiệp vụ sư phạm",
  },
  {
    title: "Ưu đãi nhóm từ 2 người khi đăng ký cùng đồng nghiệp.",
    meta: "Ưu đãi",
    tag: "Nhóm",
    image: "/images/generated/offer-group.webp",
    imageAlt: "Nhóm học viên trao đổi về chương trình ưu đãi",
  },
  {
    title: "Tư vấn miễn phí lộ trình chứng chỉ phù hợp hồ sơ công việc.",
    meta: "Tư vấn",
    tag: "Tư vấn",
    image: "/images/generated/offer-consulting.webp",
    imageAlt: "Tư vấn viên hỗ trợ học viên chọn khóa học",
  },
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
