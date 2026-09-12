import type { Category, Course, University } from "@/lib/types"

const courseImages = {
  admin: "/images/generated/course-admin-office.jpg",
  classroom: "/images/generated/course-classroom.jpg",
  language: "/images/generated/course-online-language.jpg",
  psychology: "/images/generated/course-psychology-skills.jpg",
  teachers: "/images/generated/course-teachers.jpg",
  // Ảnh bàn giao (HOME-04) — chỉ gán cho đúng khoá mà ảnh mô tả, không dùng
  // xoay vòng cho khoá khác chủ đề.
  vanThuHcm: "/home/vtlthcm-home04-img.jpg",
  suPhamHn: "/home/nvsp-home04-img.jpg",
  suPhamHcm: "/home/nvsp1-home04-img.jpg",
} as const

export const categories: Category[] = [
  { id: "van-thu-luu-tru", label: "Văn thư lưu trữ" },
  { id: "bao-chi", label: "Báo chí" },
  { id: "tam-ly-hoc-duong", label: "Tâm lý học đường" },
  { id: "ke-toan-truong-hoc", label: "Kế toán trường học sự nghiệp" },
  { id: "ky-nang-song", label: "Kỹ năng sống" },
  { id: "chuyen-vien", label: "Chuyên viên" },
  { id: "chuyen-vien-chinh", label: "Chuyên viên chính" },
  { id: "ke-toan-vien", label: "Kế toán viên" },
  { id: "quan-ly-giao-duc", label: "Quản lý giáo dục" },
  { id: "nghiep-vu-su-pham", label: "Nghiệp vụ sư phạm" },
  { id: "tieng-anh-chung-chi", label: "Tiếng Anh chứng chỉ" },
  { id: "quan-tri-nhan-su", label: "Quản trị nhân sự" },
]

export const universities: University[] = [
  {
    id: "nhan-van-hcm",
    shortName: "Đại học Nhân văn\nHồ Chí Minh",
    fullName: "Trường ĐH Khoa học Xã hội và Nhân văn, ĐHQG-HCM",
  },
  {
    id: "nhan-van-hn",
    shortName: "Đại học Nhân văn\nHà Nội",
    fullName: "Trường ĐH Khoa học Xã hội và Nhân văn, ĐHQG Hà Nội",
  },
  {
    id: "dh-noi-vu",
    shortName: "Đại học Nội vụ\nHà Nội",
    fullName: "Trường Đại học Nội vụ Hà Nội",
  },
  {
    id: "dh-sai-gon",
    shortName: "Đại học\nSài Gòn",
    fullName: "Trường Đại học Sài Gòn",
  },
  {
    id: "dh-vinh",
    shortName: "Đại học\nVinh",
    fullName: "Trường Đại học Vinh",
  },
  {
    id: "dh-su-pham-hn",
    shortName: "Đại học Sư phạm\nHà Nội",
    fullName: "Trường Đại học Sư phạm Hà Nội",
  },
]

/**
 * Mock data: 1 khoá / danh mục. Một số khoá có `registrationDeadline` ở tương lai
 * (so với 2026-06-06) để hiển thị ở homepage kèm countdown.
 */
export const courses: Course[] = [
  {
    slug: "nghiep-vu-van-thu-luu-tru",
    title: "Nghiệp vụ Văn thư – Lưu trữ",
    categoryId: "van-thu-luu-tru",
    universityId: "nhan-van-hcm",
    summary:
      "Bồi dưỡng nghiệp vụ văn thư – lưu trữ cho cán bộ đang công tác tại cơ quan, tổ chức hành chính sự nghiệp.",
    image: courseImages.vanThuHcm,
    registrationDeadline: "2026-07-10",
    instructors:
      "**Giảng viên:** ThS. Hoàng Quang Trường, ThS. Lê Thị Thái, ThS. Nguyễn Trọng Tín, ThS. Nguyễn Hoài An.",
    info: [
      "**Đối tượng học:** người đang làm việc trong lĩnh vực văn thư – lưu trữ chưa có văn bằng đúng chuyên ngành, cần chứng chỉ nghiệp vụ để hoàn thiện hồ sơ.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.000.000 đồng/học viên (giảm thêm 200.000 đồng học phí theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Tổng quan về công tác văn thư và lưu trữ.",
      "**Chuyên đề 2:** Soạn thảo và quản lý văn bản hành chính.",
      "**Chuyên đề 3:** Lập hồ sơ và nộp lưu hồ sơ vào lưu trữ cơ quan.",
      "**Chuyên đề 4:** Ứng dụng công nghệ thông tin trong văn thư – lưu trữ.",
    ].join("\n\n"),
    cohorts: [
      { code: "K34", startDate: "2026-06-29", schedule: "14 buổi, 18g30 – 21g30, học thứ 2 – 4 – 6." },
      { code: "K35", startDate: "2026-08-10", schedule: "14 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
      { code: "K36", startDate: "2026-09-07", schedule: "14 buổi, sáng thứ 7 – chủ nhật." },
      { code: "K37", startDate: "2026-10-05", schedule: "14 buổi, 19g00 – 21g30, học thứ 2 – 4 – 6." },
      { code: "K38", startDate: "2026-11-02", schedule: "14 buổi, chiều thứ 7 – chủ nhật." },
      { code: "K39", startDate: "2026-12-07", schedule: "14 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
    ],
  },
  {
    slug: "nghiep-vu-bao-chi",
    title: "Nghiệp vụ Báo chí – Truyền thông",
    categoryId: "bao-chi",
    universityId: "nhan-van-hn",
    summary:
      "Trang bị kỹ năng viết tin, bài, phỏng vấn và sản xuất nội dung truyền thông hiện đại.",
    image: courseImages.classroom,
    registrationDeadline: "2026-05-20",
    instructors: "**Giảng viên:** TS. Trần Minh Hải, ThS. Phạm Thu Hương, Nhà báo Lê Quốc Bảo.",
    info: [
      "**Đối tượng học:** cán bộ truyền thông, người làm nội dung tại cơ quan, doanh nghiệp muốn chuẩn hoá nghiệp vụ báo chí.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.200.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Cơ sở lý luận báo chí – truyền thông.",
      "**Chuyên đề 2:** Kỹ năng viết tin và bài phản ánh.",
      "**Chuyên đề 3:** Kỹ năng phỏng vấn và xây dựng đề tài.",
      "**Chuyên đề 4:** Sản xuất nội dung đa phương tiện.",
    ].join("\n\n"),
    cohorts: [
      { code: "K33", startDate: "2026-06-15", schedule: "12 buổi, 18g30 – 21g00, học thứ 3 – 5." },
    ],
  },
  {
    slug: "tam-ly-hoc-duong",
    title: "Tư vấn Tâm lý học đường",
    categoryId: "tam-ly-hoc-duong",
    universityId: "nhan-van-hcm",
    summary:
      "Bồi dưỡng năng lực tư vấn, hỗ trợ tâm lý cho học sinh trong trường học.",
    image: courseImages.psychology,
    registrationDeadline: "2026-07-05",
    instructors: "**Giảng viên:** PGS.TS Nguyễn Văn Tường, TS. Phan Công Khanh, TS. Hồ Văn Phúc.",
    info: [
      "**Đối tượng học:** giáo viên, cán bộ phụ trách công tác tư vấn tâm lý trong nhà trường.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.000.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Tâm lý học lứa tuổi học sinh.",
      "**Chuyên đề 2:** Kỹ năng tham vấn và tư vấn học đường.",
      "**Chuyên đề 3:** Phòng ngừa và can thiệp khủng hoảng tâm lý.",
      "**Chuyên đề 4:** Phối hợp gia đình – nhà trường trong hỗ trợ học sinh.",
    ].join("\n\n"),
    cohorts: [
      { code: "K32", startDate: "2026-06-22", schedule: "14 buổi, 18g30 – 21g30, học thứ 2 – 4 – 6." },
      { code: "K36", startDate: "2026-09-05", schedule: "14 buổi, sáng thứ 7 – chủ nhật." },
    ],
  },
  {
    slug: "ke-toan-truong-hoc-su-nghiep",
    title: "Kế toán Trường học – Đơn vị sự nghiệp",
    categoryId: "ke-toan-truong-hoc",
    universityId: "nhan-van-hcm",
    summary:
      "Nghiệp vụ kế toán theo chế độ kế toán hành chính sự nghiệp dành cho trường học.",
    image: courseImages.admin,
    registrationDeadline: "2026-04-30",
    instructors: "**Giảng viên:** ThS. Đỗ Thị Lan, ThS. Vũ Hồng Phúc.",
    info: [
      "**Đối tượng học:** kế toán đang công tác tại các trường học, đơn vị sự nghiệp công lập.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.500.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Chế độ kế toán hành chính sự nghiệp.",
      "**Chuyên đề 2:** Lập dự toán và quyết toán ngân sách.",
      "**Chuyên đề 3:** Quản lý tài sản và nguồn kinh phí.",
      "**Chuyên đề 4:** Báo cáo tài chính đơn vị sự nghiệp.",
    ].join("\n\n"),
    cohorts: [
      { code: "K33", startDate: "2026-05-18", schedule: "12 buổi, 18g30 – 21g00, học thứ 2 – 4." },
    ],
  },
  {
    slug: "phuong-phap-gia-tri-song-ky-nang-song",
    title: "Phương pháp giảng dạy Giá trị sống và Kỹ năng sống",
    categoryId: "ky-nang-song",
    universityId: "nhan-van-hcm",
    summary:
      "Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ gắn với giá trị sống – kỹ năng sống.",
    image: courseImages.psychology,
    registrationDeadline: "2026-06-26",
    instructors:
      "**Giảng viên:** PGS.TS Nguyễn Văn Tường, TS. Nguyễn Viên Thông, TS. Phan Công Khanh, TS. Khổng Quang, TS. Hồ Văn Phúc.",
    info: [
      "**Đối tượng học:** giáo viên, người làm công tác giáo dục muốn bổ sung phương pháp giảng dạy giá trị sống – kỹ năng sống.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị sử dụng lâu dài trên toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.000.000 đồng/học viên (giảm thêm 200.000 đồng học phí theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Tổng quan về giá trị sống và kỹ năng sống.",
      "**Chuyên đề 2:** Phương pháp và kỹ thuật giảng dạy giá trị sống và kỹ năng sống.",
      "**Chuyên đề 3:** Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ.",
      "**Chuyên đề 4:** Hướng dẫn thiết kế giáo án và thực hành.",
    ].join("\n\n"),
    cohorts: [
      { code: "T18", startDate: "2026-06-29", schedule: "14 buổi, 18g30 – 21g30, học thứ 2 – 4 – 6." },
      { code: "T19", startDate: "2026-07-13", schedule: "14 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
      { code: "T20", startDate: "2026-08-03", schedule: "14 buổi, sáng thứ 7 – chủ nhật." },
      { code: "T21", startDate: "2026-08-24", schedule: "14 buổi, 19g00 – 21g30, học thứ 2 – 4 – 6." },
      { code: "T22", startDate: "2026-09-14", schedule: "14 buổi, chiều thứ 7 – chủ nhật." },
      { code: "T23", startDate: "2026-10-05", schedule: "14 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
    ],
  },
  {
    slug: "boi-duong-chuyen-vien",
    title: "Bồi dưỡng ngạch Chuyên viên",
    categoryId: "chuyen-vien",
    universityId: "nhan-van-hn",
    summary:
      "Chương trình bồi dưỡng tiêu chuẩn ngạch chuyên viên cho cán bộ, công chức, viên chức.",
    image: courseImages.admin,
    registrationDeadline: "2026-07-20",
    instructors: "**Giảng viên:** TS. Nguyễn Đức Anh, ThS. Trần Bảo Long.",
    info: [
      "**Đối tượng học:** công chức, viên chức chuẩn bị thi hoặc xét nâng ngạch chuyên viên.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 2.800.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Nhà nước và pháp luật.",
      "**Chuyên đề 2:** Hành chính nhà nước và công vụ.",
      "**Chuyên đề 3:** Kỹ năng soạn thảo văn bản hành chính.",
      "**Chuyên đề 4:** Kỹ năng làm việc và xử lý tình huống công vụ.",
    ].join("\n\n"),
    cohorts: [
      { code: "K35", startDate: "2026-07-27", schedule: "16 buổi, sáng thứ 7 – chủ nhật." },
    ],
  },
  {
    slug: "boi-duong-chuyen-vien-chinh",
    title: "Bồi dưỡng ngạch Chuyên viên chính",
    categoryId: "chuyen-vien-chinh",
    universityId: "nhan-van-hn",
    summary:
      "Chương trình bồi dưỡng tiêu chuẩn ngạch chuyên viên chính dành cho cán bộ quản lý.",
    image: courseImages.admin,
    registrationDeadline: "2026-05-10",
    instructors: "**Giảng viên:** PGS.TS Lê Minh Quân, TS. Đặng Thị Hồng.",
    info: [
      "**Đối tượng học:** công chức, viên chức giữ ngạch chuyên viên chuẩn bị nâng ngạch chuyên viên chính.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.800.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Quản lý nhà nước nâng cao.",
      "**Chuyên đề 2:** Hoạch định và phân tích chính sách công.",
      "**Chuyên đề 3:** Quản lý nguồn nhân lực khu vực công.",
      "**Chuyên đề 4:** Kỹ năng lãnh đạo, quản lý cấp phòng.",
    ].join("\n\n"),
    cohorts: [
      { code: "K32", startDate: "2026-05-25", schedule: "16 buổi, tối thứ 2 – 4 – 6." },
    ],
  },
  {
    slug: "boi-duong-ke-toan-vien",
    title: "Bồi dưỡng ngạch Kế toán viên",
    categoryId: "ke-toan-vien",
    universityId: "nhan-van-hcm",
    summary:
      "Bồi dưỡng tiêu chuẩn chức danh nghề nghiệp ngạch kế toán viên.",
    image: courseImages.admin,
    registrationDeadline: "2026-08-01",
    instructors: "**Giảng viên:** ThS. Nguyễn Thị Mai, ThS. Bùi Quang Khải.",
    info: [
      "**Đối tượng học:** kế toán đang làm việc tại cơ quan, đơn vị muốn hoàn thiện tiêu chuẩn ngạch kế toán viên.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.300.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Pháp luật về kế toán và ngân sách.",
      "**Chuyên đề 2:** Nghiệp vụ kế toán theo chức danh.",
      "**Chuyên đề 3:** Kiểm tra, kiểm soát nội bộ.",
      "**Chuyên đề 4:** Ứng dụng phần mềm kế toán.",
    ].join("\n\n"),
    cohorts: [
      { code: "K36", startDate: "2026-08-15", schedule: "12 buổi, tối thứ 3 – 5." },
    ],
  },
  {
    slug: "boi-duong-quan-ly-giao-duc",
    title: "Bồi dưỡng Quản lý giáo dục",
    categoryId: "quan-ly-giao-duc",
    universityId: "nhan-van-hcm",
    summary:
      "Nâng cao năng lực quản lý cho cán bộ quản lý cơ sở giáo dục các cấp.",
    image: courseImages.teachers,
    registrationDeadline: "2026-07-15",
    instructors: "**Giảng viên:** PGS.TS Trần Thị Hương, TS. Lê Hoàng Nam.",
    info: [
      "**Đối tượng học:** hiệu trưởng, phó hiệu trưởng, cán bộ quy hoạch chức danh quản lý giáo dục.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.500.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Đường lối, chính sách phát triển giáo dục.",
      "**Chuyên đề 2:** Quản lý nhà trường và quản trị cơ sở giáo dục.",
      "**Chuyên đề 3:** Quản lý hoạt động dạy học và giáo dục.",
      "**Chuyên đề 4:** Quản lý tài chính, cơ sở vật chất trường học.",
    ].join("\n\n"),
    cohorts: [
      { code: "K34", startDate: "2026-07-22", schedule: "16 buổi, sáng thứ 7 – chủ nhật." },
    ],
  },
  {
    slug: "nghiep-vu-su-pham",
    title: "Nghiệp vụ Sư phạm",
    categoryId: "nghiep-vu-su-pham",
    universityId: "nhan-van-hn",
    summary:
      "Bồi dưỡng nghiệp vụ sư phạm cho giảng viên, giáo viên các cấp và giáo dục nghề nghiệp.",
    image: courseImages.suPhamHn,
    registrationDeadline: "2026-07-20",
    instructors: "**Giảng viên:** PGS.TS Nguyễn Thị Bình, TS. Hoàng Văn Cường.",
    info: [
      "**Đối tượng học:** người có nhu cầu giảng dạy nhưng chưa có chứng chỉ nghiệp vụ sư phạm.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, được Bộ GD&ĐT công nhận, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.000.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Tâm lý học và giáo dục học đại cương.",
      "**Chuyên đề 2:** Lý luận và phương pháp dạy học.",
      "**Chuyên đề 3:** Phát triển chương trình và tổ chức quá trình dạy học.",
      "**Chuyên đề 4:** Kiểm tra, đánh giá kết quả học tập.",
    ].join("\n\n"),
    cohorts: [
      { code: "K35", startDate: "2026-07-27", schedule: "14 buổi, tối thứ 2 – 4 – 6." },
      { code: "K36", startDate: "2026-09-12", schedule: "14 buổi, sáng thứ 7 – chủ nhật." },
      { code: "K37", startDate: "2026-08-17", schedule: "14 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
      { code: "K38", startDate: "2026-10-19", schedule: "14 buổi, chiều thứ 7 – chủ nhật." },
      { code: "K39", startDate: "2026-11-09", schedule: "14 buổi, 19g00 – 21g30, học thứ 2 – 4 – 6." },
    ],
  },
  {
    slug: "tieng-anh-chung-chi-a2-b1",
    title: "Tiếng Anh chứng chỉ A2 – B1 (khung 6 bậc)",
    categoryId: "tieng-anh-chung-chi",
    universityId: "nhan-van-hcm",
    summary:
      "Luyện thi và cấp chứng chỉ năng lực tiếng Anh theo khung năng lực ngoại ngữ 6 bậc.",
    image: courseImages.language,
    registrationDeadline: "2026-05-30",
    instructors: "**Giảng viên:** ThS. Nguyễn Khánh Vy, ThS. Trần Đức Thịnh.",
    info: [
      "**Đối tượng học:** cán bộ, viên chức, học viên cần chứng chỉ tiếng Anh để hoàn thiện hồ sơ.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, theo khung năng lực ngoại ngữ 6 bậc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 2.500.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Ngữ pháp và từ vựng nền tảng.",
      "**Chuyên đề 2:** Kỹ năng Nghe – Nói.",
      "**Chuyên đề 3:** Kỹ năng Đọc – Viết.",
      "**Chuyên đề 4:** Luyện đề và chiến lược làm bài thi.",
    ].join("\n\n"),
    cohorts: [
      { code: "K33", startDate: "2026-06-08", schedule: "20 buổi, tối thứ 3 – 5 – 7." },
    ],
  },
  {
    slug: "quan-tri-nhan-su",
    title: "Nghiệp vụ Quản trị nhân sự",
    categoryId: "quan-tri-nhan-su",
    universityId: "nhan-van-hn",
    summary:
      "Trang bị kiến thức và kỹ năng quản trị nguồn nhân lực cho cán bộ phụ trách nhân sự.",
    image: courseImages.classroom,
    registrationDeadline: "2026-08-10",
    instructors: "**Giảng viên:** TS. Phạm Hữu Nghĩa, ThS. Ngô Thanh Huyền.",
    info: [
      "**Đối tượng học:** cán bộ nhân sự, người chuẩn bị đảm nhận công tác quản trị nhân lực.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.200.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Tổng quan quản trị nguồn nhân lực.",
      "**Chuyên đề 2:** Tuyển dụng và đào tạo nhân sự.",
      "**Chuyên đề 3:** Đánh giá hiệu suất và đãi ngộ.",
      "**Chuyên đề 4:** Pháp luật lao động và quan hệ lao động.",
    ].join("\n\n"),
    cohorts: [
      { code: "K36", startDate: "2026-08-24", schedule: "12 buổi, tối thứ 2 – 4." },
    ],
  },
  {
    slug: "nghiep-vu-van-thu-luu-tru-hn",
    title: "Nghiệp vụ Văn thư – Lưu trữ (hệ phía Bắc)",
    categoryId: "van-thu-luu-tru",
    universityId: "nhan-van-hn",
    summary:
      "Khóa văn thư – lưu trữ do Trường ĐH KHXH&NV Hà Nội cấp chứng chỉ, lịch học đa dạng theo nhiều đợt.",
    image: courseImages.admin,
    registrationDeadline: "2026-07-25",
    instructors: "**Giảng viên:** TS. Lê Thị Hồng, ThS. Nguyễn Bá Cường, ThS. Đỗ Mạnh Hà.",
    info: [
      "**Đối tượng học:** cán bộ văn thư – lưu trữ khu vực phía Bắc cần chứng chỉ nghiệp vụ để hoàn thiện hồ sơ.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.000.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Tổng quan về công tác văn thư và lưu trữ.",
      "**Chuyên đề 2:** Soạn thảo và quản lý văn bản hành chính.",
      "**Chuyên đề 3:** Lập hồ sơ và nộp lưu hồ sơ vào lưu trữ cơ quan.",
      "**Chuyên đề 4:** Số hóa và quản lý tài liệu điện tử.",
    ].join("\n\n"),
    cohorts: [
      { code: "V20", startDate: "2026-07-06", schedule: "14 buổi, 18g30 – 21g30, học thứ 2 – 4 – 6." },
      { code: "V21", startDate: "2026-08-10", schedule: "14 buổi, sáng thứ 7 – chủ nhật." },
      { code: "V22", startDate: "2026-09-07", schedule: "14 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
      { code: "V23", startDate: "2026-10-12", schedule: "14 buổi, chiều thứ 7 – chủ nhật." },
      { code: "V24", startDate: "2026-11-02", schedule: "14 buổi, 19g00 – 21g30, học thứ 2 – 4 – 6." },
    ],
  },
  {
    slug: "van-thu-luu-tru-chuyen-sau",
    title: "Nghiệp vụ Văn thư – Lưu trữ (chuyên sâu)",
    categoryId: "van-thu-luu-tru",
    universityId: "dh-noi-vu",
    summary:
      "Khóa chuyên sâu về quản lý hồ sơ và lưu trữ tài liệu, do Trường Đại học Nội vụ Hà Nội cấp chứng chỉ.",
    image: courseImages.admin,
    registrationDeadline: "2026-07-12",
    instructors: "**Giảng viên:** PGS.TS Nguyễn Thị Kim Bình, TS. Trần Văn Quý, ThS. Lê Hồng Sơn.",
    info: [
      "**Đối tượng học:** cán bộ văn thư – lưu trữ muốn nâng cao nghiệp vụ quản lý hồ sơ và tài liệu lưu trữ.",
      "**Chứng chỉ:** do Trường Đại học Nội vụ Hà Nội cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.200.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Hệ thống văn bản quản lý nhà nước về lưu trữ.",
      "**Chuyên đề 2:** Nghiệp vụ chỉnh lý và xác định giá trị tài liệu.",
      "**Chuyên đề 3:** Bảo quản và khai thác tài liệu lưu trữ.",
      "**Chuyên đề 4:** Lưu trữ tài liệu điện tử và số hóa.",
    ].join("\n\n"),
    cohorts: [
      { code: "T30", startDate: "2026-07-20", schedule: "16 buổi, 18g30 – 21g30, học thứ 2 – 4 – 6." },
      { code: "T31", startDate: "2026-08-24", schedule: "16 buổi, sáng thứ 7 – chủ nhật." },
      { code: "T32", startDate: "2026-09-21", schedule: "16 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
      { code: "T33", startDate: "2026-10-19", schedule: "16 buổi, chiều thứ 7 – chủ nhật." },
      { code: "T34", startDate: "2026-11-16", schedule: "16 buổi, 19g00 – 21g30, học thứ 2 – 4 – 6." },
      { code: "T35", startDate: "2026-12-14", schedule: "16 buổi, sáng thứ 7 – chủ nhật." },
    ],
  },
  {
    slug: "van-thu-luu-tru-co-ban",
    title: "Nghiệp vụ Văn thư – Lưu trữ (cơ bản)",
    categoryId: "van-thu-luu-tru",
    universityId: "dh-sai-gon",
    summary:
      "Khóa nhập môn văn thư – lưu trữ cho người mới, do Trường Đại học Sài Gòn cấp chứng chỉ. Khóa nhập môn văn thư – lưu trữ cho người mới, do Trường Đại học Sài Gòn cấp chứng chỉ.",
    image: courseImages.admin,
    registrationDeadline: "2026-06-18",
    instructors: "**Giảng viên:** ThS. Phạm Thị Ngọc, ThS. Đoàn Minh Trí.",
    info: [
      "**Đối tượng học:** người mới bắt đầu công tác văn thư hoặc cần kiến thức nền tảng về lưu trữ.",
      "**Chứng chỉ:** do Trường Đại học Sài Gòn cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 2.800.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Tổng quan về công tác văn thư.",
      "**Chuyên đề 2:** Soạn thảo và quản lý văn bản.",
      "**Chuyên đề 3:** Lập hồ sơ công việc.",
      "**Chuyên đề 4:** Giao nộp hồ sơ vào lưu trữ cơ quan.",
    ].join("\n\n"),
    cohorts: [
      { code: "V30", startDate: "2026-06-27", schedule: "12 buổi, 18g30 – 21g00, học thứ 3 – 5." },
      { code: "V31", startDate: "2026-08-01", schedule: "12 buổi, sáng thứ 7 – chủ nhật." },
      { code: "V32", startDate: "2026-09-12", schedule: "12 buổi, 18g30 – 21g00, học thứ 2 – 4." },
    ],
  },
  {
    slug: "van-thu-luu-tru-nang-cao",
    title: "Nghiệp vụ Văn thư – Lưu trữ (nâng cao)",
    categoryId: "van-thu-luu-tru",
    universityId: "dh-vinh",
    summary:
      "Khóa nâng cao dành cho cán bộ lưu trữ khu vực miền Trung, do Trường Đại học Vinh cấp chứng chỉ.",
    image: courseImages.admin,
    registrationDeadline: "2026-08-08",
    instructors: "**Giảng viên:** TS. Hoàng Đình Phú, ThS. Nguyễn Thị Hoa.",
    info: [
      "**Đối tượng học:** cán bộ văn thư – lưu trữ khu vực miền Trung đã có kinh nghiệm, cần nâng cao nghiệp vụ.",
      "**Chứng chỉ:** do Trường Đại học Vinh cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.000.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Quản lý văn bản đi – đến nâng cao.",
      "**Chuyên đề 2:** Tổ chức khoa học tài liệu lưu trữ.",
      "**Chuyên đề 3:** Xác định giá trị và tiêu hủy tài liệu hết giá trị.",
      "**Chuyên đề 4:** Ứng dụng phần mềm quản lý văn thư – lưu trữ.",
    ].join("\n\n"),
    cohorts: [
      { code: "K46", startDate: "2026-08-17", schedule: "14 buổi, 18g30 – 21g30, học thứ 2 – 4 – 6." },
      { code: "K47", startDate: "2026-09-28", schedule: "14 buổi, sáng thứ 7 – chủ nhật." },
      { code: "K48", startDate: "2026-11-09", schedule: "14 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
    ],
  },
  {
    slug: "nghiep-vu-su-pham-hcm",
    title: "Nghiệp vụ Sư phạm (hệ phía Nam)",
    categoryId: "nghiep-vu-su-pham",
    universityId: "nhan-van-hcm",
    summary:
      "Khóa nghiệp vụ sư phạm do Trường ĐH KHXH&NV TP.HCM cấp chứng chỉ, nhiều đợt khai giảng trong năm.",
    image: courseImages.suPhamHcm,
    registrationDeadline: "2026-07-18",
    instructors: "**Giảng viên:** PGS.TS Trần Văn Hùng, TS. Lê Thị Mỹ Dung, ThS. Phạm Quốc Toản.",
    info: [
      "**Đối tượng học:** người có nhu cầu giảng dạy tại khu vực phía Nam nhưng chưa có chứng chỉ nghiệp vụ sư phạm.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG-HCM cấp, được Bộ GD&ĐT công nhận, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.000.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Tâm lý học và giáo dục học đại cương.",
      "**Chuyên đề 2:** Lý luận và phương pháp dạy học.",
      "**Chuyên đề 3:** Phát triển chương trình và tổ chức quá trình dạy học.",
      "**Chuyên đề 4:** Kiểm tra, đánh giá kết quả học tập.",
    ].join("\n\n"),
    cohorts: [
      { code: "K40", startDate: "2026-07-25", schedule: "14 buổi, 18g30 – 21g30, học thứ 2 – 4 – 6." },
      { code: "K41", startDate: "2026-09-05", schedule: "14 buổi, sáng thứ 7 – chủ nhật." },
      { code: "K42", startDate: "2026-08-15", schedule: "14 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
      { code: "K43", startDate: "2026-10-10", schedule: "14 buổi, chiều thứ 7 – chủ nhật." },
      { code: "K44", startDate: "2026-11-14", schedule: "14 buổi, 19g00 – 21g30, học thứ 2 – 4 – 6." },
      { code: "K45", startDate: "2026-12-05", schedule: "14 buổi, sáng thứ 7 – chủ nhật." },
    ],
  },
  {
    slug: "tieng-anh-chung-chi-b1-b2",
    title: "Tiếng Anh chứng chỉ B1 – B2 (khung 6 bậc)",
    categoryId: "tieng-anh-chung-chi",
    universityId: "nhan-van-hn",
    summary:
      "Khóa luyện thi bậc B1 – B2 do Trường ĐH KHXH&NV Hà Nội cấp chứng chỉ, nhiều khung giờ học.",
    image: courseImages.language,
    registrationDeadline: "2026-06-20",
    instructors: "**Giảng viên:** ThS. Hoàng Thị Lan, ThS. Nguyễn Tuấn Kiệt.",
    info: [
      "**Đối tượng học:** học viên đã có nền tảng A2 – B1 muốn nâng lên bậc B2 để hoàn thiện hồ sơ.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, theo khung năng lực ngoại ngữ 6 bậc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 2.800.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Củng cố ngữ pháp và từ vựng bậc B1 – B2.",
      "**Chuyên đề 2:** Kỹ năng Nghe – Nói nâng cao.",
      "**Chuyên đề 3:** Kỹ năng Đọc – Viết học thuật.",
      "**Chuyên đề 4:** Luyện đề và chiến lược làm bài thi.",
    ].join("\n\n"),
    cohorts: [
      { code: "V14", startDate: "2026-06-28", schedule: "20 buổi, tối thứ 2 – 4 – 6." },
      { code: "V15", startDate: "2026-08-02", schedule: "20 buổi, tối thứ 3 – 5 – 7." },
      { code: "V16", startDate: "2026-09-13", schedule: "20 buổi, sáng thứ 7 – chủ nhật." },
    ],
  },
  {
    slug: "tu-van-tam-ly-hoc-duong-hn",
    title: "Tư vấn Tâm lý học đường (hệ phía Bắc)",
    categoryId: "tam-ly-hoc-duong",
    universityId: "nhan-van-hn",
    summary:
      "Khóa tâm lý học đường do Trường ĐH KHXH&NV Hà Nội cấp chứng chỉ.",
    image: courseImages.psychology,
    registrationDeadline: "2026-04-15",
    instructors: "**Giảng viên:** PGS.TS Đinh Thị Kim Thoa, TS. Nguyễn Hữu Long.",
    info: [
      "**Đối tượng học:** giáo viên, cán bộ phụ trách công tác tư vấn tâm lý tại các trường khu vực phía Bắc.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.000.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Tâm lý học lứa tuổi học sinh.",
      "**Chuyên đề 2:** Kỹ năng tham vấn và tư vấn học đường.",
      "**Chuyên đề 3:** Phòng ngừa và can thiệp khủng hoảng tâm lý.",
      "**Chuyên đề 4:** Phối hợp gia đình – nhà trường trong hỗ trợ học sinh.",
    ].join("\n\n"),
    cohorts: [
      { code: "T12", startDate: "2026-05-04", schedule: "14 buổi, tối thứ 2 – 4 – 6." },
      { code: "T13", startDate: "2026-06-01", schedule: "14 buổi, sáng thứ 7 – chủ nhật." },
    ],
  },
  {
    slug: "boi-duong-quan-ly-giao-duc-hn",
    title: "Bồi dưỡng Quản lý giáo dục (hệ phía Bắc)",
    categoryId: "quan-ly-giao-duc",
    universityId: "nhan-van-hn",
    summary:
      "Khóa quản lý giáo dục do Trường ĐH KHXH&NV Hà Nội cấp chứng chỉ, dành cho cán bộ quản lý các cấp.",
    image: courseImages.teachers,
    registrationDeadline: "2026-08-05",
    instructors: "**Giảng viên:** PGS.TS Nguyễn Thị Mỹ Lộc, TS. Trần Anh Tuấn.",
    info: [
      "**Đối tượng học:** hiệu trưởng, phó hiệu trưởng, cán bộ quy hoạch chức danh quản lý giáo dục.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.500.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Đường lối, chính sách phát triển giáo dục.",
      "**Chuyên đề 2:** Quản lý nhà trường và quản trị cơ sở giáo dục.",
      "**Chuyên đề 3:** Quản lý hoạt động dạy học và giáo dục.",
      "**Chuyên đề 4:** Quản lý tài chính, cơ sở vật chất trường học.",
    ].join("\n\n"),
    cohorts: [
      { code: "V25", startDate: "2026-08-16", schedule: "16 buổi, sáng thứ 7 – chủ nhật." },
      { code: "V26", startDate: "2026-09-20", schedule: "16 buổi, 18g30 – 21g30, học thứ 3 – 5 – 7." },
      { code: "V27", startDate: "2026-10-25", schedule: "16 buổi, chiều thứ 7 – chủ nhật." },
    ],
  },
  {
    slug: "boi-duong-ke-toan-vien-hn",
    title: "Bồi dưỡng ngạch Kế toán viên (hệ phía Bắc)",
    categoryId: "ke-toan-vien",
    universityId: "nhan-van-hn",
    summary:
      "Khóa kế toán viên do Trường ĐH KHXH&NV Hà Nội cấp chứng chỉ.",
    image: courseImages.admin,
    registrationDeadline: "2026-09-01",
    instructors: "**Giảng viên:** ThS. Trần Thị Hằng, ThS. Lê Văn Đức.",
    info: [
      "**Đối tượng học:** kế toán đang làm việc tại cơ quan, đơn vị khu vực phía Bắc muốn hoàn thiện tiêu chuẩn ngạch kế toán viên.",
      "**Chứng chỉ:** do Trường ĐH KHXH&NV, ĐHQG Hà Nội cấp, có giá trị toàn quốc.",
      "**Hình thức học:** trực tuyến trên Google Meet.",
      "**Học phí:** 3.300.000 đồng/học viên (giảm thêm 200.000 đồng theo nhóm 2 người).",
    ].join("\n\n"),
    syllabus: [
      "**Chuyên đề 1:** Pháp luật về kế toán và ngân sách.",
      "**Chuyên đề 2:** Nghiệp vụ kế toán theo chức danh.",
      "**Chuyên đề 3:** Kiểm tra, kiểm soát nội bộ.",
      "**Chuyên đề 4:** Ứng dụng phần mềm kế toán.",
    ].join("\n\n"),
    cohorts: [
      { code: "T14", startDate: "2026-09-14", schedule: "12 buổi, tối thứ 3 – 5." },
      { code: "T15", startDate: "2026-10-19", schedule: "12 buổi, sáng thứ 7 – chủ nhật." },
    ],
  },
]
