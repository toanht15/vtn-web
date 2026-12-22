# Exploratory: Nháp / Xuất bản (22/12/2026)

- **Charter:** hai người sửa cùng một mục, khôi phục bản cũ, đổi slug liên tiếp.
- **Môi trường, cách chạy:** như phiên Form Lead; `qa-admin` và `qa-editor`, trên màn Bài viết (các màn khác dùng chung `EntityEditor`, chưa thử riêng).
- **Lỗi:** D-R2-004, D-R2-006, D-R2-008, D-R2-009.

## Đã thử

| Thử | Kết quả |
|---|---|
| Mục mới: bấm Lưu nháp rồi gõ tiếp ngay | **Mất phần gõ tiếp**, 5/5 lần (D-R2-004) |
| Mục đã lưu trước đó: bấm Lưu nháp rồi gõ tiếp | Giữ đủ, báo "Có thay đổi chưa lưu" |
| Phiên hết hạn trong DB (còn cookie) rồi bấm Lưu nháp | Nhảy sang trang đăng nhập, **mất form** (D-R2-006) |
| Cookie phiên đã mất rồi bấm Lưu nháp | Form còn, nhưng báo sai là lỗi mạng (D-R2-006) |
| Lưu nháp thành công nhưng phản hồi bị mất, bấm lưu lại | Báo xung đột với chính mình (D-R2-008) |
| Mục bị người khác xoá khi đang sửa | Báo "vừa lưu bản mới hơn"; Tải lại ra 404 (D-R2-009) |
| Hai người bấm Xuất bản cùng lúc | Một người được, người kia nhận hộp xung đột, không ghi đè |
| Đổi slug s1 → s2 → s3 → s1 → s2 | Link cũ luôn 308 thẳng tới slug hiện tại, không có chuỗi hay vòng |
| Bài khác lấy lại slug cũ s3 | s3 mở bài mới; s1 vẫn về đúng bài gốc |
| Khôi phục bản có slug đã bị bài khác lấy, rồi Xuất bản | Bị chặn, báo "Đường dẫn này đã có bài khác dùng." |
| Nút lùi của trình duyệt khi chưa lưu | Mất nội dung, không hỏi. Giới hạn đã ghi ở `docs/admin.md` → Chưa làm |
