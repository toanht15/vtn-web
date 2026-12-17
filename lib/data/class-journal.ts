import type { ClassJournalEntry, ClassProfileStat, StudentReview } from "@/lib/types"

// Nhật ký lớp học — dữ liệu MẪU dựng theo bản dựng v0.3 (VTN.journal), đã trỏ vào khoá + đợt
// có thật trong lib/data/courses.ts. Ảnh tạm dùng ảnh khoá học/minh hoạ; web thật lấy ảnh lớp.

const photo = {
  vanThu: "/home/vtlthcm-home04-img.webp",
  nvsp: "/home/nvsp-home04-img.webp",
  nvsp1: "/home/nvsp1-home04-img.webp",
  nvsp2: "/home/nvsp2-home04-img.webp",
  nvsp3: "/home/nvsp3-home04-img.webp",
  nvsp4: "/home/nvsp4-home04-img.webp",
  courseInfo: "/course/banner-course04-info.webp",
  blog: "/blog/banner-blog01-headbanner.webp",
  story3: "/about/minhhoa3-about03-story.webp",
  story4: "/about/minhhoa4-about03-story.webp",
  story5: "/about/minhhoa5-about03-story.webp",
  home: "/home/banner-home01-headbanner.webp",
} as const

export const classJournal: ClassJournalEntry[] = [
  {
    slug: "be-giang-van-thu-luu-tru-k37-tphcm-10-2026",
    type: "Bế giảng",
    courseSlug: "nghiep-vu-van-thu-luu-tru",
    cohortCode: "K37",
    date: "2026-10-18",
    place: "TP. Hồ Chí Minh",
    mode: "Trực tuyến qua Google Meet",
    students: 46,
    certificate: "Trường ĐH KHXH&NV, ĐHQG-HCM",
    title: "Bế giảng lớp Nghiệp vụ Văn thư – Lưu trữ khoá 37 tại TP.HCM",
    body: "Sau 14 buổi học buổi tối, 46 học viên lớp Nghiệp vụ Văn thư – Lưu trữ khoá 37 đã hoàn thành chương trình và tham dự buổi bế giảng trực tuyến.\n\nHọc viên chủ yếu là cán bộ văn thư tại các trường học, UBND phường và doanh nghiệp đang cần bổ sung chứng chỉ nghiệp vụ để hoàn thiện hồ sơ thi tuyển viên chức.",
    photos: [photo.vanThu, photo.courseInfo, photo.nvsp, photo.story3, photo.nvsp1],
  },
  {
    slug: "trao-chung-chi-nvsp-k43-10-2026",
    type: "Trao chứng chỉ",
    courseSlug: "nghiep-vu-su-pham-hcm",
    cohortCode: "K43",
    date: "2026-10-10",
    place: "TP. Hồ Chí Minh",
    mode: "Trực tiếp tại văn phòng tuyển sinh",
    students: 38,
    certificate: "Trường ĐH KHXH&NV, ĐHQG-HCM",
    title: "Trao chứng chỉ Nghiệp vụ sư phạm khoá 43",
    body: "38 học viên khoá 43 đã nhận chứng chỉ Nghiệp vụ sư phạm.\n\nPhần lớn học viên là kỹ sư, cử nhân chuyên ngành muốn chuyển sang giảng dạy tại các trường THCS, THPT và trung tâm.",
    photos: [photo.nvsp2, photo.story4, photo.nvsp3],
  },
  {
    slug: "buoi-hoc-thuc-hanh-van-thu-k37-09-2026",
    type: "Buổi học",
    courseSlug: "nghiep-vu-van-thu-luu-tru",
    cohortCode: "K37",
    date: "2026-09-24",
    place: "TP. Hồ Chí Minh",
    mode: "Trực tuyến qua Google Meet",
    students: 46,
    certificate: "Trường ĐH KHXH&NV, ĐHQG-HCM",
    title: "Buổi thực hành lập hồ sơ lưu trữ – lớp Văn thư khoá 37",
    body: "Buổi học thứ 9, học viên thực hành phân loại, lập và chỉnh lý hồ sơ trên bộ tài liệu mẫu, sau đó trình bày cách làm của nhóm để giảng viên góp ý.",
    photos: [photo.blog, photo.nvsp],
  },
  {
    slug: "be-giang-tam-ly-hoc-duong-k36-10-2026",
    type: "Bế giảng",
    courseSlug: "tam-ly-hoc-duong",
    cohortCode: "K36",
    date: "2026-10-30",
    place: "TP. Hồ Chí Minh",
    mode: "Trực tuyến qua Google Meet",
    students: 33,
    certificate: "Trường ĐH KHXH&NV, ĐHQG-HCM",
    title: "Bế giảng lớp Tư vấn tâm lý học đường khoá 36",
    body: "33 học viên là giáo viên chủ nhiệm, cán bộ đoàn đội và chuyên viên tư vấn học đường đã hoàn thành khoá 36.\n\nBuổi bế giảng có phần trình bày ca tư vấn mẫu theo nhóm, giúp học viên áp dụng ngay các kỹ thuật lắng nghe và hỗ trợ học sinh tại trường.",
    photos: [photo.story3, photo.nvsp3, photo.story4, photo.vanThu],
  },
  {
    slug: "khai-giang-ky-nang-song-t18-06-2026",
    type: "Khai giảng",
    courseSlug: "phuong-phap-gia-tri-song-ky-nang-song",
    cohortCode: "T18",
    date: "2026-06-29",
    place: "Toàn quốc",
    mode: "Trực tuyến qua Google Meet",
    students: 52,
    certificate: "Trường ĐH KHXH&NV, ĐHQG-HCM",
    title: "Khai giảng lớp Phương pháp giảng dạy Giá trị sống & Kỹ năng sống khoá T18",
    body: "Lớp khai giảng với 52 học viên là giáo viên tiểu học, THCS và cán bộ phụ trách hoạt động trải nghiệm tại các trường trên cả nước.\n\nChương trình 14 buổi gồm 4 chuyên đề.",
    photos: [photo.story5, photo.nvsp4, photo.home],
  },
]

export const studentReviews: StudentReview[] = [
  { name: "Chị N.T.H", job: "Văn thư trường THCS", courseSlug: "nghiep-vu-van-thu-luu-tru", cohortCode: "K37", date: "2026-10-19", consent: true, text: "Lịch học buổi tối nên mình vẫn đi làm bình thường. Giảng viên giải đáp kỹ phần lập hồ sơ, đúng việc mình đang làm ở trường." },
  { name: "Anh T.Q.M", job: "Kỹ sư chuyển ngành giáo viên", courseSlug: "nghiep-vu-su-pham-hcm", cohortCode: "K43", date: "2026-10-11", consent: true, text: "Tư vấn viên hướng dẫn từ lúc làm hồ sơ đến khi nhận chứng chỉ, mình không phải tự chạy thủ tục." },
  { name: "Cô L.T.A", job: "Giáo viên tiểu học", courseSlug: "phuong-phap-gia-tri-song-ky-nang-song", cohortCode: "T18", date: "2026-07-20", consent: true, text: "Phần thực hành thiết kế giáo án rất sát lớp học thật, mình dùng lại được cho tiết sinh hoạt lớp." },
  { name: "Chị P.N.T", job: "Giáo viên chủ nhiệm", courseSlug: "tam-ly-hoc-duong", cohortCode: "K36", date: "2026-10-31", consent: true, text: "Các ca tư vấn mẫu giúp mình tự tin hơn khi nói chuyện với học sinh và phụ huynh." },
]

// Số liệu ở khối giới thiệu VTN (CLASS-03) — chờ VTN cung cấp (#97). Chỉ cần MỘT số còn `null`
// là cả khối số liệu ẩn đi: không hiện số bịa, cũng không hiện chữ giữ chỗ kiểu "[số]".
export const classProfileStats: ClassProfileStat[] = [
  { label: "lớp đã tổ chức", short: "lớp", value: null },
  { label: "học viên", short: "học viên", value: null },
  { label: "khoá học", short: "khoá học", value: null },
]
