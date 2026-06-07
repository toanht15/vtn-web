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
- **Blog list card** (nền xanh dương — `.blue-panel`): click → navigate sang `/blog/[slug]` (blog detail page)

## Bảng màu thương hiệu (Brand palette)

Tông màu VTN: **xanh dương** `vtn-blue` (#1e40af, màu chính) · **lime** `vtn-lime` (#c7dd3c, accent/CTA) · **đỏ** `vtn-red` (#e5483d, chỉ dùng cho urgency: đếm ngược, ưu đãi, lỗi). Thương hiệu là xanh dương, **không phải tím** (token `vtn-purple` cũ đã đổi tên thành `vtn-blue`). Chi tiết quy ước styling xem `AGENTS.md`.
