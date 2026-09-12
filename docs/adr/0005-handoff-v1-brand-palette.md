---
status: accepted
---

# Bảng màu nhận diện lấy theo Dev Handoff v1.0 — brand là tím #5246F2, không phải xanh dương

Trước đây `AGENTS.md` và `CONTEXT.md` ghi rõ "brand là xanh dương `vtn-blue` (#1e40af), **không bao giờ** là tím" — di sản của một lần đổi tên token `vtn-purple` → `vtn-blue`. Bộ tài liệu *VTN Home/Course Dev Handoff v1.0* (Quảng Thanh Hiệp) cùng toàn bộ asset bàn giao trong `public/{home,course,footer,navigation}` lại dùng một bảng màu khác hẳn, với màu chính là **tím #5246F2**. Ta chốt theo handoff: **#5246F2 là màu chính**, và quy tắc "never purple" bị xoá khỏi tài liệu.

Bằng chứng quyết định là chính logo thương hiệu: `public/navigation/logo-nav.svg` chứa đúng ba màu `#5246f2`, `#c6e217`, `#f24535`. Giữ UI xanh dương đồng nghĩa với việc để logo và toàn bộ ảnh JPG/PNG đã bake màu (headbanner 1920×720, banner nghề nghiệp 1920×384, 8 ảnh bước đăng ký 588×882) chỏi với giao diện.

Một ghi chú lịch sử: lần đổi tên `vtn-purple` → `vtn-blue` (2026-06) được thực hiện để dọn một hex "lỗi thời" là `#5142f3` — gần như đúng `#5246F2` của hôm nay. Nói cách khác thiết kế vốn là tím từ đầu; giai đoạn xanh dương mới là đoạn trôi khỏi nhận diện, và handoff v1.0 đưa nó về đúng chỗ.

## Considered Options

- **Giữ #1e40af, chỉ lấy layout/sizing từ handoff** — tôn trọng tài liệu cũ, nhưng logo và mọi ảnh raster bàn giao đều tím nên sẽ lệch tông vĩnh viễn; mỗi lần thêm asset mới lại phải sửa màu bằng tay.
- **Đổi giá trị nhưng giữ tên token `vtn-blue`** — ít sửa file nhất, nhưng để một token tên "blue" trỏ vào màu tím chính là cái bẫy đã sinh ra ghi chú khó hiểu hiện nay.
- **Đổi màu + đổi tên token theo vai trò** (đã chọn) — `vtn-primary` / `vtn-secondary` / `vtn-accent` / `vtn-ink` / `vtn-bg` / `vtn-surface`, khớp đúng bảng "Design System" trong handoff.

## Consequences

- Token đặt tên **theo vai trò, không theo màu sắc**, nên lần đổi nhận diện sau chỉ phải sửa giá trị chứ không phải đổi tên lần nữa.
- `vtn-blue`, `vtn-lime`, `vtn-red`, `vtn-lavender`, `vtn-dark`, `vtn-graybar` bị khai tử; mọi class tiện ích mang tên màu cũ (vd `.blue-panel`) phải đổi tên theo.
- Ngưỡng tương phản WCAG AA phải kiểm lại từ đầu: chữ `#333333` trên nền `#f0efff`, và chữ trắng trên nền tím `#5246F2` — không được suy ra từ các tỉ lệ đã tính cho `#1e40af`.
- Lime `#C6E217` vẫn chỉ dùng làm nền, **không** dùng làm chữ trên nền sáng.
