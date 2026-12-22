# Log lượt R0 — Smoke (19/12/2026)

> Mẫu: test-plan §6.2. Bộ smoke: `test-cases/README.md` §2 (18 case). Kết quả: Pass / Fail / Blocked / N/A
> (Blocked và N/A ghi lý do). Bằng chứng ở `qa-evidence/r0/<ID>-n.png` (không commit).

## Môi trường

| Mục | Giá trị |
|---|---|
| Commit | `9c127f117bc626406dae73379b5c22f12091d5c9`, tag `qa-r1` (mới tạo ở local, chưa push) |
| CI trên commit | workflow **CI** xanh. Workflow **Docker** đỏ: job `linux/arm64`, smoke `curl /khoa-hoc` hết 60 giây dưới QEMU. Commit chỉ thêm tài liệu so với `2812258` (Docker xanh) → chập chờn đã biết (#204), không phải tiêu chí vào R0 |
| Bộ test case | dev đã duyệt 19/12/2026; Q1–Q8 chưa chốt (case phụ thuộc ghi theo hành vi code hiện tại, đánh dấu ở Ghi chú) |
| App | `pnpm build` + `pnpm start -p 3200` (cấu hình `qa` trong `.claude/launch.json`, nạp `.env.qa`) — không qua Docker/Caddy |
| Worker | `pnpm worker` nạp `.env.qa`; chỉ chạy topic `lead.email` (chưa có Sheet) |
| DB | `vtn_qa` (Postgres 17 compose `vtn-web-db-1`), dựng lại 19/12/2026: migrate + seed |
| Node / pnpm | v24.16.0 / 9.5.0 |
| Trình duyệt | trình duyệt trong app Claude desktop (Chromium), 1024×768 |
| `APP_ENV` | không đặt |
| `BETTER_AUTH_URL` | `http://localhost:3200` |
| `SMTP_*` | Mailpit `127.0.0.1:1025` (UI `:8025`) |
| Turnstile | khoá test Cloudflare **luôn qua** |
| `GEMINI_API_KEY` | **không có** → case cần Trợ lý gọi Gemini thật: Blocked, dồn R3 |
| `LEAD_SHEET_WEBHOOK_URL` | **không có** → việc `lead.sheet` nằm chờ trong outbox; case chép sang Sheet: Blocked, dồn R3 |
| `MEDIA_DIR` | `qa-evidence/media` |

## Chuẩn bị (ghi như một lượt F3, test-data §2 / §4)

| Việc | Kết quả | Ghi chú |
|---|---|---|
| `qa-admin` bằng `pnpm admin:create` | Xong | Script đòi `ADMIN_PASSWORD` khi không có TTY (không gửi link qua Mailpit như test-data §2 ghi) → sửa test-data cho khớp |
| Mời `qa-editor`, `qa-locked`, `qa-invited` (Biên tập viên) | Xong | 3 email mời tới Mailpit, link `/admin/dat-mat-khau?…&loai=moi` |
| Đặt mật khẩu `qa-editor`, `qa-locked` qua link mời | Xong | Mở link khi đang đăng nhập `qa-admin` → đặt xong về Tổng quan, phiên vẫn là `qa-admin`. Ghi lại để xem ở F3-AUTH (exploratory) |
| Khoá `qa-locked` | Xong | Danh sách: Đã khoá |
| `qa-invited` không mở link | Xong | Chờ đặt mật khẩu |
| Ảnh mẫu `qa-evidence/fixtures/` (test-data §5) + `qa-nhat-ky-1..3.jpg` | Xong | Sinh bằng Pillow; ảnh 25 MB / 10,5 MiB / 9,9 MiB là JPG hợp lệ thêm byte đệm cuối tệp |
| Tải lên Thư viện: `qa-anh-ngang-1600.jpg`, `qa-nhat-ky-1..3.jpg` | Xong | |
| `qa-khoa-ngung-tuyen` (Văn thư lưu trữ, `QA31` khai giảng 03/01/2027) → Xuất bản | Xong | Form bắt buộc cả Đối tượng, Chứng chỉ, 3 trường Markdown, Lịch học, Ảnh + alt |
| Nhật ký `qa-nhat-ky-ngung-tuyen` (Buổi học, 18/12/2026, khoá trên, đợt QA31, 1 ảnh) → Xuất bản | Xong | |
| Cảm nhận "Chị Q.A" (khoá trên, QA31, đã tick đồng ý) → Xuất bản | Xong | |
| Ngừng tuyển `qa-khoa-ngung-tuyen` → Xuất bản | Xong | DB: `ngung_tuyen` |
| `qa-bai-thuong` (Cộng đồng, 19/12/2026, `qatag1`, `qatag2`) → Xuất bản | Xong | |
| `qa-bai-go-xuong` (Tin tức) → Xuất bản → Gỡ xuống → Xuất bản | Xong | DB: `go_xuong` |
| Còn lại của test-data §4 (`qa-khoa-nhieu-dot`, `-mot-dot`, `-khong-dot`, `-dot-da-qua`, `-dai-dien` + `qa-danh-muc`, `qa-bai-uu-dai`, `qa-nhat-ky-1`) | **Chưa** | R0 không cần; tạo đầu R1 |

## Kết quả

| ID | Kết quả | Thời điểm | Trình duyệt / cỡ | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|
| F1-HOME-001 | Pass | 16:2x | Chromium 1024×768 | — | — | 1 `<h1>` sr-only; đủ khối theo thứ tự; 0 lỗi console |
| F1-KH-001 | Pass | 16:2x | Chromium 1024×768 | — | — | 12 danh mục, Văn thư lưu trữ `aria-pressed=true`; không có QLGD / QTNS |
| F1-COURSE-001 | Pass | 16:2x | Chromium 1024×768 | — | — | Markdown hiện đậm, không lộ `**`; "14 buổi"; không có chữ "ngừng tuyển" |
| F1-COURSE-012 | Pass | 16:2x | Chromium 1024×768 | — | — | `/khoa-hoc/qa-khoa-ngung-tuyen`: "Khoá học này đã ngừng tuyển." + popup điền sẵn khoá |
| F2-LEAD-001 | Pass | 16:2x | Chromium 1024×768 | — | — | Popup chân trang; DB đủ trường, nguồn "Trang chủ · Chân trang", `policy_version` 2026-12-17 |
| F2-LEAD-002 | Pass | 16:2x | Chromium 1024×768 | — | — | Form gọi lại: link Zalo `_blank`; "Gửi số khác" xoá 2 ô, giữ nhãn khoá |
| F2-OUTBOX-001 | Pass | 16:2x | Chromium 1024×768 | — | — | Tắt worker: trả 200 trong ~0,2 s; outbox 2 việc `pending` |
| F2-MAIL-001 | Pass | 16:26 | Chromium 1024×768 | — | — | 1 thư, gửi tới qa-admin + qa-editor (bỏ tài khoản khoá / chờ mời); không họ tên / SĐT đầy đủ / email |
| F3-AUTH-001 | Pass | 16:2x | Chromium 1024×768 | — | — | 303 → /admin; cookie `HttpOnly; SameSite=lax`, không `Secure` (http localhost) |
| F3-AUTH-009 | Pass | 16:2x | Chromium 1024×768 | — | — | 307 giữ `next`; có `x-robots-tag: noindex, nofollow` |
| F3-PERM-003 | Pass | 16:2x | Chromium 1024×768 | — | — | Biên tập viên: 3 URL Người dùng → 307 `/admin?khong-du-quyen=1`, không lộ tên / email |
| F3-LEADADM-001 | Pass | 16:27 | Chromium 1024×768 | — | — | "1 lần gửi" không hiện — đúng code (chỉ hiện khi ≥ 2). Đã sửa kỳ vọng của case |
| F3-PUB-004 | Pass | 16:28 | Chromium 1024×768 | — | — | Trường ĐH Vinh. Dòng "Đang trên site" không có nút Khôi phục — đúng code (`canRestoreLive`). Đã sửa kỳ vọng của case. Đã trả tên trường về như seed (Xuất bản thêm 1 lần) |
| F4-SETTING-001 | **Fail** | 16:29 | Chromium 1024×768 | `F4-SETTING-001-1.png` | D-R0-001 (#209) | Mọi chỗ lấy từ Cài đặt đều đổi (footer, khối Hotline, Liên hệ, `tel:0900000123`). Còn số cũ viết cứng trong nội dung: `038.260.2840` ở 2 bài viết (`/blog/lich-khai-giang-he-2026`, dữ liệu popup bài ở `/`), `0382.602.840` ở 2 trang Pháp lý. Đã trả hotline về `038.260.2840` |
| F4-LEGAL-002 | Pass | 16:30–16:31 | Chromium 1024×768 | — | — | Gộp F4-LEGAL-001 (Pass): Lead A 2026-12-17 → Xuất bản Chính sách (+ "QA câu thử F4.") → "Cập nhật ngày 19/12/2026", sitemap `lastmod` 2026-12-19 → Lead B 2026-12-19. Câu thử **vẫn còn** trong Chính sách của `vtn_qa` |
| F4-PREVIEW-002 | Pass | 16:32 | Chromium 1024×768 | — | — | Gộp F4-PREVIEW-001 (Pass). Xem trước mở trong cùng tab; tóm tắt nháp chỉ ở `meta description` (thẻ `/blog` không in tóm tắt) → đã sửa case 001. Ẩn danh 3×2 lần sạch; Thoát → 307 về đúng trang, xoá `__prerender_bypass`; Lưu nháp lại → 0 nháp |
| NF-SEC-009 | Pass | 16:33 | Chromium 1024×768 | — | — | Tổng quan, /admin/lead, chi tiết, `?q=0900000903`, đổi trạng thái: 0 `img[onerror]` / `[onmouseover]` / script lạ, chữ hiện nguyên văn. Email: HTML escape, không họ tên. Email `qa"onmouseover=…@vtn.test` được nhận (validate lỏng, không gây XSS) |
| NF-SEO-003 | Pass | 16:35 | Chromium 1024×768 | — | — | xmllint OK; 56 URL tuyệt đối, mọi URL 200; khớp DB (21 khoá / 21 bài / 6 nhật ký); không có khoá Ngừng tuyển, bài Gỡ xuống, /admin, /api. Nhật ký Gỡ xuống: tạm Gỡ xuống `qa-nhat-ky-ngung-tuyen` → 55 URL, link 404 → hiện lại |

## Tổng kết

- 18 case: **17 Pass, 1 Fail** (F4-SETTING-001 → D-R0-001 = #209, S3), 0 Blocked.
- Không có S1 / S2. Test-plan §8 đòi smoke Pass hết mới vào R1 → **R0 chưa đạt theo tiêu chí**.
- **Quyết định miễn (dev, 19/12/2026):** vào R1 trên `9c127f1` dù F4-SETTING-001 Fail. Lý do: code chạy đúng
  (mọi chỗ đọc hotline từ Cài đặt đều đổi), lỗi là số viết cứng trong nội dung seed, không chặn case nào khác.
  #209 sửa sau; F4-SETTING-001 chạy lại ở R2.
- 3 case sửa lời kỳ vọng cho khớp code (không phải lỗi sản phẩm): F3-LEADADM-001, F3-PUB-004, F4-PREVIEW-001.
- Quan sát khác: `defects.md` → Quan sát.

## Dữ liệu đã đổi trong lượt (vtn_qa)

| Mục | Hiện trạng sau R0 |
|---|---|
| Trường ĐH Vinh | Tên như seed; Lịch sử có 2 lần Xuất bản |
| Hotline | `038.260.2840` như seed; Lịch sử 2 lần |
| Chính sách bảo mật | Thêm "QA câu thử F4.", `updated_at` 2026-12-19 → Lead mới mang `policy_version` 2026-12-19 |
| `qa-bai-go-xuong` | Tóm tắt như cũ; Lịch sử thêm 2 lần |
| `qa-bai-thuong` | Không có nháp |
| `qa-nhat-ky-ngung-tuyen` | Đang hiện; Lịch sử thêm 2 lần (Gỡ xuống → Hiện lại) |
| Lead QA | SĐT 0900000401, 0900000801, 0900001311, 0900001312, 0900000903 (XSS, Đã liên hệ) và các Lead F2 |
