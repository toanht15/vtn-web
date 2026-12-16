---
status: superseded by 0011-course-detail-route
amends: 0001-no-course-detail-route
---

# Deep-link tới khoá học qua query param `?course=<slug>` (amends ADR-0001)

> **Đã thay bằng [ADR-0011](0011-course-detail-route.md)** (#156): mỗi khoá có trang `/khoa-hoc/<slug>`; `?course=<slug>` giờ chỉ chuyển hướng 308 sang đó.

[ADR-0001](0001-no-course-detail-route.md) chốt: `Course` không có URL định danh — khoá được chọn **inline** trên `/khoa-hoc` qua cặp `(categoryId, universityId)`, không qua URL. Khi thêm **Course Search ở hero homepage**, click một kết quả cần đưa người dùng tới đúng khoá trên `/khoa-hoc`. Ta chọn **deep-link bằng query param** `/khoa-hoc?course=<slug>`: `/khoa-hoc` đọc `slug` lúc mount, suy ra category+university để pre-select và cuộn tới Course Detail View. Quyết định này **mở rộng** ADR-0001 — vẫn **không** tạo route detail riêng `/khoa-hoc/[slug]`, chỉ thêm một query param tuỳ chọn để pre-select.

## Considered Options

- **Tạo route `/khoa-hoc/[slug]`** — đi ngược ADR-0001, phải dựng layout detail song song.
- **Điều hướng sang `/khoa-hoc` không pre-select** — đơn giản nhưng user mất lựa chọn, phải tìm lại.
- **Query param `?course=<slug>`** (đã chọn) — pre-select đúng khoá, không thêm route, không đổi cơ chế chọn inline.

## Consequences

- Có một URL pre-select được một khoá (share/deep-link được ở mức cơ bản), nhưng **không phải** route detail — không SEO riêng cho từng khoá, không phải canonical URL của khoá.
- `/khoa-hoc` đọc param bằng `useEffect` + `window.location.search` lúc mount để **giữ prerender static** (tránh `useSearchParams` vốn cần Suspense và làm trang deopt sang dynamic).
- Slug không hợp lệ / cũ → bỏ qua, giữ lựa chọn mặc định (không lỗi).
- Vẫn phụ thuộc bất biến của ADR-0001: không có hai `Course` trùng cặp `(categoryId, universityId)`; `slug` là định danh duy nhất nên deep-link luôn trỏ đúng một khoá.
