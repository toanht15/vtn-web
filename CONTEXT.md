# VTN Site — Domain Glossary

## BlogPost

Một bài viết tin tức hoặc thông báo của VTN. Bao gồm:
- `title` — tiêu đề bài viết
- `meta` — ngày đăng và lượt xem (ví dụ: "24/5/2026 · 2.8K lượt xem")
- `excerpt` — tóm tắt ngắn, hiển thị trên card
- `tag` — phân loại ("Tin tức", "Ưu đãi", "Sự kiện")
- `body` — nội dung đầy đủ dạng plain text; các đoạn văn phân cách bằng `\n\n`
- `slug` — định danh URL-safe (ví dụ: `"giam-200k-khoa-hoc"`), dùng cho cả URL detail page lẫn popup

## Blog Preview Popup

Modal hiển thị nội dung đầy đủ của một **BlogPost** ngay trên homepage khi người dùng click vào news card, không cần điều hướng sang trang mới. Chỉ tồn tại ở homepage. Layout 1 cột: ảnh placeholder → tag + date → tiêu đề → body → nút "Đọc thêm" (link sang `/blog/[slug]`).

## News Card

Card hiển thị tóm tắt một **BlogPost**. Có hai biến thể:
- **Homepage card** (nền lime): click → mở **Blog Preview Popup**
- **Blog list card** (nền xanh): click → navigate sang `/blog/[slug]` (blog detail page)

## CourseCategory

Nhóm phân loại khóa học (ví dụ: "Nghiệp vụ Sư phạm", "Kế toán trường học"). Một **CourseCategory** chứa nhiều **CourseDetail**.

## CourseDetail

Một khóa học cụ thể của VTN với trang riêng. Bao gồm:
- `slug` — định danh URL-safe, dùng cho route `/khoa-hoc/[slug]`
- `title` — tên đầy đủ kèm khóa số (ví dụ: "Nghiệp vụ Văn thư - Lưu trữ (Khóa 29)")
- `category` — tên **CourseCategory** mà khóa học thuộc về
- `university` — trường đại học cấp chứng chỉ
- `instructors` — danh sách giảng viên
- `schedule` — lịch học (thời gian, số buổi, hình thức)
- `tuition` — học phí (số tiền, điều kiện giảm giá)
- `targetAudience` — đối tượng học viên
- `syllabus` — chương trình giảng dạy theo chuyên đề
- `openDate` — ngày khai giảng dự kiến

## LeadForm

Form thu thập thông tin học viên quan tâm đến một **CourseDetail**. Thu thập: họ tên, dân tộc, giới tính, ngày sinh, CCCD, ngày cấp CCCD, số điện thoại, email. Khi submit, dữ liệu được gửi đến Zalo OA của VTN — không lưu database. Học viên không nhận xác nhận tự động; tư vấn viên sẽ chủ động liên hệ lại.
