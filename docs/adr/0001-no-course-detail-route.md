---
status: accepted
---

# Khoá học không có route detail riêng; Course Search lái selection inline

Khác với **BlogPost** (route riêng `/blog/[slug]`), một **Course** không có URL detail riêng: nó được xác định bằng cặp `(categoryId, universityId)` và hiển thị inline trên `/khoa-hoc` qua bộ chọn Category + University + Cohort sẵn có (xem **Course Detail View** trong `CONTEXT.md`). Khi thêm tính năng **Course Search**, ta chọn cho việc click một kết quả **lái bộ chọn inline đó** thay vì tạo route `/khoa-hoc/[slug]`, vì tái dùng toàn bộ UI render `info`/`syllabus`/form đăng ký đã có là nhanh hơn nhiều và tránh dựng một layout detail song song.

## Considered Options

- **Tạo route `/khoa-hoc/[slug]`** (giống blog) — "trang detail" đúng nghĩa, URL chia sẻ được, nhưng phải bê toàn bộ phần render khoá học sang trang mới và bảo trì hai nơi.
- **Lái selection inline** (đã chọn) — search set `categoryId + universityId`, trang hiện tại hiển thị khoá đó; không có route mới.

## Consequences

- Không có URL trỏ thẳng tới một khoá học cụ thể (không deep-link / share được; SEO mỗi khoá hạn chế). Chấp nhận được ở giai đoạn demo marketing site.
- Cơ chế chọn-khoá inline phụ thuộc bất biến **không có hai Course trùng cặp `(categoryId, universityId)`**. Hiện 21 khoá thỏa mãn. Nếu sau này thêm khoá trùng cặp, search → chọn sẽ chỉ ra khoá đầu tiên khớp; lúc đó cần xem lại quyết định này (có thể chuyển sang chọn theo `slug` hoặc tạo route detail).
