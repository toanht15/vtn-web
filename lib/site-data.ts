import type { BlogPost, CourseCategory, FaqItem, ImageAsset, NavItem, OfferItem, PartnerBadge } from "@/lib/types"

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

export const siteImages = {
  hero: {
    src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=82",
    alt: "Nhóm học viên đang trao đổi trong buổi học nghiệp vụ",
  },
  coursePreview: {
    src: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=82",
    alt: "Học viên tham gia lớp học trực tuyến trên máy tính",
  },
  courseDetail: {
    src: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=82",
    alt: "Sổ tay và tài liệu trong một buổi học bồi dưỡng nghiệp vụ",
  },
  aboutCommunity: {
    src: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1200&q=82",
    alt: "Học viên tốt nghiệp cùng chứng chỉ đào tạo",
  },
  aboutClass: {
    src: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=82",
    alt: "Lớp học hiện đại với giảng viên và học viên",
  },
  aboutSupport: {
    src: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=82",
    alt: "Tư vấn viên hỗ trợ học viên lựa chọn khóa học",
  },
} satisfies Record<string, ImageAsset>

export const processSteps = [
  {
    label: "Đăng ký trực tuyến",
    description: "Để lại nhu cầu học tập, tư vấn viên xác nhận khóa phù hợp.",
    image: {
      src: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=760&q=82",
      alt: "Tư vấn viên ghi nhận thông tin đăng ký khóa học",
    },
  },
  {
    label: "Hoàn thiện hồ sơ",
    description: "Được hướng dẫn giấy tờ, học phí và lịch khai giảng rõ ràng.",
    image: {
      src: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=760&q=82",
      alt: "Hồ sơ và biểu mẫu đăng ký khóa học",
    },
  },
  {
    label: "Tham gia học",
    description: "Học online linh hoạt với tài liệu, nhắc lịch và hỗ trợ học vụ.",
    image: {
      src: "https://images.unsplash.com/photo-1584697964190-7383cbee8277?auto=format&fit=crop&w=760&q=82",
      alt: "Học viên tham gia lớp học online tại nhà",
    },
  },
  {
    label: "Nhận chứng chỉ",
    description: "Theo dõi tiến độ, nhận chứng chỉ và hoàn thiện hồ sơ chuyên môn.",
    image: {
      src: "https://images.unsplash.com/photo-1523289333742-be1143f6b766?auto=format&fit=crop&w=760&q=82",
      alt: "Học viên nhận chứng chỉ sau khi hoàn thành khóa học",
    },
  },
]

export const newsPosts: BlogPost[] = [
  {
    slug: "giam-200k-khoa-hoc-su-pham",
    title: "Giảm 200K cho các khóa học nghiệp vụ sư phạm – hết tháng 7.",
    meta: "16/5/2026",
    excerpt: "Cập nhật ưu đãi mới cho học viên đăng ký theo nhóm và đăng ký sớm.",
    tag: "Ưu đãi",
    image: {
      src: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=82",
      alt: "Nhóm học viên trao đổi về ưu đãi khóa học",
    },
    body: "Nhân dịp hè 2026, Việt Tinh Nguyên triển khai chương trình ưu đãi giảm 200.000 đồng học phí cho tất cả các khóa học nghiệp vụ sư phạm khai giảng trong tháng 7. Đây là cơ hội tốt để các giáo viên, giảng viên hoàn thiện hồ sơ chuyên môn với chi phí tiết kiệm nhất trong năm.\n\nƯu đãi áp dụng cho học viên đăng ký theo nhóm từ 2 người trở lên, hoặc đăng ký sớm trước ngày 20/7/2026. Các khóa học bao gồm: Nghiệp vụ Sư phạm bậc Tiểu học, THCS, THPT và Giáo dục Nghề nghiệp — tất cả đều được cấp chứng chỉ bởi Bộ Giáo dục và Đào tạo, có giá trị sử dụng toàn quốc.\n\nĐể đăng ký hoặc nhận tư vấn chi tiết, học viên liên hệ Phòng Đào tạo qua hotline 038.260.2840 hoặc để lại thông tin để tư vấn viên liên hệ lại trong vòng 24 giờ.",
  },
  {
    slug: "sap-nhap-truong-hoc-ca-nuoc",
    title: "Chính phủ định hướng sắp xếp, sáp nhập trường học trên cả nước.",
    meta: "02/5/2026",
    excerpt: "Những thay đổi trong hệ thống giáo dục và nhu cầu bồi dưỡng nghiệp vụ.",
    tag: "Tin tức",
    image: {
      src: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=82",
      alt: "Không gian làm việc giáo dục chuẩn bị cho thay đổi tổ chức",
    },
    body: "Bộ Giáo dục và Đào tạo vừa ban hành văn bản hướng dẫn các địa phương thực hiện lộ trình sắp xếp, sáp nhập các cơ sở giáo dục theo Nghị quyết của Chính phủ. Theo đó, nhiều trường tiểu học, THCS quy mô nhỏ tại vùng nông thôn sẽ được sáp nhập để tối ưu nguồn lực và nâng cao chất lượng giảng dạy.\n\nQuá trình sáp nhập đặt ra nhu cầu lớn về bồi dưỡng nghiệp vụ cho đội ngũ cán bộ quản lý và giáo viên: từ quản lý hành chính đến cập nhật chương trình dạy học tích hợp. Đây cũng là thời điểm nhiều giáo viên cần hoàn thiện các chứng chỉ còn thiếu để đáp ứng yêu cầu của đơn vị mới sau sáp nhập.\n\nViệt Tinh Nguyên đang mở các lớp bồi dưỡng nghiệp vụ phù hợp với lộ trình này. Liên hệ để được tư vấn khóa học phù hợp với nhu cầu của bạn.",
  },
  {
    slug: "hot-thang-7-uu-dai-su-pham",
    title: "Đăng ký nhóm 2 người trở lên: giảm thêm 15% học phí.",
    meta: "24/5/2026 · 2.8K lượt xem",
    excerpt: "Ưu đãi nhóm áp dụng cho tất cả khóa học khai giảng từ tháng 6 đến tháng 8.",
    tag: "Ưu đãi",
    image: {
      src: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=82",
      alt: "Nhóm học viên đăng ký khóa học cùng đồng nghiệp",
    },
    body: "Tháng 7 này, Việt Tinh Nguyên tiếp tục duy trì ưu đãi giảm 200.000 đồng cho tất cả khóa học nghiệp vụ sư phạm — một trong những chương trình được học viên đón nhận tích cực nhất từ đầu năm 2026 đến nay.\n\nCác khóa học trong diện ưu đãi bao gồm toàn bộ chương trình nghiệp vụ sư phạm từ bậc Tiểu học đến Đại học, học trực tuyến qua Google Meet, thời lượng 14 buổi linh hoạt vào cuối tuần. Chứng chỉ do các trường Đại học uy tín cấp, được Bộ GD&ĐT công nhận.\n\nHọc viên đã đăng ký trong tháng 6 nhưng chưa hoàn tất có thể liên hệ để được áp dụng mức giá ưu đãi này. Số lượng suất có hạn — đăng ký sớm để giữ chỗ.",
  },
  {
    slug: "bo-truong-ra-soat-hoi-thi",
    title: "Bộ trưởng Bộ GD&ĐT Hoàng Minh Sơn: Rà soát các hội thi để giáo viên tập trung vào chuyên môn.",
    meta: "13/5/2026 · 1.4K lượt xem",
    excerpt: "Xu hướng giảm hội thi hình thức, tập trung vào chứng chỉ nghiệp vụ có giá trị lâu dài.",
    tag: "Tin tức",
    image: {
      src: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=82",
      alt: "Giảng viên trình bày nội dung chuyên môn trước lớp",
    },
    body: "Bộ trưởng Bộ Giáo dục và Đào tạo Hoàng Minh Sơn vừa chỉ đạo rà soát toàn bộ các hội thi, cuộc thi dành cho giáo viên trong năm học 2025–2026. Mục tiêu là cắt giảm các hội thi hình thức, trả lại thời gian để giáo viên tập trung vào công tác giảng dạy và nâng cao chuyên môn thực chất.\n\nTheo chỉ đạo, các Sở GD&ĐT cần rà soát và chỉ giữ lại những hội thi thực sự có giá trị bồi dưỡng chuyên môn, gắn với yêu cầu thực tiễn của từng cấp học. Việc cắt giảm hội thi dự kiến giúp giáo viên tiết kiệm từ 20–30% thời gian chuẩn bị hồ sơ mỗi học kỳ.\n\nChủ trương này cũng phù hợp với xu hướng đầu tư vào các chứng chỉ nghiệp vụ có giá trị lâu dài thay vì các giải thưởng ngắn hạn. Việt Tinh Nguyên đồng hành cùng giáo viên trong hành trình hoàn thiện hồ sơ chuyên môn đúng hướng.",
  },
  {
    slug: "lich-khai-giang-he-2026",
    title: "Lịch khai giảng các lớp bồi dưỡng nghiệp vụ hè 2026.",
    meta: "09/5/2026 · 3.1K lượt xem",
    excerpt: "Danh sách các lớp dự kiến khai giảng tháng 6–7, học trực tuyến, lịch học linh hoạt.",
    tag: "Sự kiện",
    image: {
      src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=82",
      alt: "Lịch học và laptop chuẩn bị cho lớp bồi dưỡng trực tuyến",
    },
    body: "Việt Tinh Nguyên công bố lịch khai giảng các lớp bồi dưỡng nghiệp vụ trong mùa hè 2026. Đây là thời điểm lý tưởng để thầy cô tranh thủ thời gian nghỉ hè hoàn thiện các chứng chỉ còn thiếu trước năm học mới.\n\nCác lớp dự kiến khai giảng trong tháng 6–7/2026 bao gồm: Nghiệp vụ Văn thư – Lưu trữ (Khóa 30), Tâm lý học đường, Kỹ năng sống, Nghiệp vụ Sư phạm các cấp. Tất cả đều học trực tuyến, lịch học linh hoạt vào buổi tối hoặc cuối tuần để không ảnh hưởng đến công việc.\n\nĐăng ký sớm trước ngày 10/6/2026 để nhận ưu đãi học phí và được xếp lịch theo nhóm cùng đồng nghiệp. Liên hệ hotline 038.260.2840 để được tư vấn và gửi hồ sơ.",
  },
  {
    slug: "hoc-online-hieu-qua-viet-tinh-nguyen",
    title: "Học online vẫn tốt như offline khi có lộ trình và hỗ trợ đúng lúc.",
    meta: "19/5/2026 · 941 lượt xem",
    excerpt: "Hơn 500 khóa đã tổ chức — tỷ lệ hoàn thành của học viên online không thua kém học trực tiếp.",
    tag: "Cộng đồng",
    image: {
      src: "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?auto=format&fit=crop&w=900&q=82",
      alt: "Học viên học online hiệu quả qua màn hình máy tính",
    },
    body: "Nhiều giáo viên ban đầu còn e ngại khi học trực tuyến, lo lắng về chất lượng và khả năng tương tác với giảng viên. Tuy nhiên, sau hơn 500 khóa học được tổ chức tại Việt Tinh Nguyên, kết quả cho thấy tỷ lệ hoàn thành và hài lòng của học viên online không thua kém học trực tiếp.\n\nBí quyết nằm ở ba yếu tố: lộ trình học tập rõ ràng với tài liệu chuẩn bị trước, giảng viên chủ động tương tác qua Google Meet, và đội ngũ hỗ trợ học vụ phản hồi trong vòng 2 giờ cho mọi thắc mắc. Học viên ở các tỉnh xa như Cần Thơ, Đà Nẵng, Hải Phòng đều phản hồi tích cực về trải nghiệm học online.\n\nViệt Tinh Nguyên cam kết đồng hành cùng học viên từ ngày đầu đăng ký đến khi nhận chứng chỉ — học ở đâu cũng được, miễn là học đúng nơi.",
  },
]

export const offers: OfferItem[] = [
  {
    title: "Giảm 200K cho khóa nghiệp vụ sư phạm – hết tháng 7",
    meta: "Ưu đãi",
    tag: "Hot",
    image: {
      src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=82",
      alt: "Thông tin ưu đãi học phí trên bàn tư vấn",
    },
  },
  {
    title: "Đăng ký nhóm 2 người trở lên: giảm thêm 15% học phí",
    meta: "Ưu đãi",
    tag: "Ưu đãi",
    image: {
      src: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=82",
      alt: "Nhóm đồng nghiệp cùng thảo luận đăng ký khóa học",
    },
  },
  {
    title: "Đăng ký trước 20/7: nhận bộ tài liệu ôn thi miễn phí",
    meta: "Ưu đãi",
    tag: "Ưu đãi",
    image: {
      src: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=82",
      alt: "Bộ tài liệu học tập và sách tham khảo cho học viên",
    },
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
