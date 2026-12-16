---
status: accepted
supersedes: 0001-no-course-detail-route (phần bất biến `(categoryId, universityId)`), 0002-course-deep-link-query-param (cách suy ra khoá từ slug)
---

# Khoá học định danh bằng `slug`; mỗi danh mục có một khoá đại diện

Feedback v1 (bản dựng v0.3 của anh Hiệp — "chuẩn duy nhất") bỏ bộ chọn Trường và bộ chọn Đợt (K34–K39) trên `/khoa-hoc` và HOME-04, chỉ giữ một dãy danh mục; bản dựng giả định mỗi danh mục có đúng một khoá. Dữ liệu thật thì 7/12 danh mục có ≥ 2 khoá (Văn thư lưu trữ có 5). Ta chốt: **`slug` là định danh duy nhất của Course**, mỗi **Category** đánh dấu một **khoá đại diện** hiện khi bấm danh mục; các khoá còn lại chỉ tới được qua Ô tìm kiếm, deep-link `?course=<slug>` và slider "Khoá học liên quan". Vẫn **không** có route `/khoa-hoc/[slug]` — phần đó của ADR-0001/0002 giữ nguyên. _(Cập nhật: [ADR-0011](0011-course-detail-route.md) thêm route `/khoa-hoc/[slug]`; khoá đại diện và dãy danh mục giữ nguyên.)_

## Considered Options

- **Giữ một bộ chọn Trường nhỏ trong danh mục** — mọi khoá đều chọn được trực tiếp, nhưng trái với bản dựng mà khách đã chốt là chuẩn duy nhất.
- **Gộp dữ liệu cho mỗi danh mục còn đúng 1 khoá** — khớp bản dựng tuyệt đối nhưng làm mất các khoá thật (khác trường, khác vùng).
- **Khoá đại diện + định danh bằng slug** (đã chọn).

## Consequences

- Bất biến "không có hai Course trùng `(categoryId, universityId)`" của ADR-0001 không còn cần thiết; code chọn khoá phải đi qua `slug`, không dò theo cặp category+university.
- Dữ liệu cần ràng buộc: mỗi Category có **tối đa một** khoá đại diện; danh mục không có khoá thì hiện trạng thái trống.
- Khoá không phải đại diện bị "ẩn" khỏi dãy danh mục — khả năng được khám phá dựa vào search và slider liên quan.
