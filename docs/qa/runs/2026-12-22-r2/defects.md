# Lỗi lượt R2 (22/12/2026)

> Mã tạm `D-R2-NNN`, đã tạo issue ngày 22/12/2026: D-R2-001 là #242, D-R2-002 là #243. Bằng chứng ở `qa-evidence/r2/` (không commit).
> Môi trường chung: commit `920b482` (tag `qa-r2`), `pnpm start` :3200, DB `vtn_qa`, Chromium của Playwright, T = 2026-12-22.

## D-R2-001 · #242 · S3 · [NF-RESP-008] Màn sửa khoá, tab Đợt: cả trang cuộn ngang khi cửa sổ hẹp

- **Bước:** đăng nhập admin, cửa sổ rộng 768px, mở một khoá có đợt, bấm tab **Đợt**, vuốt / cuộn sang phải.
- **Thực tế:** cả trang trượt ngang 254px và lộ khoảng trống bên phải (trang rộng 1022px). Rộng 900px trượt 122px; từ 1024px trở lên không bị.
- **Kỳ vọng:** trang đứng yên, chỉ bảng đợt cuộn trong khung của nó.
- **Bằng chứng:** `NF-RESP-008-1.png` (sau khi cuộn), `NF-RESP-008-2.png` (lúc đầu).
- **Nguyên nhân (đã đo và xem code):** phần tử duy nhất vượt khung là chữ ẩn "Xoá" ở đầu cột cuối (`components/admin/cohort-table.tsx:56`, `sr-only` = `position: absolute`). Khung cuộn ở dòng 46 không có `relative` nên không giữ được phần tử này.
- **Hướng sửa:** thêm `relative` vào khung cuộn ở dòng 46 (chưa thử).
- **Có từ trước:** đoạn code này có từ #164, không do các bản sửa của R1. R1 ghi Pass vì chưa bắt được.
- **Vì sao S3:** sai hiển thị ở màn quản trị khi cửa sổ hẹp; vẫn sửa và Xuất bản được.

## D-R2-002 · #243 · S4 · [NF-A11Y-009] Trang 404 nhảy cấp tiêu đề từ h1 xuống h3

- **Bước:** mở `/khong-co-trang-nay` (hoặc `/blog/…`, `/khoa-hoc/…` không tồn tại), liệt kê các tiêu đề.
- **Thực tế:** `<h1>` "404" rồi tới các `<h3>` của chân trang ("Về chúng tôi", "Khoá học nổi bật"…), không có `<h2>`.
- **Kỳ vọng:** không nhảy cấp (h1 → h2 → h3).
- **Bằng chứng:** `NF-A11Y-009-1.png` (đã tô viền và ghi cấp từng tiêu đề).
- **Nguyên nhân:** chân trang dùng `<h3>` (`components/site/site-footer.tsx:37`, `:59`, `:88`), còn trang 404 không có `<h2>` nào ở trên.
- **Hướng sửa (để dev chọn):** đổi tiêu đề chân trang thành `<h2>` (CSS `.footer-col h3` đổi theo), hoặc thêm một `<h2>` ở trang 404.
- **Có từ trước:** lỗi R1 của case này (#225, `/lop-hoc-thuc-te`) đã sửa đúng; đây là chỗ khác.
- **Vì sao S4:** chỉ ảnh hưởng người dùng trình đọc màn hình, ở trang ít gặp.
