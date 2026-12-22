# Exploratory: Thư viện ảnh (22/12/2026)

- **Charter:** tải tệp lạ, tải nhiều ảnh cùng lúc, xoá ảnh trong khi đang được chọn ở màn khác.
- **Môi trường, cách chạy:** như phiên Form Lead; tài khoản `qa-admin`.
- **Lỗi:** D-R2-007, D-R2-010.

## Đã thử

| Thử | Kết quả |
|---|---|
| Ảnh 1×1, 1000×16000, 20000×60, CMYK, nền trong suốt, WebP động, JPEG mang đuôi `.png` | Nhận, ảnh thu nhỏ hiện đủ, lưới không vỡ |
| File rỗng, JPEG cắt dở, GIF | Từ chối, câu báo đúng |
| Tên file chứa `<img onerror>`; tên dài gần 200 ký tự | Hiện như chữ thường, không tràn trang |
| Hai người cùng xoá một ảnh; sửa alt của ảnh đã bị xoá | Về danh sách; báo "Ảnh này đã bị xoá." |
| Xoá ảnh khi hộp chọn ảnh ở tab khác đang chọn đúng ảnh đó | Xuất bản bị chặn, báo đúng trường ảnh |
| Xoá ảnh đang nằm trong một nháp | Xoá được, không cảnh báo; mở nháp thấy "Ảnh này không còn…", Xuất bản bị chặn. Đúng `docs/admin.md` ("Nháp không tính") |
| Mất mạng khi bấm "Lưu alt" | Nút kẹt "Đang lưu…", có mạng lại vẫn kẹt (D-R2-007) |
| Bấm sang trang admin khác khi đang tải 8 ảnh | Vẫn tải đủ 8, nhưng không có thông báo kết quả (D-R2-010) |
| Tải lại trang khi đang tải 4 ảnh | Không hỏi trước, chỉ 1 ảnh vào thư viện (D-R2-010) |
