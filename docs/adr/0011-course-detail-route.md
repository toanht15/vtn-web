---
status: accepted (chưa triển khai — thuộc đợt launch production)
supersedes: 0001-no-course-detail-route, 0002-course-deep-link-query-param
---

# Mỗi khoá học có route riêng `/khoa-hoc/[slug]`

ADR-0001 chọn không làm route riêng cho khoá học và tự ghi là "chấp nhận được ở giai đoạn demo marketing site". Khi lên production, 21 khoá là nội dung tuyển sinh có giá trị tìm kiếm cao nhất, nhưng hiện chỉ tồn tại ở `/khoa-hoc?course=<slug>`: không có title/description riêng và không có trong sitemap. Ta chốt: **mỗi Course có trang `/khoa-hoc/[slug]`**, dùng lại Course Detail View, có metadata riêng, JSON-LD `Course` và có mặt trong sitemap. Link cũ `?course=<slug>` chuyển hướng 308 sang route mới. Việc này làm ngay trong đợt launch, vì Google cần thời gian để index lại từ đầu.

## Consequences

- `slug` của Course thành một phần của URL công khai. Đổi slug trong Trang quản trị phải tạo chuyển hướng từ slug cũ, nếu không sẽ gãy link đã chia sẻ và mất thứ hạng tìm kiếm.
- `CONTEXT.md` → Course Detail View phải sửa lại khi route mới chạy: "Course không có route detail riêng" không còn đúng.
- Bấm danh mục trên `/khoa-hoc` vẫn hiện khoá đại diện inline như trước (ADR-0006); hành vi này cần chốt lại với thiết kế khi làm.
