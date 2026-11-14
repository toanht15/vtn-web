---
status: accepted
---

# Lead gửi qua `/api/lead` vào Google Sheet bằng Apps Script

Ba form thu **Lead** (xem `CONTEXT.md`) trước đây không gửi đi đâu — chỉ hiện "Đã ghi nhận" rồi xoá dữ liệu. VTN theo dõi lead trong một Google Sheet ("sheet Lead"). Ta thêm Route Handler `app/api/lead/route.ts`: kiểm tra lại dữ liệu ở server (họ tên ≥ 2 ký tự, SĐT 9–11 chữ số, gắn **Nguồn**) rồi POST sang một **Google Apps Script web app** ghi một dòng vào sheet. URL script nằm trong env var server-only (không prefix `NEXT_PUBLIC_`). Cả ba form ghi chung một sheet, cột nào form không hỏi thì để trống.

## Considered Options

- **Google Sheets API + service account** — chuẩn hơn, nhưng cần dự án Google Cloud, key JSON và quyền share sheet; VTN khó tự vận hành.
- **Form POST thẳng từ trình duyệt tới Apps Script** — không cần route, nhưng lộ URL ghi sheet (ai cũng spam được) và không kiểm tra được ở server.
- **CRM / backend riêng** — chưa có.
- **Route Handler → Apps Script** (đã chọn) — giữ URL bí mật, VTN tự sửa cột/sheet không cần dev.

## Consequences

- Route server thứ hai sau `/api/chat` (ADR-0003); site vẫn cần server runtime.
- Apps Script chậm (~1–2s) và có quota — form phải giữ trạng thái "ĐANG GỬI…" tới khi route trả kết quả, và có màn **gửi lỗi**: giữ dữ liệu, nút bấm lại được, dòng "Gửi chưa được, vui lòng thử lại."
- Không có chống spam ngoài kiểm tra server; nếu bị spam cần thêm rate-limit hoặc honeypot.
- Đổi sang CRM sau này chỉ phải sửa route, không sửa form.
