---
status: accepted
supersedes: 0007-lead-to-google-sheet-via-apps-script (phần "Google Sheet là nơi lưu Lead")
---

# Lead lưu trong database của site; Google Sheet chỉ còn là bản chép

Theo ADR-0007, Lead chỉ được ghi vào Google Sheet qua Apps Script. Nếu script lỗi, hết quota hoặc URL bị đổi, Lead mất luôn. Ngoài ra Sheet nhận dữ liệu không qua kiểm soát (lỗi chèn công thức, ai có URL cũng ghi được). Khi lên production, site đã có Postgres và Trang quản trị (ADR-0008, ADR-0009), nên ta chốt: **mọi Lead được ghi vào database trước**, xem và đánh dấu đã xử lý được trong Trang quản trị. Sau đó site **chép sang Google Sheet** cho Tư vấn viên quen dùng. Chép lỗi thì thử lại, Lead không bao giờ mất.

## Consequences

- Site lưu dữ liệu cá nhân trong database của chính mình. `lib/data/legal.ts` (Chính sách bảo mật) phải ghi đúng nơi lưu, thời gian lưu và ai được xem. Bản sao DB lấy về staging phải ẩn danh hoá Lead.
- Việc chép sang Sheet chạy sau khi đã ghi DB, có thử lại. Form chỉ chờ bước ghi DB, nên nhanh hơn cách cũ phải chờ Apps Script 1–2 giây.
- Apps Script vẫn cần secret dùng chung và phải bọc giá trị chống chèn công thức (P0 trong báo cáo review 15/12/2026).
- Tắt hẳn Sheet về sau chỉ là tắt bước chép, không đụng tới form.
