---
status: accepted
---

# Tự viết trang quản trị thay vì dùng CMS dựng sẵn (Payload, Strapi, Directus)

Nhân viên VTN sẽ tự nhập nội dung (khoá/đợt, blog, nhật ký lớp học, banner). Payload CMS 3 là lựa chọn ít công nhất: chạy ngay trong app Next.js, có sẵn đăng nhập, upload, nháp/xuất bản và lịch sử. Ta vẫn chọn **tự viết trang quản trị**, vì ba lý do: (1) giao diện tiếng Việt đúng thuật ngữ và nghiệp vụ VTN (khoá đại diện, đợt đang tuyển, banner 2 chế độ, nhật ký lớp học phải trỏ tới đúng khoá + đợt); (2) không khoá dự án vào lịch nâng cấp và cách build của một framework CMS; (3) team muốn nắm toàn bộ hệ thống và tái dùng được cho dự án khác.

## Considered Options

- **Payload CMS 3** — ước tính ~2–3 tuần thay vì ~6–10 tuần. Bị loại vì các lý do trên, không phải vì thiếu năng lực.
- **Strapi 5 / Directus** — thêm một service riêng cần vận hành; Directus dùng giấy phép BSL.
- **CMS lưu nội dung trong Git (Keystatic, Decap)** — nhân viên VTN phải có tài khoản GitHub, và mỗi lần đăng là một lần build lại.

## Consequences

- Phải tự làm những thứ CMS dựng sẵn cho không: đăng nhập, phân quyền, upload và xử lý ảnh, nháp/xuất bản, xem trước, lịch sử sửa. Không tự viết phần mật mã và phiên đăng nhập: dùng thư viện xác thực đã được kiểm chứng.
- Phạm vi admin cho lần launch đầu phải cắt gắt và ghi rõ trong `docs/plan/production-plan.md`. Tính năng nằm ngoài MVP thì để sau launch.
- Nếu tiến độ trượt quá xa, đánh giá lại phương án Payload. Mô hình dữ liệu giữ trung lập (Postgres, ID là slug) để không chặn đường quay lại.
