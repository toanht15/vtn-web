# Lỗi lượt R0 (19/12/2026)

> Mã tạm `D-R0-NNN`. Issue tạo sau khi dev duyệt cuối phiên (nhãn `bug` + `needs-triage` + `qa` + `S1..S4`, tiêu đề `[<ID case>] …`).

## D-R0-001 → #209 · S3 · [F4-SETTING-001] Đổi hotline ở Cài đặt, số cũ vẫn còn trong nội dung bài viết và trang Pháp lý

- **Môi trường:** commit `9c127f1`, `pnpm start` :3200, DB `vtn_qa` (seed 19/12/2026).
- **Bước:** `/admin/cai-dat` → Thông tin công ty → Hotline `0900.000.123` → Xuất bản. Ẩn danh `curl` 8 trang của case.
- **Kết quả thực tế:** mọi chỗ đọc từ Cài đặt đã đổi (footer, khối Hotline trang khoá / bài, Liên hệ, `tel:0900000123`). Nhưng số cũ vẫn còn, viết cứng trong Markdown:
  - `038.260.2840`: bài `lich-khai-giang-he-2026` (hiện ở trang bài và trong dữ liệu popup bài ở `/`) và bài `giam-200k-khoa-hoc-su-pham`;
  - `0382.602.840` (`tel:0382602840`): `/chinh-sach-bao-mat` (mục 7) và `/dieu-khoan-su-dung` (4 lần).
- **Kỳ vọng:** HTML không trang nào còn số cũ (case: sai số = khách gọi nhầm, mất Lead).
- **Bằng chứng:** `qa-evidence/r0/F4-SETTING-001-1.png` (đoạn "Liên hệ hotline 038.260.2840" ngay trên dòng "Hotline: 0900.000.123").
- **Nguồn:** `lib/data/blog.ts` (2 bài), `lib/data/legal.ts` (2 văn bản) → seed vào DB.
- **Hướng sửa (để dev chọn):** bỏ số trong nội dung, viết "hotline Phòng Đào tạo" (khối Hotline của trang đã có số đúng); hoặc thêm mã thay thế trong Markdown, ví dụ `{hotline}`. Trước khi sửa: hỏi VTN số ở trang Pháp lý có cố ý khác cách viết không.
- **Vì sao S3:** hôm nay số vẫn đúng; lỗi chỉ lộ khi VTN đổi hotline, lúc đó khách thấy hai số khác nhau.

## Quan sát (không mở issue)

- Xuất bản trang Pháp lý qua trình soạn Markdown đổi cách viết: `[CHỜ VTN: …]` → `\[CHỜ VTN: …]`, `[x@y](mailto:x@y)` → `<x@y>`. Trang hiện như cũ. Chỉ đáng để ý nếu sau này so văn bản trong DB với `lib/data/legal.ts`.
- Popup nhận email `qa"onmouseover="alert(9)@vtn.test` (validate email lỏng). Không gây XSS vì mọi nơi đều escape.
- Mở link mời khi đang đăng nhập tài khoản khác: đặt mật khẩu xong, phiên vẫn là tài khoản cũ (ghi từ Chuẩn bị, xem lại ở F3-AUTH exploratory).
