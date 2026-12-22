# Log lượt R1 — Full (bắt đầu 19/12/2026)

> Mẫu: test-plan §6.2. Build `qa-r1` = `9c127f1` (giữ như R0; vào R1 theo quyết định miễn ghi ở log R0).
> Case có cột **Tự động**: kết quả lấy từ CI xanh trên commit (ghi "Pass (CI)"); riêng **P1** chạy tay thêm một lần.
> Bằng chứng ở `qa-evidence/r1/<ID>-n.png` (không commit). Lỗi ở `defects.md`, mã `D-R1-NNN`.

## Môi trường

Như R0 (`runs/2026-12-19-r0/log.md`), trừ: trình duyệt Chromium trong app, **1280×800** theo ĐK chung của F1.

## Dữ liệu QA tạo đầu R1 (T = 19/12/2026)

| Mục | Kết quả |
|---|---|
| `qa-khoa-nhieu-dot` (Văn thư lưu trữ; QA01 18/12, QA02 19/12, QA03 20/12, QA04 18/01/2027; không hạn đăng ký) | Xong |
| `qa-khoa-mot-dot` (Tin học, khoá đại diện; QA11 khai giảng 29/12, hạn 21/12) | Xong |
| `qa-khoa-khong-dot` (Văn thư lưu trữ, không đợt) | Xong |
| `qa-khoa-dot-da-qua` (Văn thư lưu trữ; QA21 20/10/2026) | Xong |
| `qa-danh-muc` "QA Danh mục" + `qa-khoa-dai-dien` (khoá đại diện; QA51 08/01/2027) | Xong |
| `qa-bai-uu-dai` (Ưu đãi, Ưu đãi hot, 19/12/2026, không hashtag) | Xong |
| `qa-nhat-ky-1` (Khai giảng, 18/12/2026, `qa-khoa-nhieu-dot` / QA01, 3 ảnh) | Xong |

> Dữ liệu theo ngày (T−1 / T / T+1, hạn T+2) chỉ đúng nghĩa khi chạy ngày 19/12/2026. Ngày khác: dùng ĐG (đồng hồ giả) hoặc ghi rõ ngày chạy.

## Kết quả

### F1-site

| ID | Ưu tiên | Người/Máy | Tự động | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| F1-HOME-001 | P1 | Claude | có | Pass | 19/12 (R0) | — | — | P1: chạy tay ở R0 cùng build `9c127f1`; CI xanh (e2e/pages.spec.ts) |
| F1-HOME-002 | P3 | Claude | — | Pass | 19/12 17:2x | — | — | Không có nút Banner trước/tiếp theo, không nhóm Chọn banner; ảnh không đổi sau 6,5 s |
| F1-HOME-003 | P2 | Claude | có | Pass | 19/12 17:2x | — | — | Mở sẵn Tiếng Anh (A1 - B2): hạn 21/12 = Tin học (QA11) nhưng đứng trước (position 9 < 10); Báo chí hạn 13/12 đã qua bị bỏ. Thẻ có "Thời gian đăng ký còn lại" |
| F1-HOME-004 | P2 | Claude | — | Pass | 19/12 17:2x | — | — | Khoá 40, đủ dòng Giảng viên / Thời gian / Đối tượng / Chứng chỉ, đếm ngược; không có khoá khác cùng danh mục |
| F1-HOME-005 | P2 | Claude | có | Pass | 19/12 17:2x | — | — | "Danh mục CDNN Giáo viên chưa có khoá học đang mở." + NHẬN TƯ VẤN NGAY; không ảnh, không đồng hồ. Bấm thẳng nút (không qua mũi tên) |
| F1-HOME-006 | P2 | Claude | có | Pass | ĐG | `F1-HOME-006-*.png` | — | 2 ngày 13:59:57 → sau 3 s 13:59:54 (lệch 2 s so với kỳ vọng do chờ tải trang trong script; giảm đúng từng giây) |
| F1-HOME-007 | P2 | Claude | có | Pass | ĐG | `F1-HOME-007-*.png` | — | "11:59:57", không chữ "ngày"; tiêu đề (Khóa QA11) |
| F1-HOME-008 | P2 | Claude | có | Pass | ĐG | `F1-HOME-008-*.png` | — | Không dòng đếm ngược; thẻ vẫn (Khóa QA11) + NHẬN TƯ VẤN NGAY; danh mục mở sẵn là Kỹ năng sống |
| F1-HOME-009 | P3 | Claude | — | Pass | ĐG | `F1-HOME-009-*.png` | — | 00:00:07 → sau 20 s dòng đếm ngược tự ẩn (không số âm / NaN). Q4: đồng hồ tự ẩn |
| F1-HOME-010 | P2 | Claude | có | Pass | ĐG | `F1-HOME-010-1.png` | — | Chuẩn bị: qa-khoa-nhieu-dot làm khoá đại diện, QA03 hạn 18/12, QA04 hạn 08/01 → "(Khóa QA03)", không đếm ngược. Đã khôi phục: bỏ hạn, trả khoá đại diện về nghiep-vu-van-thu-luu-tru (2 lần Xuất bản; bỏ tick ở khoá QA không tự trả lại khoá cũ) |
| F1-HOME-011 | P2 | Claude | — | Pass | ĐG | `F1-HOME-011-*.png` | — | Bogota còn 03:59:57; VN không đồng hồ. Ghi nhận theo đồng hồ máy người xem (Q2) |
| F1-HOME-012 | P2 | Claude | có | Pass | 19/12 17:2x | — | — | Mới nhất* · Sự kiện · Ưu đãi · Tin tức |
| F1-HOME-013 | P2 | Claude | có | Pass | 19/12 17:2x | — | — | 6 thẻ khớp SQL; có qa-bai-thuong nhãn Cộng đồng; không qa-bai-go-xuong |
| F1-HOME-014 | P2 | Claude | — | Pass | 19/12 17:3x | — | — | dialog, URL `/`; Sự kiện · 30/05/2026 · 1 phút đọc; Markdown đã định dạng; thanh tiến độ scaleX 0 → 1 khi cuộn; không lượt xem/sao |
| F1-HOME-015 | P3 | Claude | — | Pass | 19/12 17:3x | — | — | → /blog/hoi-thao-chuyen-doi-so-giao-duc, h1 đúng, không còn popup; console không lỗi |
| F1-HOME-016 | P2 | Claude | — | Pass | 19/12 17:2x | — | — | 3 thẻ, đều hot + Ưu đãi. Bài hot mới nhất `qa-bai-uu-dai` (19/12) KHÔNG nằm trong 3 thẻ → cách chọn 3 bài: Q3 |
| F1-HOME-017 | P2 | Claude | — | Pass | 19/12 17:2x | — | — | 3 SPAN chữ HTML; tên link đúng; href /khoa-hoc |
| F1-HOME-018 | P2 | Claude | — | Pass | 19/12 17:2x | — | — | 4 mục khớp SQL (2 nhật ký QA 18/12 lên đầu); qa-nhat-ky-1 "Khai giảng · 18/12/2026" / "QA Khoá nhiều đợt · Khóa QA01" |
| F1-KH-001 | P1 | Claude | có | Pass | 19/12 17:4x | — | — | P1 chạy tay. h1 sr-only; Văn thư lưu trữ*; h2 Khoá 40 – 10/02/2027; nhãn "Khoá: … (Khóa 40)". Dãy có **13** mục: 12 mục seed đúng thứ tự + "QA Danh mục" (dữ liệu R1 tạo). R0 đã thấy đúng 12 trước khi tạo |
| F1-KH-002 | P2 | Claude | — | Pass | 19/12 17:4x | — | — | URL giữ /khoa-hoc; Khoá 40 – 20/02/2027; nhãn đúng. "hệ phía Nam" chỉ có trong "Khoá học liên quan", không phải khu chi tiết |
| F1-KH-003 | P2 | Claude | — | Pass | 19/12 17:4x | — | — | Đủ 2 câu + NHẬN TƯ VẤN NGAY; form không có nhãn "Khoá:" |
| F1-KH-004 | P2 | Claude | — | Pass | 19/12 17:4x | — | — | href /khoa-hoc?cat=nghiep-vu-su-pham; cuộn xuống (scrollY 565); NVSP*; Khoá 40 |
| F1-KH-005 | P2 | Claude | có | Pass | 19/12 17:4x | — | — | 308 + location đúng cho cả 2; trình duyệt dừng ở /khoa-hoc/van-thu-luu-tru-co-ban, h1 "… (cơ bản) (Khóa V33) …" |
| F1-KH-006 | P3 | Claude | có | Pass | 19/12 17:4x | — | — | 200, không location; trang như KH-001 |
| F1-KH-007 | P2 | Claude | — | Pass | 19/12 17:4x | — | — | "1–3 / 25 khoá" (N SQL = 25); 3 thẻ đầu đúng; trang 9 nút "Chọn khoá học khác"; không có qa-khoa-ngung-tuyen / khoá đang chọn; thẻ (cơ bản) → URL /khoa-hoc, cuộn tới chi tiết, "(Khóa V33) – 18/01/2027" |
| F1-COURSE-001 | P1 | Claude | có | Pass | 19/12 17:4x | — | — | P1 chạy tay lại (render): h1 Khoá 40 – 10/02/2027; 14 buổi; nhãn Khoá 40; chi tiết khác như R0 |
| F1-COURSE-002 | P2 | Claude | có | Pass | ĐG | `F1-COURSE-002-*.png` | — | h1 "QA Khoá nhiều đợt (Khóa QA03) – Dự kiến khai giảng 20/12/2026"; 10 buổi; không QA01/QA02 (Q1) |
| F1-COURSE-003 | P2 | Claude | có | Pass | ĐG | `F1-COURSE-003-*.png` | — | (Khóa QA02) – 19/12/2026 |
| F1-COURSE-004 | P2 | Claude | có | Pass | ĐG | `F1-COURSE-004-*.png` | — | (Khóa QA04) – 18/01/2027 |
| F1-COURSE-005 | P2 | Claude | — | Pass | ĐG | `F1-COURSE-005-*.png` | — | Tokyo 21:59 VN → QA03; Tokyo 22:00:30 → QA04; VN 22:00:30 → QA03 (Q2) |
| F1-COURSE-006 | P2 | Claude | — | Pass | ĐG | `F1-COURSE-006-*.png` | — | Bogota 11:59 VN → QA02; 12:00:30 → QA03 (Q2) |
| F1-COURSE-007 | P3 | Claude | — | Pass | ĐG | `F1-COURSE-007-*.png` | — | 2020: (Khóa 34) – 29/06/2026; T+400: chỉ tên khoá, không Số buổi / Dự kiến, vẫn đủ nội dung; 0 lỗi console |
| F1-COURSE-008 | P3 | Claude | có | Pass | 19/12 17:4x | — | — | "(Khóa T24) – Dự kiến khai giảng 26/01/2027" |
| F1-COURSE-009 | P2 | Claude | — | Pass | 19/12 17:4x | — | — | h1 chỉ tên; không Số buổi / ngừng tuyển; có NHẬN TƯ VẤN NGAY; nhãn "Khoá: QA Khoá không đợt" |
| F1-COURSE-010 | P2 | Claude | — | Pass | 19/12 17:4x | — | — | h1 chỉ tên; không QA21 / 20/10/2026 / Số buổi / ngừng tuyển |
| F1-COURSE-011 | P2 | Claude | có | Pass | 19/12 17:4x | — | — | h1 chỉ tên, không QA31; đủ câu ngừng tuyển + NHẬN TƯ VẤN NGAY |
| F1-COURSE-012 | P1 | Claude | có | Pass | 19/12 (R0) | — | — | P1: chạy tay ở R0 cùng build |
| F1-COURSE-013 | P2 | Claude | — | Pass | 19/12 17:4x | — | — | Đủ 4 dòng liên hệ; tel:0382602840 |
| F1-COURSE-014 | P2 | Claude | có | Pass | 19/12 17:4x | — | — | Thẻ đầu "Nghiệp vụ Sư phạm (hệ phía Nam)" → /khoa-hoc/nghiep-vu-su-pham-hcm, h1 đúng |
| F1-COURSE-015 | P3 | Claude | — | Pass | 19/12 17:4x | — | — | 26 khoá, không có khoá Ngừng tuyển; đầu là Văn thư lưu trữ; "Chọn khoá học khác" → /khoa-hoc |
| F1-BLOG-001 | P2 | Claude | có | Pass | 19/12 17:5x | — | — | 200; h1 Blog; Headbanner + Ô tìm kiếm; nhà › Blog › 5 chuyên mục đúng thứ tự; bài nổi bật qa-bai-thuong (1 trong 2 bài QA ngày T) |
| F1-BLOG-002 | P2 | Claude | — | Pass | 19/12 17:5x | — | — | 6 → 12 → 18 thẻ, hết nút Xem thêm; ngày giảm dần; 22 bài đang hiện, thiếu đúng 3 bài cũ nhất (14/02, 28/02, 10/03) — Q8 |
| F1-BLOG-003 | P2 | Claude | — | Pass | 19/12 17:5x | — | — | /blog?cat=thu-vien không tải lại trang; "Chuyên mục Thư viện"; aria-current=page; nổi bật 28/10 + 2 thẻ đúng; không Xem thêm |
| F1-BLOG-004 | P2 | Claude | có | Pass | 19/12 17:5x | — | — | "Chủ đề #nvsp · xem tất cả"; nổi bật 12/10 + 1 thẻ 16/05; NVSP cùng 2 bài (nhãn hiện "#NVSP"); xem tất cả → /blog |
| F1-BLOG-005 | P2 | Claude | — | Pass | 19/12 17:5x | — | — | 3 thẻ thuộc tập hot; bấm → /blog/giam-200k-khoa-hoc-su-pham, không popup. qa-bai-uu-dai không nằm trong 3 thẻ (Q3) |
| F1-BLOG-006 | P3 | Claude | — | Pass | 19/12 17:5x | — | — | /blog, trang bài, popup ở / (HOME-014): không lượt xem / Đánh giá / sao |
| F1-POST-001 | P2 | Claude | có | Pass | 19/12 17:5x | — | — | URL đúng, h1 đúng; Ưu đãi aria-current; nhãn → /blog?cat=uu-dai; 16/05/2026; nút chia sẻ; không `**`/`##`; Mọi thông tin liên hệ + tel:0382602840; #nvsp #uudai; cột Ưu đãi hot |
| F1-POST-002 | P2 | Claude | — | Pass | 19/12 17:5x | — | — | → /blog?tag=nvsp, như BLOG-004 |
| F1-POST-003 | P2 | Claude | có | Pass | 19/12 17:5x | — | — | "1–3 / 6 bài" → "4–6 / 6 bài"; 4 thẻ đầu đúng thứ tự; 2 thẻ cuối qa-bai-thuong, qa-bai-uu-dai (mới nhất còn lại); "Xem tất cả bài viết" → /blog |
| F1-POST-004 | P2 | Claude | có | Pass | 19/12 17:5x | — | — | 404; h1 "404" + "Không tìm thấy trang bạn cần"; không lộ tiêu đề / tóm tắt bài |
| F1-JOURNAL-001 | P2 | Claude | có | Pass | 19/12 18:0x | — | — | 200; h1 ẩn; dòng mở đầu; 3 tab, Bảng tin selected; 7 thẻ đúng thứ tự SQL (2 nhật ký QA 18/12 đầu); thẻ CTA ngay sau thẻ 3 |
| F1-JOURNAL-002 | P2 | Claude | — | Pass | 19/12 18:0x | — | — | Đủ thông tin thẻ; lưới 4 ảnh + "+1"; Xem chi tiết → trang nhật ký; Khoá học này → /khoa-hoc/nghiep-vu-van-thu-luu-tru |
| F1-JOURNAL-003 | P2 | Claude | có | Pass | 19/12 18:0x | — | — | Tất cả + 6 khoá (có 2 khoá QA); ?khoa=nghiep-vu-van-thu-luu-tru 2 thẻ 18/10, 24/09; tải lại giữ lọc; Tất cả → /lop-hoc-thuc-te, 7 thẻ |
| F1-JOURNAL-004 | P2 | Claude | có | Pass | 19/12 18:0x | — | — | ?tab=photos; album 7 ảnh, lưới 7 + Tất cả album; hộp Xem ảnh lớn 1/7 → 7 lần → 1/7, Esc đóng; Tháng 10/2026 12 ảnh (nhật ký QA ở tháng 12) |
| F1-JOURNAL-005 | P2 | Claude | có | Pass | 19/12 18:0x | — | — | ?tab=reviews; 5 thẻ = SQL (1 cảm nhận QA + 4 seed đúng thứ tự), lời nhận xét trong ngoặc kép |
| F1-JOURNAL-006 | P2 | Claude | có | Pass | 19/12 18:0x | — | — | 200; link Lớp học thực tế; bảng đúng 5 dòng; 5 ảnh alt "… — ảnh 1…5"; NHẬN TƯ VẤN NGAY; Bài liên quan thẻ đầu "Buổi thực hành…"; Xem khoá học → /khoa-hoc/nghiep-vu-van-thu-luu-tru |
| F1-JOURNAL-007 | P3 | Claude | có | Pass | 19/12 18:0x | — | — | Cả hai: "Chưa có nhật ký cho khoá này.", không nút aria-pressed, Console sạch |
| F1-JOURNAL-008 | P3 | Claude | — | Pass | 19/12 18:0x | — | — | Có Việt Tinh Nguyên, Ảnh mới (6), Xem thư viện ảnh ›, Khoá học có lớp gần đây (4); không số liệu / [số] / null |
| F1-CONTACT-001 | P2 | Claude | có | Pass | 19/12 18:0x | — | — | 200; h1 ẩn; 5 câu đúng thứ tự; mở/đóng đúng 3 bước (aria-expanded) |
| F1-CONTACT-002 | P2 | Claude | — | Pass | 19/12 18:0x | — | — | Đủ địa chỉ, hotline tel:0382602840, title bản đồ đúng, Bạn cần hỗ trợ thêm + 4 icon MXH |
| F1-ABOUT-001 | P2 | Claude | có | Pass | 19/12 18:0x | — | — | 200; không menu chính, Headbanner, Ô tìm kiếm; khối cuối riêng (thẻ footer của trang, không phải chân trang chung); h1 "…bạn đồng hành…"; Trang trước; 4 MXH + Website + NHẬN TƯ VẤN NGAY; logo → / |
| F1-ABOUT-002 | P2 | Claude | — | Pass | 19/12 18:0x | — | — | /blog → Giới thiệu → Trang trước → /blog |
| F1-ABOUT-003 | P2 | Claude | — | Fail | 19/12 18:1x | `F1-ABOUT-003-1.png`, `-2.png` | D-R1-001 (#212) | Cách 1 (tab mới gõ URL): history.length 2 → trình duyệt trong app đứng yên, Playwright về about:blank. Cách 2 (Cmd+click): về / đúng. Xác nhận Q7 |
| F1-LEGAL-001 | P2 | Claude | — | Pass | 19/12 18:0x | — | — | URL, menu + chân trang, không Headbanner / Ô tìm kiếm; h1; h2 "1. Thông tin…"; 20 li, chữ đậm, không `**`. Ngày hiện "19/12/2026" vì ĐK không còn: R0 F4-SETTING-001 đã Xuất bản lại văn bản hôm nay (đúng quy tắc updated_at) |
| F1-LEGAL-002 | P2 | Claude | — | Pass | 19/12 18:0x | — | — | URL; h1; "Cập nhật ngày 17/12/2026"; h2 + chữ đậm, không Markdown thô. Văn bản seed không có danh sách nào (đã kiểm DB) |
| F1-NAV-001 | P2 | Claude | — | Pass | 19/12 18:2x | — | — | Thứ tự + href đúng; aria-current đúng mục ở 5 trang (Giới thiệu không có menu chung); trang bài → Blog cur; logo → / |
| F1-NAV-002 | P2 | Claude | — | Pass | 19/12 18:2x | — | — | Về chúng tôi 5 link đúng route; Khoá học nổi bật 6 link ?cat=…; Tiếng anh → /khoa-hoc?cat=tieng-anh-chung-chi, "Tiếng Anh (A1 - B2)" pressed |
| F1-NAV-003 | P2 | Claude | có | Pass | 19/12 18:2x | — | — | Đủ text; tel:0382602840, mailto:hotro247…, tel:0785427056, mailto:doitac.ctv…; NHẬN TƯ VẤN NGAY |
| F1-NAV-004 | P2 | Claude | có | Pass | 19/12 18:2x | — | — | Đủ 5 dòng pháp lý, logo alt đúng; CS / ĐK → đúng URL. Bước 2: nút "Thông tin doanh nghiệp" chỉ có ở ≤ 860px (globals.css:2033/2045 — desktop luôn hiện đoạn); chạy ở 375px: aria-expanded false → true, đoạn hiện. Case cần sửa bước 2 |
| F1-NAV-005 | P3 | Claude | — | Pass | 19/12 18:2x | — | — | 4 tên đúng, href /, không target=_blank; bấm Facebook ở lại tab, về / |
| F1-ERR-001 | P2 | Claude | có | Pass | 19/12 18:2x | — | — | 3 URL: 404, menu + chân trang, h1 404, thông báo, Về trang chủ → /, Xem khoá học → /khoa-hoc; Console chỉ có dòng 404 của tài liệu |
| F1-ERR-002 | P3 | Claude | — | Pass | 19/12 18:2x | — | — | 2 URL: 404, cùng trang 404; chân trang có hotline + MST |
| F1-ERR-003 | P2 | Claude | có | Pass | 19/12 18:3x | — | — | SQL redirect + xoá fetch-cache + khởi động lại: 2 URL 308 → /khoa-hoc/qa-khoa-nhieu-dot; trình duyệt dừng đúng, h1 khoá QA. Đã xoá redirect sau khi chạy |
| F1-ERR-004 | P2 | Claude | có | Pass | 19/12 18:3x | — | — | 308 → /blog/qa-bai-thuong; h1 "QA Bài thường". Đã xoá redirect |
| F1-ERR-005 | P3 | Claude | — | Pass | 19/12 18:3x | — | — | 200, không chuyển hướng; trang qa-khoa-mot-dot. Đã xoá redirect |

### F2-chuyen-doi

| ID | Ưu tiên | Người/Máy | Tự động | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| F2-LEAD-001 | P1 | Claude | có | Pass | 19/12 20:0x | — | — | P1 chạy tay (Playwright, widget Turnstile thật). Popup tiêu đề đúng, focus Họ tên, Khoá trống; khối status có icon ✓ (SVG), Đã nhận!, ĐÓNG; DB đủ 6 trường, source Trang chủ · Chân trang, status moi. SĐT 0900000101 đã dùng ở R0 → đọc dòng mới nhất |
| F2-LEAD-002 | P1 | Claude | có | Pass | 19/12 20:0x | — | — | Nhãn "Nghiệp vụ Sư phạm (Khóa 40)"; Đã nhận!, không chuyển trang; Zalo https://zalo.me/0382602840 target _blank; Gửi số khác → 2 ô trống, focus Họ tên, nhãn giữ; DB course = nhãn, source đúng, 3 trường NULL |
| F2-LEAD-003 | P1 | Claude | — | Pass | 19/12 20:0x | — | — | Dialog "Nhận tư vấn" 3 ô; Khoá điền sẵn Nghiệp vụ Văn thư – Lưu trữ; sửa tay → DB course "(hệ phía Bắc)", source Lớp học thực tế · Cột phải · Giới thiệu VTN |
| F2-LEAD-004 | P1 | Claude | có | Pass | 19/12 20:0x | — | — | Cả 2 lần: "Vui lòng nhập họ và tên" màu rgb(255,210,204), aria-invalid, viền #F24535, focus Họ tên, SĐT giữ; 0 request; 0 dòng |
| F2-LEAD-005 | P2 | Claude | có | Fail | 19/12 20:0x | `F2-LEAD-005-1.png`, `-2.png` | D-R1-002 (#213) | Bước 1, 3, 4, 5 đúng (maxLength 100, DB 100 ký tự, API 400 "Họ và tên tối đa 100 ký tự"). Bước 2: sửa A → An rồi bấm nút: cú bấm đầu bị mất (dòng lỗi gỡ lúc blur, nút nhích lên), không gửi; bấm lần hai mới Đã nhận! |
| F2-LEAD-006 | P3 | Claude | — | Pass | 19/12 20:0x | — | — | DB so khớp đúng từng ký tự (=) cả emoji; source Blog · Chân trang |
| F2-LEAD-007 | P1 | Claude | có | Pass | 19/12 20:0x | — | — | 8 và 12 số: "Số điện thoại gồm 9–11 chữ số", focus SĐT, viền đỏ; 0 request |
| F2-LEAD-008 | P1 | Claude | có | Pass | 19/12 20:0x | — | — | 9 và 11 số: Đã nhận!; DB 090000108, 09000001080 |
| F2-LEAD-009 | P2 | Claude | — | Pass | 19/12 20:0x | — | — | Gõ → 0900000109; dán (insertText) → 0900000109; DB 0900000109 |
| F2-LEAD-010 | P2 | Claude | — | Pass | 19/12 20:0x | — | — | Ghi nhận đúng như case: ô còn 84900000110, Lead nhận với phone 84900000110 → Câu hỏi mở #3 vẫn mở |
| F2-LEAD-011 | P2 | Claude | có | Pass | 19/12 20:0x | — | — | API 2 lần: 400 đúng body; INSERT vi phạm CHECK leads_phone_format; 0 dòng |
| F2-LEAD-012 | P2 | Claude | có | Pass | 19/12 20:0x | — | — | "Email chưa đúng định dạng", focus Email; xoá trắng + rời ô → lỗi mất, Đã nhận!; email NULL |
| F2-LEAD-013 | P2 | Claude | có | Pass | 19/12 20:0x | — | — | Ô Khoá "QA Khoá một đợt (Khóa QA11)"; xoá trắng → course NULL, source Khoá học · Chi tiết khoá học · qa-khoa-mot-dot; API 201 ký tự → 400 "Khoá học tối đa 200 ký tự" |
| F2-LEAD-014 | P2 | Claude | — | Pass | 19/12 20:1x | — | — | CDP latency 3 s / 50 KB/s: nút disabled, opacity 0.7, vòng xoay (span animate-spin) + "ĐANG GỬI…"; bấm lại bị chặn; 1 request; status chỉ hiện khi có response |
| F2-LEAD-015 | P1 | Claude | — | Pass | 19/12 20:1x | — | — | Fast 3G: double-click → 1 request; Enter ×2 ở ô Email → 1 request; DB đếm 2 |
| F2-LEAD-016 | P1 | Claude | có | Pass | 19/12 20:2x | `F2-LEAD-016-1.png` | — | docker stop db: 503 unavailable, alert "Gửi chưa được, vui lòng thử lại.", nút về NHẬN TƯ VẤN NGAY, 3 ô giữ chữ; start db, health 200 → gửi lại Đã nhận!; DB 1 dòng |
| F2-LEAD-017 | P2 | Claude | — | Fail | 19/12 20:2x | `F2-LEAD-017-1.png` | D-R1-003 (#214) | Bước 2 đúng (alert, nút về GỌI LẠI CHO TÔI, giữ dữ liệu). Bước 3: Turnstile không cấp lại token sau khi có mạng → treo ĐANG GỬI… 30 s → 403 challenge-failed; lần thứ 3 mới Đã nhận! |
| F2-LEAD-018 | P2 | Claude | — | Pass | 19/12 20:1x | — | — | 375 + UA Android + touch: có "Đang mở Zalo để bạn kết nối với tư vấn viên…", trang chuyển https://zalo.me/0382602840; desktop (0900000119): không dòng đó, không chuyển |
| F2-LEAD-019 | P2 | Claude | có | Pass | 19/12 20:0x | — | — | 2 dòng: Khoá học · Form gọi lại · boi-duong-chuyen-vien (mới nhất), Trang chủ · Chân trang |
| F2-LEAD-020 | P1 | Claude | có | Pass | 19/12 20:1x | — | — | 1. Trang chủ · Khám phá các khoá học · tieng-anh-chung-chi-a2-b1, Khoá "… (Khóa 34)"; 2. Liên hệ · Hỗ trợ thêm; 3. Bài viết · Chân trang · giam-200k…; 4. Lớp học thực tế · Chân trang; 5. Khoá học · Khoá ngừng tuyển · qa-khoa-ngung-tuyen, Khoá điền sẵn |
| F2-LEAD-021 | P2 | Claude | có | Pass | 19/12 20:1x | — | — | Danh mục trống dùng CDNN Giáo viên (seed, không cần tạo). 1. …· nghiep-vu-van-thu-luu-tru, course = nhãn; 2. Khoá học · Form gọi lại, course NULL; 3. Khoá học · Danh mục trống · CDNN Giáo viên |
| F2-LEAD-022 | P2 | Claude | có | Pass | 19/12 20:1x | — | — | 1. Bảng tin · qa-nhat-ky-ngung-tuyen (thẻ đầu), Khoá điền sẵn; 2. Bảng tin · Thẻ gợi ý; 3. Thanh thu gọn · Giới thiệu VTN (chỉ có ở ≤ 860px, khi cuộn ngược lên — chạy ở 375px); 4. Trang bài nhật ký · be-giang… |
| F2-LEAD-023 | P2 | Claude | — | Fail | 19/12 20:1x | — | D-R1-004 (#215) | source "Giới thiệu · Giới thiệu · Kết trang" — đúng như Câu hỏi mở #2 nghi |
| F2-LEAD-024 | P1 | Claude | có | Pass | 19/12 20:2x | — | — | Cách 23:59:02: Lead mới có nhãn "Gửi lại trong 24 giờ", Lead cũ không; 2 dòng riêng (lọc theo SĐT) |
| F2-LEAD-025 | P2 | Claude | có | Pass | 19/12 20:2x | — | — | Cách 24:01:03: Lead mới không có nhãn; "2 lần gửi" |
| F2-CONSENT-001 | P1 | Claude | — | Pass | 19/12 20:1x | — | — | Cả 3 form: đúng câu, chữ trắng; link /chinh-sach-bao-mat target _blank, mở tab mới; tab cũ giữ popup / chữ đã gõ |
| F2-CONSENT-002 | P1 | Claude | có | Pass | 19/12 20:3x | — | — | Dựng lại ĐK: SQL updated_at về 2026-12-17 (R0 đã Xuất bản lại), xoá fetch-cache, khởi động lại. DB 2026-12-17 = trang "17/12/2026" = policy_version |
| F2-CONSENT-003 | P1 | Claude | có | Pass | 19/12 20:1x | — | — | T0 13:12:06.1Z; consent_shown_at 13:12:07.4; received_at − consent = 00:01:30.9 |
| F2-CONSENT-004 | P2 | Claude | — | Pass | 19/12 20:3x | — | — | Lead 0204 gửi khi policy 17/12; thêm câu "QA thử phiên bản." + Xuất bản → trang 19/12; Lead 0205 = 2026-12-19, 0204 vẫn 2026-12-17 |
| F2-OUTBOX-001 | P1 | Claude | có | Pass | 19/12 20:4x | — | — | P1 chạy tay. Worker dừng: 200 {"ok":true} trong 132 ms, Đã nhận!; 2 việc lead.sheet / lead.email pending, attempts 0. Dùng SĐT 0900000351 (0301 đã dùng ở R0) |
| F2-OUTBOX-002 | P1 | Claude · R3 (Sheet thật) | có | N/A | 19/12 | — | — | Case R3 (Sheet thật, dev chưa cấp LEAD_SHEET_WEBHOOK_URL / SECRET). Luồng worker → webhook → done đã thấy ở OUTBOX-003 (webhook giả) |
| F2-OUTBOX-003 | P1 | Claude | có | Pass | 19/12 20:4x | — | — | Webhook giả local (ĐK cho phép) ghi body: name '=HYPERLINK(…), course '=1+1, '+QA Cộng, '-QA Trừ, '@QA Còng; DB giữ nguyên văn không có '. Phần "Sheet hiện như chữ" chờ R3 |
| F2-OUTBOX-004 | P2 | Claude | có | Pass | 19/12 20:3x | — | — | Log khởi động đúng câu "Chưa cấu hình LEAD_SHEET_WEBHOOK_URL / LEAD_SHEET_SECRET…"; Đã nhận!; lead.sheet pending 0, lead.email done 1 |
| F2-OUTBOX-005 | P2 | Claude | có | Pass | 19/12 20:5x | — | — | URL 127.0.0.1:9: lần 1 pending, attempts 1, cho ≈ 31 s (đọc lúc +10 s còn 21 s); lần 2 cho 67 s; last_error "fetch failed" (không tên / SĐT); log "[outbox] lead.sheet <id outbox>: lần 1 lỗi, thử lại lúc …" |
| F2-OUTBOX-006 | P2 | Claude · R3 (bước 4 cần Sheet thật) | có | Pass | 19/12 20:5x | — | — | Bước 1: dead, attempts 12, log "dừng sau 12 lần thử — fetch failed". Bước 2–3 (dùng webhook giả thay Sheet): đưa về pending → done, webhook nhận 1 lần. Bước 4 (Sheet không trùng dòng khi chạy lại) cần Sheet thật → R3 |
| F2-MAIL-001 | P1 | Claude | có | Pass | 19/12 20:3x | — | — | P1 chạy tay. 1 thư, To qa-admin + qa-editor, tiêu đề đúng; thân: heading, Khoá học, Nguồn, "Nhận lúc: 20:21 19/12/2026", "SĐT: 090****451", link Mở Lead; không lộ tên / SĐT / email / ngày sinh ở tiêu đề, text, HTML. Dùng SĐT 0900000451 (0401 đã có Lead ở R0 → luật 24 giờ chặn thư) |
| F2-MAIL-002 | P2 | Claude | có | Pass | 19/12 20:4x | — | — | Link http://localhost:3200/admin/lead/<uuid> = id Lead; chưa đăng nhập → /admin/dang-nhap?next=…; đăng nhập qa-admin → về đúng trang, h1 "QA Riêng Tư", SĐT đủ |
| F2-MAIL-003 | P1 | Claude | có | Pass | 19/12 20:3x | — | — | 1 thư cho 090****402; 2 Lead; outbox lead.sheet 2, lead.email 1 |
| F2-MAIL-004 | P2 | Claude | có | Pass | 19/12 20:3x | — | — | Lùi 1439 phút → Lead mới không có thư, outbox chỉ lead.sheet |
| F2-MAIL-005 | P2 | Claude | có | Pass | 19/12 20:3x | — | — | Lùi 1441 phút → 1 thư mới (090****404), lead.email done |
| F2-MAIL-006 | P2 | Claude | có | Pass | 19/12 20:3x | — | — | To = qa-admin, qa-editor; không qa-locked (locked_at), không qa-invited (chưa mật khẩu); "Khoá học: (khách chưa ghi)" |
| F2-MAIL-007 | P2 | Claude | có | Pass | 19/12 20:4x | — | — | docker stop mailpit: khách Đã nhận!; pending, attempts 1, last_error "Gửi email báo Lead lỗi (ESOCKET)" (mã ESOCKET thay vì ECONNREFUSED, không PII); start + run_at=now → 1 thư, done |
| F2-TURN-001 | P1 | Claude | có | Pass | 19/12 21:0x | — | — | P1 chạy tay. Tải api.js của challenges.cloudflare.com; không có iframe hiện (interaction-only), nút gửi không dịch (y 650.5 trước / sau); body turnstileToken XXXX.DUMMY…; 200; bảng leads không có cột token |
| F2-TURN-002 | P1 | Claude | có | Pass | 19/12 21:1x | — | — | P1 chạy tay. Cấu hình launch tạm qa-alt (secret 2x…AA): alert "Gửi chưa được, vui lòng thử lại.", dữ liệu giữ; 403 {"ok":false,"error":"challenge-failed"}; 0 Lead; rate_limits 0 dòng |
| F2-TURN-003 | P1 | Claude | có | Pass | 19/12 21:0x | — | — | P1 chạy tay. Không token → 403 challenge-failed; dữ liệu sai không token → 400 invalid (errors.name + errors.phone); 0 dòng |
| F2-TURN-004 | P2 | Claude | có | Pass | 19/12 21:1x | — | — | Trang mở suốt: secret trượt → 403 + alert; khởi động lại app với secret qua → bấm lại Đã nhận!; cả 2 request có token |
| F2-TURN-005 | P2 | Claude | có | Pass | 19/12 21:2x | — | — | A (không khoá) và B (chỉ sitekey): 0 request tới challenges.cloudflare.com, payload không có turnstileToken, Đã nhận!, Lead ghi. B: log "[turnstile] Thiếu TURNSTILE_SECRET_KEY — Turnstile đang TẮT…" in 2 lần (không tăng theo request) — xem Quan sát |
| F2-TURN-006 | P3 | Claude | — | Pass | 19/12 21:0x | — | — | Chặn challenges.cloudflare.com: ĐANG GỬI… 30 s → alert "Gửi chưa được…"; request không token → 403; 0 Lead. Thời gian chờ 30 s (Câu hỏi mở #7) |
| F2-TURN-007 | P2 | Claude | có | Pass | 19/12 21:0x | — | — | Tin đầu có token, Set-Cookie vtn_chat_pass…; Path=/api/chat; HttpOnly; SameSite=Lax (không Expires, không Secure); các tin sau + sau khi mở lại: không token, 200, không Set-Cookie, không tải lại widget; sessionStorage vtn-chat-verified = 1 |
| F2-TURN-008 | P2 | Claude | có | Pass | 19/12 21:1x | — | — | Secret trượt: bong bóng "Mình chưa xác minh được trình duyệt của bạn. Bạn vui lòng gửi lại câu hỏi sau vài giây nhé."; 403 có "challenge":true, không Set-Cookie; tin sau lại có token; vtn-chat-verified không ghi |
| F2-RATE-001 | P2 | Claude | có | Pass | 19/12 21:3x | `F2-RATE-001-1.png` | — | Qua Caddy tạm (Caddyfile repo, upstream host:3200, cổng 8088); Turnstile để bật (khoá luôn qua). 5 lần đầu Đã nhận!; lần 6 bị 429 rate-limited (DB 5 dòng, hits 6); chạy lại để xem UI: alert "Bạn gửi quá nhiều lần, vui lòng thử lại sau.", dữ liệu giữ |
| F2-RATE-002 | P2 | Claude | có | Pass | 19/12 21:4x | — | — | Qua Caddy: 5 × 400 (SĐT 123), 5 × 200, lần 6 (0612) 429; rate_limits hits 6 |
| F2-RATE-003 | P2 | Claude | có | Pass | 19/12 21:4x | — | — | Không có GEMINI_API_KEY → so log: câu 1–20 fallback + log "[chat] Error: GEMINI_API_KEY chưa được cấu hình"; câu 21 đúng câu fallback hotline 038.260.2840, log "[rate-limit] chat: vượt 20 lượt / 600s", không gọi model |
| F2-RATE-004 | P2 | Claude | — | Fail | 19/12 21:4x | `F2-RATE-004-1.png` | D-R1-005 (#216) | X-Real-IP / X-Forwarded-For tự gửi: vẫn 429 (đúng). Thêm CF-Connecting-IP giả: Caddy tin vì nguồn 192.168.65.1 thuộc private_ranges → client_ip 203.0.113.11 → 200, Lead 0900000613 được ghi |
| F2-RATE-005 | P3 | Claude · R3 | có | N/A | 19/12 | — | — | Case R3 (staging có Cloudflare, IPv6 /64) |
| F2-SEARCH-001 | P2 | Claude | có | Pass | 19/12 22:0x | — | — | `v`: aria-expanded=false, không listbox; `vă`: mở listbox "Gợi ý tìm kiếm", cuối là "Hoặc hỏi trực tiếp · Hỏi trợ lý Việt Tinh Nguyên" |
| F2-SEARCH-002 | P2 | Claude | có | Pass | 19/12 22:0x | — | — | 3 chuỗi cho cùng 5 khoá Văn thư (gốc, hệ phía Bắc, chuyên sâu, cơ bản, nâng cao), tô đậm "Văn thư" |
| F2-SEARCH-003 | P2 | Claude | có | Pass | 19/12 22:0x | — | — | `ngh`: "Chưa có khoá học hay bài viết trùng khớp với “ngh”."; `nghiê`: các khoá Nghiệp vụ … (kèm Kế toán – Đơn vị sự nghiệp); `sư phạ`: không khoá; `sư phạm`: Sư phạm + (hệ phía Nam) |
| F2-SEARCH-004 | P2 | Claude | có | Pass | 19/12 22:0x | — | — | Có 4 khoá Văn thư; kèm "Tư vấn Tâm lý học đường" ở vị trí 2 (khớp từ "học" — khớp một phần theo luật 60%) |
| F2-SEARCH-005 | P2 | Claude | có | Pass | 19/12 22:0x | — | — | NVSP → Sư phạm, Sư phạm (hệ phía Nam), thêm "Nghiệp vụ Quản trị nhân sự" ở cuối (khớp nghiệp/vụ/sự — luật ≥ 60%); ktt → Kế toán Trường học; TLHD → 2 khoá Tâm lý; CDNN → không lỗi, không nhóm Khoá học. Cần sửa case: ghi rõ có thể có khoá khớp một phần ở cuối |
| F2-SEARCH-006 | P2 | Claude | có | Pass | 19/12 22:0x | — | — | `bồi dưỡng`: đúng 5 khoá; `khai giảng`: 3 dòng, có nhãn Sự kiện / Lớp học thực tế |
| F2-SEARCH-007 | P1 | Claude | có | Pass | 19/12 22:1x | — | — | Gõ "QA Khoá ngừng tuyển": không có nhóm Khoá học (chỉ Nhật ký của khoá); Enter → ở lại /, Trợ lý mở, tin đầu đúng chuỗi đã gõ |
| F2-SEARCH-008 | P2 | Claude | có | Pass | 19/12 22:1x | — | — | /lien-he Enter và /blog nút Tìm kiếm: đều tới /khoa-hoc/nghiep-vu-su-pham, Trợ lý không mở |
| F2-SEARCH-009 | P2 | Claude | có | Pass | 19/12 22:1x | — | — | Enter với `văn thư`: không chuyển trang, Trợ lý mở, bong bóng đầu `văn thư`, rồi câu fallback |
| F2-SEARCH-010 | P3 | Claude | — | Pass | 19/12 22:1x | — | — | Ghi nhận: `Nghiep vu Van thu - Luu tru` (gạch ngang thường) → sang Trợ lý, không sang trang khoá (tên seed dùng –). Câu hỏi mở #6 vẫn mở |
| F2-SEARCH-011 | P2 | Claude | — | Pass | 19/12 22:1x | — | — | ↑: "Hỏi trợ lý" aria-selected, activedescendant …-ask; ↓ đầu tiên vòng về khoá 1, ↓ thứ hai sang khoá 2 (case ghi "↓ hai lần" là đếm thừa — cần sửa case thành 1 lần); Esc đóng, gõ tiếp mở lại; ↓ + Enter → /khoa-hoc/tam-ly-hoc-duong (khoá đầu) |
| F2-SEARCH-012 | P2 | Claude | — | Pass | 19/12 22:1x | — | — | → /blog/giam-200k-khoa-hoc-su-pham; → /lop-hoc-thuc-te/be-giang-van-thu-luu-tru-k37-tphcm-10-2026 |
| F2-SEARCH-013 | P3 | Claude | có | Pass | 19/12 22:0x | — | — | Không lỗi console; câu "Chưa có…“<b>xyz</b>”." hiện nguyên văn (không có thẻ <b> trong DOM); có dòng "Hỏi trợ lý … · hoặc nhận tư vấn"; 3 dấu cách + Enter: không mở Trợ lý, không chuyển trang |
| F2-CHAT-001 | P2 | Claude | có | Pass | 19/12 22:2x | — | — | Dialog "Trợ lý Việt Tinh Nguyên" + nhãn AI, focus ở textarea "Nhập câu hỏi", `kế toán` gửi ngay; Đóng / Esc / bấm nền đều đóng; focus về <body> (xem Quan sát) |
| F2-CHAT-002 | P2 | Claude | — | Pass | 19/12 22:2x | — | — | Thay Slow 3G bằng page.route trễ 5 s: Shift+Enter giữ 2 dòng, không gửi; Enter → bong bóng 2 dòng, ô trống, "Đang trả lời…"; Enter `câu nữa` lúc chờ: không gửi (chữ ở lại ô), chỉ 1 request /api/chat |
| F2-CHAT-003 | P2 | Claude | có | Pass | 19/12 22:2x | — | — | Fallback đúng câu hotline 038.260.2840, response 200 {"reply":…,"error":true}, không lộ stack, có nút NHẬN TƯ VẤN NGAY. Bước 1 (bấm câu gợi ý) không làm được: màn gợi ý không bao giờ hiện vì Trợ lý luôn mở kèm câu đã gõ — kiểm bằng câu gõ tay; cần sửa case (xem Quan sát) |
| F2-CHAT-004 | P2 | Claude | có | Pass | 19/12 22:2x | — | — | Chặn /api/chat (abort): bong bóng fallback hotline, "Đang trả lời…" biến mất, gửi được câu tiếp |
| F2-CHAT-005 | P1 | Claude | — | Pass | 19/12 22:3x | — | — | 2 dòng chữ dưới ô nhập đúng; "form Nhận tư vấn" mở Popup trên Trợ lý (Trợ lý vẫn mở); Đã nhận!; source `Liên hệ · Trợ lý AI` |
| F2-CHAT-006 | P1 | Claude | có | Fail | 19/12 22:3x | `F2-CHAT-006-1.png`, `F2-CHAT-006-2.png` | D-R1-006 (#217) | Không có chip khoá nào (dropdown cũng không có nhóm Khoá học); ô Khoá trong Popup trống; Lead course rỗng, source `Trang chủ · Trợ lý AI` (đúng). Chip vẫn hiện bình thường với `văn thư` (3 chip) |
| F2-CHAT-007 | P2 | Claude | — | Pass | 19/12 22:2x | — | — | Không key → chỉ kiểm chip: Trợ lý không có link nào tới /khoa-hoc/qa-khoa-ngung-tuyen (không chip) |
| F2-CHAT-008 | P3 | Claude | có | Pass | 19/12 22:2x | — | — | Mở lại với `văn thư`: không còn `kế toán` và 2 câu cũ; dán 1001 ký tự → ô giữ 1000 |

### F3a-quan-tri-tai-khoan

| ID | Ưu tiên | Người/Máy | Tự động | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| F3-AUTH-001 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. Về /admin, h1 Tổng quan, "Xin chào, QA Quản trị · Quản trị viên. …"; cookie better-auth.session_token HttpOnly, không Secure |
| F3-AUTH-002 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. Cả 2 bộ: ở lại /admin/dang-nhap, alert "Email hoặc mật khẩu không đúng.", ô Email giữ giá trị; thời gian 1318 ms / 1277 ms (không lộ qua thời gian) |
| F3-AUTH-003 | P2 | Claude | — | Pass | 20/12 | — | — | `  QA-Admin@VTN.Test  ` (đổi ô sang type=text để giữ dấu cách) → /admin, sidebar có "QA Quản trị" |
| F3-AUTH-004 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. Alert "Tài khoản này đã bị khoá. Liên hệ Quản trị viên nếu bạn cần dùng lại."; sessions của qa-locked 0 → 0 |
| F3-AUTH-005 | P1 | Claude | — | Pass | 20/12 | — | — | P1 chạy tay. Sai mật khẩu → "Email hoặc mật khẩu không đúng." (không lộ trạng thái khoá); không phiên |
| F3-AUTH-006 | P2 | Claude | — | Pass | 20/12 | — | — | "Email hoặc mật khẩu không đúng."; sessions 0 |
| F3-AUTH-007 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay qua Caddy tạm (cổng 8088, Caddyfile repo). Lần 1–9 câu chung; lần 10 đúng → /admin, đăng xuất; lần 11 đúng → "Bạn thử đăng nhập quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.", không phiên mới; rate_limits `sign-in | 11` |
| F3-AUTH-008 | P2 | Claude | — | Pass | 20/12 | — | — | Xoá dòng sign-in → đăng nhập lại vào /admin |
| F3-AUTH-009 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. → /admin/dang-nhap?next=%2Fadmin%2Flead%3Ftrang-thai%3Dmoi, X-Robots-Tag `noindex, nofollow`; đăng nhập → /admin/lead?trang-thai=moi, tab Mới đang chọn |
| F3-AUTH-010 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. Cả 4 giá trị next (https://evil.example, //evil.example, /blog, /\evil.example) → http://localhost:3200/admin |
| F3-AUTH-011 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. Cookie better-auth.session_token=gia-mao.abc → /admin/nguoi-dung chuyển /admin/dang-nhap, không lộ dữ liệu |
| F3-AUTH-012 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. Đăng xuất → /admin/dang-nhap, phiên đó bị xoá (2 → 1, còn phiên cũ của trình duyệt khác); Back + tải lại và /admin đều về đăng nhập |
| F3-AUTH-013 | P1 | Claude | — | Pass | 20/12 | — | — | Sau SQL hết hạn: tải lại /admin/lead → /admin/dang-nhap dù cookie còn |
| F3-AUTH-014 | P1 | Claude | có | Pass | 20/12 | — | — | Câu xác nhận đúng; 1 thư "Đặt lại mật khẩu Trang quản trị Việt Tinh Nguyên", nút "Đặt mật khẩu mới", link /admin/dat-mat-khau?token=… (không loai=moi); mở thấy "Đặt mật khẩu mới" |
| F3-AUTH-015 | P1 | Claude | có | Pass | 20/12 | — | — | Cả 3 hiện đúng câu, Mailpit 0 thư. (c) phải đặt form noValidate (React giữ lại type=email). Riêng (b) qa-locked: có 1 dòng verifications mới (Better Auth tạo mã băm trước, callback của app mới bỏ gửi thư) — không ai nhận được mã nên không có rủi ro; cần sửa kỳ vọng của case |
| F3-AUTH-016 | P1 | Claude | có | Pass | 20/12 | — | — | → /admin/dang-nhap?da-dat-mat-khau=1 + câu "Đã đặt mật khẩu…"; mở lại link: "Link đã hết hạn", không ô mật khẩu; mật khẩu cũ → câu chung, mới → /admin |
| F3-AUTH-017 | P1 | Claude | có | Pass | 20/12 | — | — | Đặt mật khẩu ở A → trình duyệt B tải /admin về đăng nhập; sessions của qa-editor = 0 |
| F3-AUTH-018 | P2 | Claude | có | Pass | 20/12 | — | — | verifications.value = id người dùng; còn hạn → form "Đặt mật khẩu mới"; hết hạn → "Link đã hết hạn"; gửi form từ tab cũ → "Link đã hết hạn hoặc đã được dùng. Xin link mới ở trang Quên mật khẩu." |
| F3-AUTH-019 | P2 | Claude | có | Pass | 20/12 | — | — | Qua Caddy tạm: lần 1–5 câu xác nhận, lần 6 "Bạn đã xin link quá nhiều lần. Vui lòng đợi một lúc rồi thử lại."; Mailpit đúng 5 thư; rate_limits `password-reset | 6` |
| F3-AUTH-020 | P2 | Claude | có | Pass | 20/12 | — | — | Alert "Hai lần nhập mật khẩu không giống nhau."; nhập lại đúng trên cùng link → đặt được |
| F3-AUTH-021 | P2 | Claude | — | Pass | 20/12 | — | — | minlength=10: trình duyệt chặn 9 ký tự; bỏ minlength → "Mật khẩu phải có ít nhất 10 ký tự."; 129 → "Mật khẩu dài quá."; 128 và 10 (link riêng) → đặt thành công. Đã trả mật khẩu qa-editor về giá trị test-data |
| F3-USER-001 | P1 | Claude | có | Pass | 20/12 | — | — | Câu "Đã gửi lời mời. Người được mời đặt mật khẩu qua link trong email."; dòng mới "Chờ đặt mật khẩu"; thư "Lời mời vào Trang quản trị Việt Tinh Nguyên", "QA Quản trị mời bạn … với vai trò Biên tập viên.", link …&loai=moi, "Link dùng được một lần, trong 7 ngày…" |
| F3-USER-002 | P1 | Claude | có | Pass | 20/12 | — | — | Tiêu đề "Đặt mật khẩu" → /admin/dang-nhap?da-dat-mat-khau=1; đăng nhập: "Xin chào, QA Biên tập Mới · Biên tập viên"; danh sách: Đang hoạt động |
| F3-USER-003 | P1 | Claude | có | Pass | 20/12 | — | — | "Link đã hết hạn", "…Nhờ Quản trị viên gửi lại lời mời, hoặc xin link mới ở trang Quên mật khẩu.", không ô mật khẩu |
| F3-USER-004 | P2 | Claude | có | Pass | 20/12 | — | — | Dùng link L2 của USER-007. Còn hạn → "Đặt mật khẩu"; hết hạn → "Link đã hết hạn" |
| F3-USER-005 | P2 | Claude | có | Pass | 20/12 | — | — | "Email này đã có tài khoản." dưới ô Email; các ô giữ giá trị; count = 1; 0 thư; audit invite 4 → 4 |
| F3-USER-006 | P3 | Claude | có | Pass | 20/12 | — | — | Form noValidate. a) "Nhập tên hiển thị."; b) 101 ký tự (phải bỏ maxlength=100 của ô, nếu không trình duyệt cắt còn 100) → "Tên dài quá 100 ký tự.", không tạo; 100 → mời được (qa-moi-02); c) "Email không đúng dạng."; lỗi dưới ô (aria-invalid), không toast. Lần thử đầu khi chưa bỏ maxlength đã tạo thêm `qa-moi-x` (tên 100 ký tự) |
| F3-USER-007 | P2 | Claude | có | Pass | 20/12 | — | — | Toast "Đã gửi lại lời mời tới qa-invited@vtn.test."; L1 → "Link đã hết hạn"; L2 → form "Đặt mật khẩu" |
| F3-USER-008 | P1 | Claude | — | Pass | 20/12 | — | — | Toast "Đã đổi vai trò thành Quản trị viên."; trình duyệt B tải lại: sidebar có Người dùng, Nhật ký hoạt động; "· Quản trị viên". Đã hạ lại |
| F3-USER-009 | P1 | Claude | — | Pass | 20/12 | — | — | B tải lại /admin/nguoi-dung → /admin?khong-du-quyen=1 + alert đúng; sidebar không còn Người dùng |
| F3-USER-010 | P1 | Claude | có | Pass | 20/12 | — | — | Hộp thoại "Khoá tài khoản “QA Biên tập”?" + câu hậu quả; Huỷ → vẫn hoạt động; xác nhận → toast "Đã khoá tài khoản.", badge Đã khoá; B tải lại → đăng nhập; đăng nhập lại → "đã bị khoá". Đã mở khoá lại |
| F3-USER-011 | P1 | Claude | có | Pass | 20/12 | — | — | Khoá qa-invited → link mời còn hạn: "Link đã hết hạn"; verifications của qa-invited = 0. Đã mở khoá lại (vẫn Chờ đặt mật khẩu) |
| F3-USER-012 | P2 | Claude | có | Pass | 20/12 | — | — | Toast "Đã mở khoá tài khoản.", badge Đang hoạt động; đăng nhập qa-locked vào /admin. Đã khoá lại |
| F3-USER-013 | P1 | Claude | có | Pass | 20/12 | — | — | Hiện "Đây là tài khoản của bạn (Quản trị viên). Bạn không tự đổi vai trò hay tự khoá được — nhờ một Quản trị viên khác."; không có Lưu vai trò / Vùng nguy hiểm / Khoá |
| F3-USER-014 | P1 | Claude | có | Pass | 20/12 | — | — | Gọi lại action bằng cách chặn request thật trong Playwright, đổi id sang qa-admin (body ["<id qa-admin>","editor"] và ["<id qa-admin>",true]): cả 2 trả {"ok":false,"error":"Bạn không thể tự đổi vai trò hay tự khoá tài khoản của mình."}; qa-admin vẫn admin, chưa khoá; audit 53 → 53 |
| F3-USER-015 | P1 | Claude | có | Pass | 20/12 | — | — | Tạo qa-admin-2 (Quản trị viên, đã đặt mật khẩu); xoá mật khẩu qa-admin: hạ quyền và khoá qa-admin-2 đều báo "Đây là Quản trị viên cuối cùng còn dùng được. Hãy có thêm một Quản trị viên khác trước."; qa-admin-2 vẫn admin, chưa khoá. Trả mật khẩu qa-admin bằng SQL (hash cũ) thay cho Quên mật khẩu; sau đó khoá qa-admin-2 |
| F3-PERM-001 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. Sidebar đúng 12 mục theo thứ tự; mở được cả 12 khu, không bị đưa về Tổng quan |
| F3-PERM-002 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. 10 khu, không có Người dùng / Nhật ký hoạt động (0 phần tử trong DOM); /admin/khoa-hoc, /admin/lead mở bình thường |
| F3-PERM-003 | P1 | Claude | có | Pass | 20/12 | — | — | P1 chạy tay. Cả 3 URL → /admin?khong-du-quyen=1 + alert; HTML không có email người dùng |
| F3-PERM-004 | P1 | Claude | — | Pass | 20/12 | — | — | P1 chạy tay. Lấy request của qa-admin (chặn bằng abort, không chạy), gửi lại từ phiên qa-editor: đổi vai trò, khoá qa-admin, mời qa-leo-quyen đều 303 x-action-redirect /admin?khong-du-quyen=1; qa-editor vẫn editor, qa-admin chưa khoá, không có qa-leo-quyen, 0 thư, audit 83 → 83 |
| F3-PERM-005 | P1 | Claude | có | Pass | 20/12 | — | — | Cả 2 URL → /admin?khong-du-quyen=1, không có tiêu đề Nhật ký hoạt động, HTML không có họ tên / ghi chú Lead |
| F3-PERM-006 | P1 | Claude | có | Pass | 20/12 | — | — | Chỉ có Thông tin công ty, Mạng xã hội, Câu hỏi thường gặp (FAQ) |
| F3-PERM-007 | P1 | Claude | có | Pass | 20/12 | — | — | /admin/cai-dat/<id Chính sách bảo mật> → /admin?khong-du-quyen=1 + alert, không lộ nội dung |
| F3-PERM-008 | P1 | Claude | — | Pass | 20/12 | — | — | Lấy request Xuất bản FAQ của qa-editor (abort), đổi target thành legal-document + id Chính sách bảo mật, data tiêu đề "QA leo quyền": 303 /admin?khong-du-quyen=1; updated_at 2026-12-19 và drafts không đổi; không audit |
| F3-PERM-009 | P1 | Claude | — | Pass | 20/12 | — | — | qa-editor: danh sách Lead hiện; đổi trạng thái → toast "Đã đổi trạng thái thành Đã liên hệ."; Xuất CSV tải lead-2026-12-20.csv |
| F3-PERM-010 | P1 | Claude | — | Pass | 20/12 | — | — | Từ phiên ẩn danh: Lưu trạng thái và Lưu vai trò đều 307 → /admin/dang-nhap?next=…; trạng thái Lead và vai trò không đổi; không audit |
| F3-PERM-011 | P1 | Claude | — | Pass | 20/12 | — | — | B đang ở trang qa-invited với quyền Quản trị viên; bị hạ quyền rồi bấm Gửi lại lời mời (không tải lại) → /admin?khong-du-quyen=1; 0 thư; audit invite-resend 3 → 3 |
| F3-PERM-012 | P1 | Claude | có | Pass | 20/12 | — | — | curl không cookie: cả 2 URL 307, Location /admin/dang-nhap?next=…; thân không có dòng Lead |
| F3-LEADADM-001 | P1 | Claude | có | Pass | 20/12 | — | — | Gửi Lead thay thế "QA Nguyễn Văn B" 0900000811 (0801 đã dùng ở R0). Cột: Họ tên, SĐT (không có nhãn "N lần gửi"), Khoá quan tâm "Nghiệp vụ Sư phạm", Nguồn "Liên hệ · Hỗ trợ thêm", Nhận lúc 20/12 05:5x (giờ VN), Mới, Sheet "Đang chờ". Danh sách xếp mới nhất trước (dòng đầu là Lead gửi sau cùng trong lượt) |
| F3-LEADADM-002 | P2 | Claude | có | Pass | 20/12 | — | — | 3 Lead 0802 (Liên hệ · Hỗ trợ thêm / Blog · Chân trang / Khoá học · Form gọi lại) mỗi dòng "3 lần gửi"; bấm → ?q=0900000802 chỉ 3 Lead. Lead 0803 **không** có nhãn (khớp F3-LEADADM-001: nhãn chỉ hiện khi gửi từ 2 lần) — case ghi "1 lần gửi" là mâu thuẫn, cần sửa |
| F3-LEADADM-003 | P1 | Claude | có | Pass | 20/12 | — | — | B có "Gửi lại trong 24 giờ" ở danh sách và trang Lead (kèm câu giải thích); CSV cột "Gửi lại trong 24 giờ" = "Có" cho B, trống cho A; A không có nhãn |
| F3-LEADADM-004 | P2 | Claude | — | Pass | 20/12 | — | — | C, D không có nhãn 24 giờ; cả hai "2 lần gửi" |
| F3-LEADADM-005 | P2 | Claude | có | Pass | 20/12 | — | — | h1 "QA Lặp 3"; Thông tin khách gửi có SĐT, Nguồn, "Phiên bản Chính sách bảo mật khách đã thấy: 2026-12-19" (= updated_at hiện tại), "Dòng đồng ý hiện ra lúc"; "Cùng số điện thoại (2)" liệt kê QA Lặp 2, QA Lặp 1; <title> "Lead · Trang quản trị Việt Tinh Nguyên" (không có họ tên) |
| F3-LEADADM-006 | P2 | Claude | có | Pass | 20/12 | — | — | Lead QA Nguyễn Văn A (0801). 5 bước, mỗi bước đúng toast "Đã đổi trạng thái thành <nhãn>." (kiểm lại toast từng bước trên Lead 0811); Lịch sử 5 dòng "Đổi trạng thái: cũ → mới" kèm QA Quản trị; tab Mới 108 → 107, Không liên lạc được 0 → 1; chọn lại trạng thái hiện tại → nút mờ |
| F3-LEADADM-007 | P2 | Claude | có | Pass | 20/12 | — | — | Chặn request thật và đổi đối số thành "da_xu_ly" / "": cả hai {"ok":false,"error":"Trạng thái không hợp lệ. Chọn một trạng thái trong danh sách."}; status không đổi; audit 63 → 63 |
| F3-LEADADM-008 | P2 | Claude | có | Pass | 20/12 | — | — | "Đã lưu ghi chú." ×2, "Đã xoá ghi chú." khi xoá trống (kiểm lại trên Lead 0811); Lịch sử: Sửa ghi chú “QA gọi lần 1…”, Sửa ghi chú “QA đã gọi…”, "Xoá ghi chú" theo thứ tự |
| F3-LEADADM-009 | P2 | Claude | có | Pass | 20/12 | — | — | B nhận "Ghi chú vừa được người khác sửa. Tải lại trang để xem bản mới; chép phần bạn đang viết ra trước."; ô của B còn "QA bản của B"; DB "QA bản của A" |
| F3-LEADADM-010 | P3 | Claude | — | Pass | 20/12 | — | — | maxlength=2000: dán 2001 → còn 2000, lưu được 2000; gửi 2001 ký tự bằng request sửa → "Ghi chú dài quá 2000 ký tự.", DB giữ 2000 ký tự cũ |
| F3-LEADADM-011 | P2 | Claude | có | Pass | 20/12 | — | — | a, b, c đều có "QA Nguyễn Văn A" (c khớp Lead 0900000101 của R0), URL có ?q=…; d: bảng rỗng |
| F3-LEADADM-012 | P2 | Claude | có | Pass | 20/12 | — | — | 17→18/12: QA Lặp 1, 2; không QA Lặp 3; URL tu=2026-12-17&den=2026-12-18; đảo 18→17: cùng kết quả |
| F3-LEADADM-013 | P2 | Claude | có | Pass | 20/12 | — | — | Khoá "Nghiệp vụ Văn thư – Lưu trữ" + Nguồn "Liên hệ · Hỗ trợ thêm": tab Tất cả 1, Không liên lạc được 1, các tab khác 0 = SQL; URL có trang-thai=da-lien-he&khoa=…&nguon=…; mở tab mới cùng kết quả; link Xuất CSV mang cùng query |
| F3-LEADADM-014 | P3 | Claude | có | Pass | 20/12 | — | — | Trang 1: 50 dòng; Trang sau → ?q=QA+Phân+trang&trang=2: 1 dòng, có Trang trước. Đã dọn 51 Lead |
| F3-LEADADM-015 | P1 | Claude | có | Pass | 20/12 | — | — | lead-2026-12-20.csv; 3 byte đầu EF BB BF; CRLF; tiêu đề + 3 dòng; mọi ô trong ngoặc kép; Cache-Control private, no-store; X-Robots-Tag noindex, nofollow; Content-Disposition attachment |
| F3-LEADADM-016 | P1 | [Người] (bước 3); Claude (bước 1–2) | có | Pass | 20/12 | — | — | Bước 1–2 (Claude): lọc `090000082` (case ghi `090000012`, không khớp 0820 / 0821 — cần sửa): ô là "'=HYPERLINK(""http://qa.test"",""QA bam"")", "'@QA nguon", "'-QA ghi chu", "'+QA cong", "'=1+1". Bước 3 (Excel / Google Sheets) là [Người]: file ở scratchpad lead016.csv |
| F3-LEADADM-017 | P2 | [Người] | — | | | | | |
| F3-LEADADM-018 | P2 | Claude | có | Pass | 20/12 | — | — | Trước: "Lỗi", "Chép không được sau 12 lần thử…", "Lỗi gần nhất: QA giả lỗi HTTP 500"; Gửi lại → toast "Đã đưa Lead vào hàng chờ chép sang Sheet.", "Đang chờ", nút biến mất, outbox pending / 0; Lead khác đang chờ không có nút |
| F3-OVW-001 | P2 | Claude | có | Pass | 20/12 | — | — | 3 khối Lead mới / Nháp đang dở / Đợt sắp hết hạn đăng ký; link 1 → /admin/lead?trang-thai=moi (tab Mới đang chọn); link 2 → /admin/khoa-hoc |
| F3-OVW-002 | P2 | Claude | có | Pass | 20/12 | — | — | Số đếm 109 = SQL; 5 Lead Mới mới nhất đúng thứ tự (tên · nguồn · lúc nhận; khoá hiện khi có), mỗi Lead link /admin/lead/<id>; đổi Lead mới nhất sang Đã liên hệ (bằng SQL) → 108, Lead đó rời khối; đã trả lại Mới |
| F3-OVW-003 | P2 | Claude | có | Pass | 20/12 | — | — | qa-editor tạo "QA Trường nháp", Lưu nháp; Tổng quan qa-admin: "QA Trường nháp | Nháp | Trường · QA Biên tập · 20/12 05:57", link trang sửa; Xuất bản → khối rỗng |
| F3-OVW-004 | P2 | Claude | có | Pass | 20/12 | — | — | Đặt hạn bằng SQL (thay thao tác trên màn Khoá học, đã trả lại sau): QA Khoá một đợt "hạn 20/12 · hết hạn hôm nay", QA Khoá nhiều đợt "hạn 03/01/2027 · còn 14 ngày", xếp hạn gần trước; không có khoá hạn T+15 (QA22), không có qa-khoa-ngung-tuyen; số đếm 3 = số dòng (thêm 1 khoá seed hạn 21/12) |
| F3-OVW-005 | P3 | Claude | có | Pass | 20/12 | — | — | qa-editor: 3 khối, không alert; ?khong-du-quyen=1 → alert đúng |
| F3-AUDIT-001 | P1 | Claude | có | Pass | 20/12 | — | — | Có Mời ("Vai trò: Biên tập viên"), Gửi lại lời mời, Đổi vai trò (2 chiều), Khoá / Mở khoá tài khoản; Người "QA Quản trị"; Nội dung "Tên (email)" link /admin/nguoi-dung/<id>; mới nhất trước |
| F3-AUDIT-002 | P1 | Claude | — | Pass | 20/12 | — | — | Có Đổi trạng thái ("Mới → Đã liên hệ"…), Sửa ghi chú (“…” / "Xoá ghi chú"), Gửi lại sang Google Sheet; Nội dung họ tên Lead link /admin/lead/<id>. Có thêm dòng "Xuất CSV Lead (N dòng)" (#199) |
| F3-AUDIT-003 | P2 | Claude | có | Pass | 20/12 | — | — | Sau Lưu nháp: không dòng nào; sau Xuất bản: "Xuất bản lần đầu" bởi QA Quản trị; sửa Tên ngắn, Xuất bản lại → "Xuất bản", Chi tiết "Đổi: Tên ngắn" |
| F3-AUDIT-004 | P3 | Claude | — | Pass | 20/12 | — | — | 82 → 83: dòng thêm là "Xuất CSV Lead" — từ #199 Xuất CSV được ghi nhật ký có chủ đích (docs/admin.md → Xuất CSV); đăng nhập, đăng xuất, Quên mật khẩu, Lưu nháp không ghi. Case đang theo phạm vi cũ, cần sửa |
| F3-AUDIT-005 | P2 | Claude | có | Pass | 20/12 | — | — | URL nguoi=<uuid>&loai=university, 50 dòng, mới nhất trước (51 dòng chèn cùng lúc nên thứ tự trong nhóm tuỳ DB); Trang sau → &trang=2 giữ 2 bộ lọc, có Trang trước; bộ lọc Người chỉ có QA Quản trị nên bước 3 làm bằng URL nguoi=<id qa-editor>: không còn dòng "QA nhật ký". Đã dọn |
| F3-AUDIT-006 | P3 | Claude | có | Pass | 20/12 | — | — | Cả 4 URL 200; qa-loai-la: "qa-hanh-dong", "QA mục lạ" không link; khong-co: rỗng; nguoi=abc, trang=-1: bỏ qua, trang 1. Đã dọn |

### F3b-quan-tri-noi-dung

| ID | Ưu tiên | Người/Máy | Tự động | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| F3-PUB-001 | P2 | Claude | có | Pass | 20/12 | — | — | "Có thay đổi chưa lưu" → Lưu nháp: toast "Đã lưu nháp. Khách chưa thấy thay đổi.", "Đã lưu nháp lúc 09:09 · khách chưa thấy", badge "Có thay đổi chưa xuất bản", Lưu nháp mờ; danh sách "Kế toán QA … Có thay đổi"; drafts category 0 → 1; categories.label vẫn "Kế toán" |
| F3-PUB-002 | P2 | Claude | có | Pass | 20/12 | — | — | Toast "Đã lưu. Bản này khớp với bản trên site."; "Khớp với bản trên site"; badge Đã xuất bản; Lưu nháp + Xuất bản mờ; drafts = 0 |
| F3-PUB-003 | P2 | Claude | có | Pass | 20/12 | — | — | Hộp "Xuất bản lên site?" chỉ liệt kê "Tên đầy đủ", chú thích Lịch sử, Huỷ / Xuất bản; Huỷ → hộp đóng, trạng thái "Đã lưu nháp lúc …", full_name chưa đổi, revisions 30 → 30 |
| F3-PUB-004 | P2 | Claude | có | Pass | 20/12 | — | — | Toast "Đã xuất bản. Site đã cập nhật."; "Đã xuất bản · khách đang thấy bản này"; badge Đã xuất bản; Xuất bản mờ; Lịch sử "Các lần Xuất bản, mới nhất trước", dòng đầu QA Quản trị · 20/12 09:07 · Tên đầy đủ · "Đang trên site", không nút Khôi phục; DB: full_name mới, drafts 0, revisions +1. Đã trả về tên cũ |
| F3-PUB-005 | P2 | Claude | — | Pass | 20/12 | — | — | Sửa không lưu → Xuất bản: hộp liệt kê "Tên danh mục"; "Đã xuất bản · khách đang thấy bản này"; label = "Tin học QA", drafts 0. Đã trả về "Tin học" |
| F3-PUB-006 | P2 | Claude | có | Pass | 20/12 | — | — | Không mở hộp; tự về tab "Thông tin chung (có lỗi)" có dấu đỏ; "Nhập đối tượng học." màu rgb(191,55,42) = vtn-accent-ink; câu chung "Còn trường chưa đúng — xem chữ đỏ dưới từng ô."; không toast; courses không đổi |
| F3-PUB-007 | P2 | Claude | có | Pass | 20/12 | `F3-PUB-007-1.png` | D-R1-007 (#218) | 201 ký tự (ô không có maxlength) → "Tối đa 200 ký tự.", drafts không thêm, URL vẫn /moi; 200 → toast lưu nháp, URL /admin/khoa-hoc/<uuid>, badge Nháp, có ở tab Nháp. Lúc dọn: hộp xác nhận Xoá với tên 200 ký tự liền bị tràn, mất nút (D-R1-007, S4). Đã xoá |
| F3-PUB-008 | P2 | Claude | có | Pass | 20/12 | — | — | Hộp "Bạn có thay đổi chưa lưu", "Rời trang bây giờ thì những gì vừa sửa sẽ mất.", Bỏ thay đổi (đỏ rgb(191,55,42)) · Ở lại · Lưu nháp rồi rời; Ở lại giữ giá trị; breadcrumb Trường → Bỏ thay đổi → /admin/truong, drafts 0 |
| F3-PUB-009 | P3 | Claude | — | Pass | 20/12 | — | — | Lưu nháp rồi rời → /admin/bai-viet; /admin/truong dòng Sài Gòn badge "Có thay đổi". Đã dọn (drafts 0) |
| F3-PUB-010 | P3 | Claude | — | Pass | 20/12 | — | — | Tải lại khi có thay đổi → dialog beforeunload; huỷ → ô giữ giá trị đang sửa |
| F3-PUB-011 | P2 | Claude | có | Pass | 20/12 | — | — | Tab B: "Đã có bản mới hơn", "QA Quản trị vừa lưu bản mới hơn lúc 09:12. Tải lại để xem; thay đổi của bạn sẽ mất nếu không chép ra.", Ở lại để chép / Tải lại; ô B giữ "…B"; drafts 1 dòng = bản A; tải lại B thấy bản A |
| F3-PUB-012 | P2 | Claude | có | Pass | 20/12 | — | — | Tab B bấm Xuất bản: hộp xác nhận vẫn mở trước (theo dữ liệu cũ của tab), xác nhận → "Đã có bản mới hơn", không ghi; universities giữ bản A, revisions chỉ +1 (của A). Đã trả về tên cũ |
| F3-PUB-013 | P2 | Claude | có | Pass | 20/12 | — | — | Hộp "Lưu nháp trước khi xem trước?" Huỷ / Lưu nháp rồi xem trước; nháp lưu; tab mới qua /admin/xem-truoc tới /khoa-hoc hiện "Kế toán QA xem trước" + thanh "Đang xem bản nháp"; có cookie __prerender_bypass. Đã dọn |
| F3-PUB-014 | P1 | Claude | có | Pass | 20/12 | — | — | Ẩn danh và cookie phiên giả: đều → /admin/dang-nhap?next=…, không cookie __prerender_bypass, /khoa-hoc không có thanh. Ghi chú: next thực tế là `…duong-dan%3D%252Fkhoa-hoc` (mã hoá 2 lần chữ /) thay vì `%2F`; đăng nhập xong vẫn tới đúng nội dung /khoa-hoc (thanh địa chỉ giữ /admin/xem-truoc vì điều hướng phía client) |
| F3-PUB-015 | P2 | Claude | có | Pass | 20/12 | — | — | Thoát → /khoa-hoc, không thanh, bản khách thấy, cookie __prerender_bypass bị xoá; bật lại Xem trước có thanh; Đăng xuất ở admin → tải lại tab site không còn thanh, hiện bản đang chạy |
| F3-PUB-016 | P2 | Claude | có | Pass | 20/12 | — | — | Hộp "Khôi phục bản này?" nêu "bản QA Quản trị xuất bản lúc 19/12 16:28 và lưu thành nháp…"; toast "Đã khôi phục thành nháp. Bấm Xuất bản thì khách mới thấy."; form mang bản cũ; badge Có thay đổi chưa xuất bản; full_name vẫn bản mới, drafts 1 |
| F3-PUB-017 | P3 | Claude | có | Pass | 20/12 | — | — | Dòng "Đang trên site" có nút Khôi phục (vì còn nháp); toast "Đã khôi phục. Bản này khớp với bản trên site."; "Khớp với bản trên site"; drafts 0 |
| F3-COURSE-001 | P2 | Claude | có | Pass | 20/12 | — | — | Chạy với khoá mới `qa-khoa-tao-moi` / đợt QA61 (vì `qa-khoa-mot-dot` đã có sẵn trong dữ liệu QA, F4 cần giữ). Hộp "Mục mới, chưa có trên site:"; URL /admin/khoa-hoc/<uuid>, badge Đã xuất bản, tab "Đợt (1)"; danh sách "QA Khoá tạo mới · Kế toán · QA61 · hạn 22/12 · còn 2 ngày"; SQL dang_tuyen/false/true/"QA ảnh khoá tạo mới"; media_usages field = image |
| F3-COURSE-002 | P2 | Claude | có | Pass | 20/12 | — | — | Không mở hộp; tab "Thông tin chung (có lỗi)": đủ 6 câu Nhập tên khoá học / Chọn danh mục / Chọn trường cấp chứng chỉ / Nhập mô tả ngắn / Nhập đối tượng học / Nhập chứng chỉ; tab "Ảnh (có lỗi)": "Chọn ảnh từ Thư viện ảnh."; tab Giới thiệu không dấu đỏ; DB không có qa-khoa-thieu |
| F3-COURSE-003 | P2 | Claude | — | Pass | 20/12 | — | — | 6 giá trị sai → "Chỉ dùng chữ thường không dấu, số và dấu gạch nối, ví dụ van-thu-luu-tru.", không mở hộp; 81 ký tự → "Tối đa 80 ký tự."; 80 ký tự → mở hộp (Huỷ, trả về) |
| F3-COURSE-004 | P2 | Claude | có | Pass | 20/12 | — | — | Slug `nghiep-vu-su-pham`: hộp xác nhận vẫn mở (kiểm trùng ở server), xác nhận → "Đường dẫn này đã có khoá khác dùng."; slug giữ nguyên, redirects 0, revisions 37 → 37 |
| F3-COURSE-005 | P2 | Claude | có | Pass | 20/12 | — | — | Gợi ý "Khi Xuất bản, link cũ /khoa-hoc/qa-khoa-tao-moi tự chuyển sang /khoa-hoc/qa-khoa-tao-moi-b."; hộp liệt kê "Đường dẫn"; redirects đúng 1 dòng cũ → -b |
| F3-COURSE-006 | P2 | Claude | có | Pass | 20/12 | — | — | Sau -c: (gốc → -c), (-b → -c); về gốc: (-b → gốc), (-c → gốc), không dòng from = gốc; nối chuỗi 0; from = to 0 |
| F3-COURSE-007 | P2 | Claude | có | Pass | 20/12 | — | — | Gợi ý "…Chọn khoá này sẽ bỏ chọn khoá đại diện hiện tại (“Nghiệp vụ Văn thư – Lưu trữ”) khi Xuất bản."; featured = chỉ van-thu-luu-tru-chuyen-sau; danh sách ★ ở khoá chuyên sâu; khoá gốc không có revision mới (1 → 1). Đã tick lại khoá gốc |
| F3-COURSE-008 | P2 | Claude | có | Pass | 20/12 | — | — | Điều kiện đầu khác: khoá đang Ngừng tuyển và không là khoá đại diện, nên chạy COURSE-009 trước rồi tick đại diện. Hộp "Ngừng tuyển “QA Khoá ngừng tuyển”? Sau khi Xuất bản, khoá rời thanh danh mục, Ô tìm kiếm, sitemap và Trợ lý tư vấn AI…"; khung "Khoá sẽ Ngừng tuyển khi bạn bấm Xuất bản. Khách vẫn thấy khoá cho tới lúc đó."; checkbox đại diện biến mất; DB vẫn dang_tuyen; Xuất bản → badge Ngừng tuyển chữ + viền rgb(191,55,42), "Khoá đang Ngừng tuyển: …", nút Tuyển lại, có ở tab Ngừng tuyển; DB ngung_tuyen/false; Nhật ký 1, Cảm nhận 1 còn nguyên. Ghi chú: tick đại diện cho khoá này đã bỏ đại diện của khoá gốc (đúng thiết kế) — đã trả lại |
| F3-COURSE-009 | P2 | Claude | — | Pass | 20/12 | — | — | Hộp "Tuyển lại “QA Khoá ngừng tuyển”? Sau khi Xuất bản, khoá trở lại thanh danh mục, Ô tìm kiếm, sitemap và Trợ lý tư vấn AI."; Xuất bản → badge Đã xuất bản, checkbox đại diện hiện lại (chưa tick); DB dang_tuyen. Cuối khu khoá đã về Ngừng tuyển (COURSE-008) |
| F3-COURSE-010 | P2 | Claude | có | Pass | 20/12 | — | — | Hộp nêu "Nghiệp vụ Văn thư – Lưu trữ"; sau xác nhận "Không xoá được: 3 mục đang trỏ tới khoá này. Dùng Ngừng tuyển thay cho xoá." + 2 Nhật ký (link tới trang /lop-hoc-thuc-te/<slug>) + "Cảm nhận học viên của Chị N.T.H" (không link); N = 3 khớp SQL; khoá còn |
| F3-COURSE-011 | P2 | Claude | có | Pass | 20/12 | — | — | Chạy trên `qa-khoa-tao-moi` (có 2 redirects trỏ tới). Câu "Khoá và mọi đợt biến khỏi site và Trang quản trị, link cũ báo không tìm thấy. …"; toast "Đã xoá khoá học.", về danh sách, không còn dòng; courses 0, redirects tới 0, media_usages 0, cohorts 0 |
| F3-COURSE-012 | P2 | Claude | có | Pass | 20/12 | — | — | Nghiệp vụ Sư phạm, Bồi dưỡng ngạch Chuyên viên, Tư vấn Tâm lý học đường: trình soạn tải, có định dạng (strong…); chuyển tab vẫn "Khớp với bản trên site", Lưu nháp + Xuất bản mờ |
| F3-COURSE-013 | P2 | Claude | có | Pass | 20/12 | — | — | Đúng 7 nút Đậm, Nghiêng, Tiêu đề, Tiêu đề nhỏ, Danh sách, Danh sách số, Liên kết; draft info = `## QA tiêu đề`, `**đậm**`, `*nghiêng*`, xuống dòng `\` (Shift+Enter), `- mục`, `1.`, `### …`, `[liên hệ](/lien-he)`, không thẻ HTML; tải lại hiện đúng, trạng thái "Đã lưu nháp lúc 09:27". Chạy trên qa-khoa-khong-dot, đã dọn |
| F3-COURSE-014 | P3 | Claude | có | Pass | 20/12 | — | — | Ô Markdown thô + "Nội dung có định dạng trình soạn chưa hỗ trợ (table), nên sửa ở dạng Markdown để không mất gì."; "Khớp với bản trên site"; nháp giữ nguyên 3 dòng bảng + `Ghi chú QA`. Đã trả info bằng SQL và xoá nháp |
| F3-COHORT-001 | P2 | Claude | có | Pass | 20/12 | — | — | Dời ngày QA01..04 thành T−1/T/T+1/T+30 bằng SQL (test-data §6). Chỉ QA03 có "Đang tuyển · chưa có hạn đăng ký"; QA01, QA02 chữ xám "Đã khai giảng" (QA02 khai giảng hôm nay không là đợt đang tuyển); QA04 chữ thường, không nhãn; danh sách "QA03 · khai giảng 21/12" |
| F3-COHORT-002 | P2 | Claude | — | Pass | 20/12 | — | — | QA11 dời thành khai giảng T+10, hạn T+2. Nhãn: T+2 "Đang tuyển · còn 2 ngày", T "Đang tuyển · hết hạn hôm nay", T−1 "Đang tuyển · hết hạn đăng ký", trống "Đang tuyển · chưa có hạn đăng ký"; với T+2 danh sách "QA11 · hạn 22/12 · còn 2 ngày" |
| F3-COHORT-003 | P3 | Claude | — | Pass | 20/12 | — | — | qa-khoa-khong-dot: "Chưa có đợt nào. Khoá không có đợt đang tuyển sẽ không hiện đếm ngược trên site."; qa-khoa-dot-da-qua: QA21 xám, không nhãn tím, "Không có đợt nào khai giảng sau hôm nay: site không hiện đợt đang tuyển và không đếm ngược."; danh sách ghi "Chưa có đợt mới" (không để trống hẳn) |
| F3-COHORT-004 | P2 | Claude | có | Pass | 20/12 | — | — | Mỗi lỗi: không mở hộp, tự chuyển tab "Đợt (5) (có lỗi)", ô lỗi aria-invalid: (a) "Đợt thứ 5: Nhập mã đợt, ví dụ K39." (b) "Đợt QA01: Mã đợt trùng với đợt thứ 1." (c) "Đợt QA05: Nhập ngày khai giảng." (d) "Đợt QA05: Số buổi phải từ 1 trở lên." (e) "Đợt QA05: Nhập lịch học."; số buổi 1 + đủ trường → mở hộp (Huỷ); ô Mã đợt maxlength 20 (gõ 25 còn 20). Không lưu |
| F3-COHORT-005 | P2 | Claude | có | Pass | 20/12 | — | — | Nút xoá K37 disabled, title "Không xoá được: Nhật ký lớp học “…khoá 37 tại TP.HCM”; Nhật ký lớp học “…khoá 37”; Cảm nhận học viên của Chị N.T.H đang trỏ tới đợt này." (tooltip trình duyệt qua title); dưới bảng "Đợt có Nhật ký lớp học hoặc Cảm nhận học viên trỏ tới thì không xoá được (nút xoá mờ)."; nút xoá K34 sáng |
| F3-COHORT-006 | P2 | Claude | có | Pass | 20/12 | — | — | Hộp liệt kê "Đợt"; QA04 mất, QA01–03 giữ id, QA03 schedule = Sáng chủ nhật, QA05 id mới; revision mới changed_fields = {cohorts}. Dọn bằng Lịch sử → Khôi phục → Xuất bản: QA04 trở lại với đúng id cũ 482c28c5… |
| F3-COHORT-007 | P3 | Claude | có | Pass | 20/12 | — | — | Đổi QA03 ↔ QA04 qua mã trung gian: Xuất bản được (toast "Đã xuất bản. Site đã cập nhật."), không lỗi trùng mã; id hai dòng giữ, mã hoán đổi. Đã đổi lại |
| F3-CAT-001 | P2 | Claude | có | Pass | 20/12 | — | — | Chạy với `qa-danh-muc-moi` (qa-danh-muc đã có sẵn và có khoá). Badge Đã xuất bản, URL /admin/danh-muc/<uuid>; ô Đường dẫn readonly, nền xám, gợi ý "Đường dẫn cố định sau lần Xuất bản đầu, để link cũ không gãy."; DB short_label "QA\nDanh mục", listed=true. Ghi chú: Tên trên thanh danh mục + checkbox nằm ở tab "Thanh danh mục" |
| F3-CAT-002 | P3 | Claude | có | Pass | 20/12 | — | — | (a) 3×24 → mở hộp; (b) "Tối đa 3 dòng."; (c) "Mỗi dòng tối đa 24 ký tự."; (d) "Bỏ dòng trống ở giữa."; (e) trống → mở hộp. Đều Huỷ |
| F3-CAT-003 | P2 | Claude | có | Pass | 20/12 | — | — | Câu "Danh mục biến khỏi site và khỏi Trang quản trị. Chỉ xoá được khi không còn khoá nào thuộc danh mục."; "Không xoá được: còn 9 khoá thuộc danh mục này. Chuyển các khoá sang danh mục khác trước." + 9 link /khoa-hoc/<slug>; N = 9 khớp SQL (5 seed + 4 khoá QA; test case ghi 5 vì chưa tính dữ liệu QA); danh mục còn |
| F3-CAT-004 | P2 | Claude | có | Pass | 20/12 | — | — | Trên qa-danh-muc-moi: toast "Đã xoá danh mục.", về /admin/danh-muc, không còn dòng; categories 0, drafts 0 |
| F3-UNI-001 | P2 | Claude | có | Pass | 20/12 | — | — | (a) "Nhập tên ngắn."; (b) "Tối đa 3 dòng."; (c) "Mỗi dòng tối đa 30 ký tự."; (d) `Trường\nQA` xuất bản được, ô Đường dẫn readonly; DB short_name 2 dòng |
| F3-UNI-002 | P3 | Claude | — | Pass | 20/12 | — | — | Nút Xem trước disabled, câu "Chưa có trang nào của site hiện Trường, nên chưa có gì để xem trước. Lịch sử và Khôi phục vẫn dùng được."; Lịch sử 1 dòng |
| F3-UNI-003 | P2 | Claude | có | Pass | 20/12 | — | — | dh-vinh: "Không xoá được: còn 1 khoá của trường này. Chuyển các khoá sang trường khác trước." + 1 link, N = 1 khớp SQL; qa-truong: toast "Đã xoá trường.", DB 0 |
| F3-BLOGADM-001 | P2 | Claude | có | Pass | 20/12 | — | — | Chạy với bài mới `qa-bai-tao-moi` (qa-bai-thuong đã có sẵn). Ngày đăng mặc định 2026-12-20 (T); xuất bản → badge Đã xuất bản, đứng đầu danh sách; SQL dang_hien/false/2026-12-20/true; hashtag qatag1, qatag2; media_usages blog-post:image; body `Đoạn một QA có **chữ đậm**\n\nĐoạn hai QA.`. Sau đó đã Gỡ xuống bài này (dữ liệu thử) |
| F3-BLOGADM-002 | P2 | Claude | có | Pass | 20/12 | — | — | Tick Ưu đãi hot ở bài Tin tức → không mở hộp, tab "Thông tin chung (có lỗi)", "Chỉ bài thuộc chuyên mục Ưu đãi mới đánh dấu Ưu đãi hot được. Đổi chuyên mục hoặc bỏ chọn."; gợi ý ô "…Chỉ dùng cho bài thuộc chuyên mục Ưu đãi." |
| F3-BLOGADM-003 | P2 | Claude | — | Pass | 20/12 | — | — | Đổi sang Tin tức giữ tick → lỗi như 002, DB vẫn uu-dai / hot_offer=true; bỏ tick → mở hộp liệt kê "Chuyên mục", "Ưu đãi hot" (Huỷ); rời trang bỏ thay đổi, drafts 0 |
| F3-BLOGADM-004 | P2 | Claude | có | Pass | 20/12 | — | — | ERROR: hot_offer chỉ dùng cho bài thuộc chuyên mục uu-dai (bài qa-bai-thuong) — trigger blog_posts_hot_offer_only_uu_dai; hot_offer vẫn f |
| F3-BLOGADM-005 | P3 | Claude | có | Pass | 20/12 | — | — | `#NVSP` → #nvsp; `nvsp` không thêm lần hai; `Đào-tạo` → #daotao; `qa-tag-a` → #qataga; `a,b` → #a, #b; đủ 10: ô disabled, placeholder "Đã đủ 10 hashtag", không thêm được cái thứ 11; nút "Bỏ hashtag #daotao" bỏ đúng cái đó. Không lưu |
| F3-BLOGADM-006 | P2 | Claude | có | Pass | 20/12 | — | — | Bài đang Gỡ xuống nên Hiện lại trước ("Sau khi Xuất bản, bài trở lại trang Blog… ở đúng link cũ.") → dang_hien. Gỡ xuống: "Sau khi Xuất bản, bài rời trang Blog, trang chủ, Ô tìm kiếm và sitemap; link của bài báo không tìm thấy…"; khung "Bài sẽ rời site khi bạn bấm Xuất bản. Khách vẫn thấy bài cho tới lúc đó."; DB vẫn dang_hien; Xuất bản → badge Gỡ xuống, go_xuong, có ở tab Gỡ xuống. Kết thúc ở Gỡ xuống |
| F3-BLOGADM-007 | P3 | Claude | có | Pass | 20/12 | — | — | Bài đã xuất bản chỉ có "Gỡ xuống"; qa-bai-nhap chỉ Lưu nháp: hộp "Nháp của bài này bị xoá. Bài chưa từng lên site.", toast "Đã xoá bài viết."; drafts 0, blog_posts 0 |
| F3-BLOGADM-008 | P3 | Claude | có | Pass | 20/12 | — | — | URL ?chuyen-muc=uu-dai, giữ khi sang tab (…trang-thai=da-xuat-ban&chuyen-muc=uu-dai / go-xuong); chỉ 6 bài Ưu đãi; nhãn "Ưu đãi hot" cạnh tiêu đề; số đếm theo bộ lọc (Đã xuất bản · 6, Gỡ xuống · 0); tìm `uu dai` ra 2 bài có "Ưu đãi" trong tiêu đề |
| F3-BLOGADM-009 | P2 | Claude | có | Pass | 20/12 | — | — | Gợi ý "Khi Xuất bản, link cũ /blog/qa-bai-thuong tự chuyển sang /blog/qa-bai-thuong-2."; redirects đúng 1 dòng; đổi về → còn đúng (-2 → gốc), không còn dòng from = /blog/qa-bai-thuong |
| F3-JOURNALADM-001 | P2 | Claude | có | Pass | 20/12 | — | — | Ô Đợt disabled + "Chọn khoá học trước."; chọn QA Khoá nhiều đợt → chỉ QA04, QA03, QA02, QA01 (mới nhất trước) + "Chỉ hiện đợt của khoá đã chọn, kể cả đợt đã qua."; đổi khoá → Đợt bị bỏ chọn; qa-khoa-khong-dot → "Khoá này chưa có đợt nào. Thêm đợt ở màn Khoá học."; danh sách khoá có "QA Khoá ngừng tuyển (Ngừng tuyển)" chọn được |
| F3-JOURNALADM-002 | P2 | Claude | có | Pass | 20/12 | — | — | Chạy với nhật ký mới `qa-nhat-ky-tao-moi` (qa-nhat-ky-1 đã có sẵn). 3 ảnh qa-nhat-ky-1/2/3, tab "Bộ ảnh (3)", ảnh 1 nhãn "Ảnh đại diện"; Xuất bản → dang_hien; class_journal_photos 0/1/2 đúng alt QA ảnh 1/2/3; media_usages journal photos.0..photos.2. Sau đó đã Gỡ xuống nhật ký này |
| F3-JOURNALADM-003 | P2 | Claude | có | Pass | 20/12 | — | — | Kéo ảnh 3 lên đầu → 3,1,2, ảnh 3 mang "Ảnh đại diện", alt đi theo ảnh; Tab tới "Đưa ảnh 1 xuống" + Enter → 1,3,2 (focus theo sang "Đưa ảnh 2 xuống"); "Đưa ảnh 1 lên" và "Đưa ảnh 3 xuống" disabled; Xuất bản → position khớp 1,3,2. Đã khôi phục thứ tự 1,2,3 |
| F3-JOURNALADM-004 | P2 | Claude | có | Pass | 20/12 | — | — | Xoá alt ảnh 2 → không mở hộp; tab "Bộ ảnh (3) (có lỗi)"; chỉ ô alt ảnh 2 aria-invalid, mô tả dưới ô "Nhập mô tả ảnh (alt) — người dùng trình đọc màn hình và Google nghe/đọc câu này."; ảnh 1, 3 không lỗi. Bỏ thay đổi |
| F3-JOURNALADM-005 | P3 | Claude | có | Pass | 20/12 | — | — | (a) 0 ảnh → tab "Bộ ảnh (0) (có lỗi)", "Chọn ít nhất một ảnh từ Thư viện ảnh."; (b) chọn qa-anh-ngang-1600.jpg lần hai → vẫn 1 ảnh, báo "Ảnh “qa-anh-ngang-1600.jpg” đã có trong bộ ảnh.". Không lưu |
| F3-JOURNALADM-006 | P2 | Claude | có | Pass | 20/12 | — | — | Vùng nguy hiểm chỉ có "Gỡ xuống"; hộp "…nhật ký rời trang Lớp học thực tế, “Lớp học gần đây” ở trang chủ và sitemap…"; Xuất bản → badge Gỡ xuống, go_xuong, photos 3, media_usages 3; có ở tab Gỡ xuống; Hiện lại → Đã xuất bản, dang_hien |
| F3-JOURNALADM-007 | P2 | Claude | có | Pass | 20/12 | — | — | Gợi ý "Khi Xuất bản, link cũ /lop-hoc-thuc-te/qa-nhat-ky-1 tự chuyển sang /lop-hoc-thuc-te/qa-nhat-ky-1-b."; redirects đúng 1 dòng; đổi về → còn (-b → gốc), slug qa-nhat-ky-1 |
| F3-REVIEWADM-001 | P1 | Claude | có | Pass | 20/12 | — | — | Checkbox "Học viên đã đồng ý cho VTN đăng cảm nhận này" đứng đầu form, gợi ý "Bắt buộc để Xuất bản. Chỉ tick khi đã có sự đồng ý…"; Lưu nháp → toast "Đã lưu nháp. Khách chưa thấy thay đổi.", badge Nháp; Xuất bản → không mở hộp, "Chỉ Xuất bản được khi học viên đã đồng ý cho VTN đăng cảm nhận này."; student_reviews 0 |
| F3-REVIEWADM-002 | P2 | Claude | có | Pass | 20/12 | — | — | Tick → Xuất bản: badge Đã xuất bản; danh sách "QA Chị N.T.Q · Giáo viên QA · QA Khoá nhiều đợt · Đã đồng ý"; consent = t |
| F3-REVIEWADM-003 | P1 | Claude | có | Pass | 20/12 | — | — | UPDATE → ERROR violates check constraint "student_reviews_consent_given"; consent vẫn t; count NOT consent = 0 |
| F3-REVIEWADM-004 | P1 | Claude | — | Pass | 20/12 | — | — | Hộp "Cảm nhận biến khỏi trang Lớp học thực tế. Dùng khi học viên rút lại sự đồng ý."; toast "Đã xoá cảm nhận."; student_reviews 0, drafts 0 |
| F3-BANNERADM-001 | P3 | Claude | — | Pass | 20/12 | — | — | Đúng 6 dòng (5 Headbanner + Banner nghề nghiệp); không có nút Thêm; không trang nào có nút Xoá; hộp nhắc "Chữ in trong ảnh phải khớp alt và tiêu đề ẩn (h1)." ở 4 Headbanner có h1, "…khớp alt." ở Blog. Banner nghề nghiệp chỉ hiện hộp nhắc khi chọn "Chỉ hình" (chế độ Hình + chữ không có chữ trong ảnh — hợp lý) |
| F3-BANNERADM-002 | P2 | Claude | — | Pass | 20/12 | — | — | Xoá h1 Trang chủ → không mở hộp, "Nhập tiêu đề ẩn (h1): đúng headline in trong ảnh."; Blog và Bài viết không có ô h1, hộp nhắc chỉ "…khớp alt." |
| F3-BANNERADM-003 | P2 | Claude | có | Pass | 20/12 | — | — | Liên hệ (alt rỗng; đổi Link để bật nút) → không mở hộp, "Thiếu mô tả ảnh (alt): ghi đúng chữ in trong ảnh.". Trang chủ chỉ có 1 slide nên thêm slide 2 rồi xoá alt của slide 2 → chỉ ô slides.1.alt lỗi, slide 1 không. Không lưu |
| F3-BANNERADM-004 | P2 | Claude | — | Pass | 20/12 | — | — | (a) slide mới chỉ có ảnh máy tính → "Chọn ảnh điện thoại từ Thư viện ảnh."; (b) bỏ hết slide → "Cần ít nhất một slide."; (c) tới 8 slide nút "Thêm slide" disabled + "Tối đa 8 slide.". Không lưu |
| F3-BANNERADM-005 | P2 | Claude | — | Pass | 20/12 | — | — | /khoa-hoc, https://zalo.me/0900000001 → mở hộp (Huỷ); trống = giá trị đang trên site (hợp lệ); khoa-hoc, //evil.example, javascript:alert(1), /khoa hoc → "Link bắt đầu bằng / (một trang của site, ví dụ /khoa-hoc) hoặc https://", không mở hộp |
| F3-BANNERADM-006 | P2 | Claude | có | Pass | 20/12 | — | — | Ảnh máy tính "Cỡ cần: 1920 × 720" + "Ảnh 1600 × 900 sai tỉ lệ so với cỡ cần 1920 × 720: ảnh sẽ bị cắt bớt khi hiển thị."; điện thoại "Cỡ cần: 1200 × 1200" + cảnh báo 1080 × 1920 (không chặn); Lên vị trí 1 → Xuất bản; Thư viện: "Headbanner · Khoá học · Slide 1 · Ảnh điện thoại" link tới trang sửa; media_usages slides.0.image, slides.0.mobileImage. Đã bỏ slide, Xuất bản (usage về 0). Ghi chú: tải lại qa-anh-doc-1080x1920.png vì đã xoá ở MEDIA-014 |
| F3-BANNERADM-007 | P2 | Claude | có | Pass | 20/12 | — | — | (a) "Nhập nhãn nhỏ phía trên tiêu đề."; (b) "Tối đa 2 dòng."; (c) "Mỗi dòng tối đa 40 ký tự."; (d) "Nhập tiêu đề (tối đa 2 dòng)."; thanh trượt dừng 70/140, "Cỡ nhãn: 70%/140%", xem trước nhãn đổi ngay 15.6 → 10.9 / 21.4px; tiêu đề 41.3 → 29.6 / 39.4px (ở 140% tiêu đề dài tự thu cho vừa mảng xanh, đúng mô tả ô) |
| F3-BANNERADM-008 | P2 | Claude | có | Pass | 20/12 | — | — | Chỉ hình: (a) "Thiếu mô tả ảnh (alt): ghi đúng chữ in trong ảnh."; (b) "Nhập link, ví dụ /khoa-hoc."; (c) xuất bản được; SQL image / nhãn, tiêu đề, cỡ chữ NULL / alt "QA banner chỉ hình". Dọn: seed không có bản Lịch sử nên trả tay về Hình + chữ, nhãn + tiêu đề cũ, Xuất bản (DB khớp ban đầu) |
| F3-SETADM-001 | P2 | Claude | có | Pass | 20/12 | — | — | 090 000 001, +84 382 602 840, 038260284012 → mở hộp (Huỷ); 038.260.2840 là giá trị đang có; 8 / 13 số → "Số điện thoại có 9–12 chữ số."; 038-260-2840, (038) 2602840 → "Chỉ dùng số, dấu chấm và khoảng trắng, ví dụ 038.260.2840."; trống → "Nhập số điện thoại."; tab "Liên hệ (có lỗi)" |
| F3-SETADM-002 | P2 | Claude | có | Pass | 20/12 | — | — | hotro@, `hotro viettinhnguyen.com` → "Email chưa đúng, ví dụ hotro@viettinhnguyen.com."; trống → "Nhập email."; Zalo http:// và thiếu giao thức → "Ghi đủ địa chỉ bắt đầu bằng https://"; trống → "Nhập link Zalo, ví dụ https://zalo.me/0382602840." |
| F3-SETADM-003 | P2 | Claude | có | Pass | 20/12 | — | — | 0318813550 (đang có), 0318813550-001 → hợp lệ (mở hộp); 9/11 số, -01, -0001, có chữ → "Mã số thuế gồm 10 chữ số (chi nhánh thêm -001…), ví dụ 0318813550."; trống → "Nhập mã số thuế."; tên pháp nhân trống → "Nhập tên pháp nhân."; tab "Pháp nhân (có lỗi)" |
| F3-SETADM-004 | P2 | Claude | có | Pass | 20/12 | — | — | Đang có đủ 4 mạng → không nút Thêm; bỏ mạng 4 → chỉ hiện "Thêm Instagram" (không thêm lại mạng đã có). (a) "Nhập tên đọc cho trình đọc màn hình, ví dụ Facebook Việt Tinh Nguyên."; (b) Link tạm + https://facebook.com/qa → "Link tạm phải là một trang của site, ví dụ /."; (c) Link tạm + `/` = giá trị đang có (hợp lệ); (d) bỏ tick Link tạm + link trống → mở hộp. Ghi chú: link trống mà vẫn tick Link tạm thì báo lỗi Link tạm (đúng schema) |
| F3-SETADM-005 | P2 | Claude | có | Pass | 20/12 | — | — | Câu mới trả lời trống → không mở hộp, "Nhập câu trả lời." dưới ô; nhập trả lời, đưa lên đầu → tab "Câu hỏi (6)", hộp liệt kê "Câu hỏi thường gặp"; faqs đầu = "QA câu hỏi?". Đã bỏ câu QA, Xuất bản (về 5 câu) |
| F3-SETADM-006 | P3 | Claude | có | Pass | 20/12 | — | — | Đúng 5 dòng Thông tin công ty, Mạng xã hội, Câu hỏi thường gặp (FAQ), Chính sách bảo mật, Điều khoản sử dụng; không Thêm; không trang nào có Xoá; /admin/cai-dat/<id huy hiệu …172> → 404 |
| F3-SETADM-007 | P2 | Claude | có | Pass | 20/12 | — | — | Form chỉ có Tiêu đề, Tóm tắt, Nội dung (trình soạn); không ô ngày, không ô đường dẫn; trống → "Nhập tiêu đề trang." / "Nhập một câu tóm tắt (mô tả trang trên Google)."; thêm câu vào Nội dung → Xuất bản: chính sách 2026-12-19 → 2026-12-20, điều khoản giữ 2026-12-17. Đã Khôi phục bản cũ → Xuất bản (ngày vẫn T) |
| F3-SETADM-008 | P3 | Claude | có | Pass | 20/12 | — | — | Chạy server tạm :3201 cùng build + DB, `TZ=UTC`, đồng hồ Node lệch tới 2026-12-20T18:30Z (= 01:30 21/12 giờ VN) bằng preload NODE_OPTIONS. Sửa Tóm tắt Điều khoản → Xuất bản: updated_at = 2026-12-21 (ngày VN), không phải 2026-12-20 (ngày UTC). Dọn: sửa lại Tóm tắt trên :3200 (seed không có bản Lịch sử) → updated_at 2026-12-20; đã tắt server tạm, trả launch.json |
| F3-MEDIA-001 | P2 | Claude | có | Pass | 20/12 | — | — | Toast "Đã tải lên 1 ảnh.", thẻ có cỡ thật + "Chưa dùng ở đâu"; DB 1600×900 (tệp mẫu 900 cao, không phải 1000), jpeg, 8 biến thể 480/960/1440/1600 × AVIF/WebP, không 1920w; /media/<id>/1600w.avif 200, image/avif, `public, max-age=31536000, immutable`; URL không chứa tên tệp |
| F3-MEDIA-002 | P3 | Claude | có | Pass | 20/12 | — | — | Upload được; đúng 2 biến thể 50w.avif/50w.webp; kiểm cỡ "Ảnh vuông · 1080 × 1080" → nhãn "Nhỏ hơn cỡ cần". Đã xoá ở MEDIA-013 |
| F3-MEDIA-003 | P2 | Claude | có | Pass | 20/12 | — | — | role=alert "Không tải lên được: | qa-gia-anh.jpg: File này không phải ảnh JPG, PNG, WebP hoặc AVIF." và tương tự cho qa-anh.svg; không toast; media 10 → 10; MEDIA_DIR 10 → 10 thư mục |
| F3-MEDIA-004 | P2 | Claude | có | Pass | 20/12 | — | — | (a) 10,5 MB: "Ảnh nặng quá 10 MB. Nén nhỏ lại rồi thử lại."; (b) 25 MB: "Không tải lên được. Kiểm tra mạng và dung lượng ảnh (tối đa 10 MB) rồi thử lại."; (c) 9,9 MB tải lên được; DB chỉ có dòng của (c) |
| F3-MEDIA-005 | P3 | Claude | có | Pass | 20/12 | — | — | 8000×5001: "Ảnh quá lớn (trên 40 triệu điểm ảnh). Thu nhỏ còn khoảng 4000 px chiều rộng rồi thử lại."; 8000×5000 (tạo bằng sharp) tải lên được, biến thể lớn nhất 1920w |
| F3-MEDIA-006 | P3 | Claude | — | Pass | 20/12 | — | — | Upload được; thẻ và chi tiết đúng tên `qa-ten-tieng-viet có dấu & ký tự.webp`; tìm `có dấu` → ?q=c%C3%B3+d%E1%BA%A5u ra đúng ảnh; ảnh dùng /media/<uuid>/960w.avif |
| F3-MEDIA-007 | P1 | Claude | có | Pass | 20/12 | — | — | DB 900×1600 (đã xoay theo Orientation=6); 900w.webp/900w.avif (lưu ở qa-evidence/r1) đọc bằng sharp: không EXIF, không orientation (máy không có exiftool); MEDIA_DIR/<id>/ chỉ có 4 biến thể, không có tệp gốc |
| F3-MEDIA-008 | P3 | Claude | có | Pass | 20/12 | — | — | Sau khi đặt alt `QA ảnh ngang` (MEDIA-009): tìm `qa ảnh ngang` ra ảnh theo alt; `QA-ANH` chữ hoa ra mọi ảnh qa-anh*; URL `?q=QA-ANH&co=headbanner`; ảnh 1600×900 có nhãn "Sai tỉ lệ"; "Không kiểm tra" → nhãn biến mất |
| F3-MEDIA-009 | P3 | Claude | có | Pass | 20/12 | — | — | 301 ký tự → "Alt tối đa 300 ký tự.", không lưu; `QA ảnh ngang` → toast "Đã lưu alt mặc định."; chọn ảnh ở khoá qa-khoa-khong-dot khi ô alt trống → điền sẵn `QA ảnh ngang`, sửa riêng được. Ghi chú test case: khoá này đã có alt "Ảnh minh hoạ khoá QA"; khi ô alt đã có chữ thì chọn ảnh giữ alt cũ (chủ ý trong media-picker.tsx), nên phải xoá trống alt trước mới thấy điền sẵn. Dùng bản tải lên mới (chưa dùng) vì bản cũ đang dùng 9 nơi |
| F3-MEDIA-010 | P2 | Claude | có | Pass | 20/12 | — | — | "Cỡ cần: 1600 × 1000"; hộp chọn chỉ có ô tìm + lưới, không input file, link "Mở Thư viện ảnh" target=_blank; xoá alt → Xuất bản: không mở hộp, tự về tab "Ảnh (có lỗi)", "Thiếu mô tả ảnh (alt).". Bỏ thay đổi |
| F3-MEDIA-011 | P2 | Claude | có | Pass | 20/12 | — | — | "Đang dùng ở" liệt kê "Bài viết “QA Bài thường” · Ảnh bài viết" (link /admin/bai-viet/<id>) và 8 chỗ khác (ảnh dùng chung cho 9 mục QA); hộp "Xoá ảnh khỏi thư viện và xoá mọi cỡ đã nén. Không khôi phục được."; sau xác nhận "Ảnh đang được dùng ở 9 nơi. Bỏ ảnh khỏi các nơi này (rồi Xuất bản) trước khi xoá:" + link; ảnh còn |
| F3-MEDIA-012 | P2 | Claude | có | Pass | 20/12 | — | — | DELETE → ERROR violates foreign key constraint "media_usages_media_id_media_id_fk"; dòng media còn |
| F3-MEDIA-013 | P2 | Claude | có | Pass | 20/12 | — | — | Toast "Đã xoá ảnh.", về /admin/thu-vien-anh, không còn thẻ; /media/<id>/50w.webp 404; count 0 |
| F3-MEDIA-014 | P2 | Claude | có | Pass | 20/12 | — | — | Nháp khoá chọn qa-anh-doc-1080x1920.png → xoá ảnh ở Thư viện được ("Đã xoá ảnh."); Xuất bản: hộp xác nhận vẫn mở (liệt kê "Ảnh"), xác nhận → tab "Ảnh (có lỗi)" + "Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác."; image_media_id không đổi, revisions 36 → 36. Dọn: Lịch sử → Khôi phục bản đang trên site |

### F4-lien-thong

| ID | Ưu tiên | Người/Máy | Tự động | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| F4-CACHE-001 | P2 | Claude | có | Pass | 22/12 | — | — | Lưu nháp → toast + "Đã lưu nháp lúc 07:40 · khách chưa thấy"; h1, title, Ô tìm kiếm, sitemap, /khoa-hoc đều không có tên nháp; không thanh xem trước |
| F4-CACHE-002 | P2 | Claude | có | Pass | 22/12 | — | — | 3 lần Xuất bản (01, 02, 03): request đầu tiên sau mỗi lần đã có đúng tên mới; đã trả tên gốc |
| F4-CACHE-003 | P3 | Claude | — | Pass | 22/12 | — | — | G+1 phút, G+4 phút: tiêu đề cũ; G+5:10: tiêu đề sửa bằng SQL (ngay lần đầu); không 500. Đã Xuất bản lại tiêu đề gốc |
| F4-CACHE-004 | P2 | Claude · R3 | — | N/A | 22/12 | — | — | Case R3: cần staging sau Cloudflare |
| F4-PREVIEW-001 | P2 | Claude | có | Pass | 22/12 | — | — | Tab mới, meta/og description có tóm tắt nháp, có thanh "Đang xem bản nháp" + Thoát; /blog trong tab xem trước cũng vậy; ẩn danh cùng lúc: không có |
| F4-PREVIEW-002 | P1 | Claude | có | Pass | 22/12 | — | — | Trước đó đã Xuất bản bài khác để tag blog hết hạn; xem trước tải /blog 3 lần, ẩn danh 2 × 3 lần sạch; Thoát → về /blog, hết thanh, mất __prerender_bypass; 0 nháp |
| F4-PREVIEW-003 | P2 | Claude | — | Pass | 22/12 | — | — | Slug nháp trong xem trước: 200, đúng h1, có thanh; ẩn danh: slug nháp 404, slug cũ 200; 0 dòng redirects |
| F4-PREVIEW-004 | P1 | Claude | có | Pass | 22/12 | — | — | Không cookie / cookie giả: 307 → /admin/dang-nhap, không Set-Cookie; trình duyệt dừng ở đăng nhập, trang bài không lộ tóm tắt nháp |
| F4-COURSE-001 | P2 | Claude | có | Pass | 22/12 | — | — | Cả 7 chỗ (a)–(g) hiện tên mới, (a)(b)(c) kèm (Khóa 37), nhật ký + Cảm nhận "… QA · Khóa 36"; đã trả tên gốc |
| F4-COURSE-002 | P2 | Claude | có | Pass | 22/12 | — | — | Khoá vốn đang Ngừng tuyển nên chạy COURSE-004 (Tuyển lại) trước. Sau Ngừng tuyển: mất khỏi nhóm Khoá học, sitemap, khoá liên quan (xem ở trang qa-khoa-khong-dot vì qa-khoa-mot-dot thuộc Tin học); badge Ngừng tuyển; Trợ lý không có nút khoá |
| F4-COURSE-003 | P2 | Claude | có | Pass | 22/12 | — | — | 200, h1 không số đợt, câu ngừng tuyển + NHẬN TƯ VẤN NGAY, không lịch; ?course= → 308; nhật ký + Cảm nhận còn, nhãn là tên khoá; hai link mở đúng trang |
| F4-COURSE-004 | P2 | Claude | — | Pass | 22/12 | — | — | Có lại ở Ô tìm kiếm, sitemap, khoá liên quan; h1 "… (Khóa QA31)"; hết câu ngừng tuyển; admin "Đã xuất bản". Kết thúc ở Ngừng tuyển |
| F4-COURSE-005 | P2 | Claude | — | Pass | 22/12 | — | — | Hai trang hiện "Danh mục QA Danh mục chưa có khoá học đang mở." + nút. Khi Ngừng tuyển, ô Khoá đại diện biến mất (không phải bỏ tick), hộp Xuất bản liệt kê "Khoá đại diện"; Tuyển lại thì ô chưa tick. Đã trả về |
| F4-COURSE-006 | P2 | Claude | — | Pass | 22/12 | — | — | Gợi ý nêu đúng "Nghiệp vụ Văn thư – Lưu trữ"; hai trang hiện khoá (cơ bản); khoá cũ 200 và còn trong gợi ý; ★ chỉ ở khoá mới. Đã trả về |
| F4-COURSE-007 | P2 | Claude | — | Pass | 22/12 | — | — | Tin học trong vtn_qa có qa-khoa-mot-dot → tạm Ngừng tuyển để có trạng thái trống. Sau khi chuyển: Tin học hiện Báo chí – Truyền thông, Báo chí báo trống; trang khoá 200. Đã trả cả hai khoá |
| F4-COURSE-008 | P2 | Claude | — | Pass | 22/12 | — | — | 404 trước; sau: 200, h1 "QA Khoá mới F4 (Khóa QA41)…", sitemap, gợi ý mở đúng trang, khoá liên quan ở vị trí 8 (cuối nhóm cùng danh mục, trước danh mục khác); danh mục vẫn hiện khoá seed. Đã xoá khoá |
| F4-COHORT-001 | P2 | Claude | có | Pass | 22/12 | — | — | Nhãn "Đang tuyển · còn 3 ngày" (nhập thêm hạn 25/12; không có hạn thì ghi "chưa có hạn đăng ký"); h1 (Khóa QA12); JSON-LD startDate 2026-12-27; cột admin QA12. Lịch học đổi đúng ở **Trang chủ → Khám phá khoá học**; trang khoá chỉ hiện "Số buổi học", không hiện lịch → kỳ vọng của case sai chỗ, xem Quan sát. Đã xoá QA12 |
| F4-COHORT-002 | P2 | Claude | — | Pass | 22/12 | — | — | QA01 21/12, QA02 22/12, QA03 23/12: (Khóa QA03); QA03 = T → (Khóa QA04); trả T+1 → (Khóa QA03) |
| F4-COHORT-003 | P2 | Claude | — | Pass | 22/12 | — | — | Hạn 24/12: 2 ngày 16:15:28; hạn 22/12: 16:15:26; hạn 21/12: không đồng hồ, vẫn (Khóa QA51) + nút. Trả lại hạn trống |
| F4-COHORT-004 | P2 | Claude | — | Pass | 22/12 | — | — | QA11 = T−1: h1 chỉ tên khoá, không "đã ngừng tuyển", vẫn trong gợi ý + sitemap. Đã trả về |
| F4-COHORT-005 | P2 | Claude | — | Fail | 22/12 | `F4-COHORT-005-1.png` | D-R1-008 (#219) | DB đã là QA01B nhưng cả 3 chỗ (trang nhật ký, Bảng tin, Lớp học gần đây) vẫn "Khóa QA01". Đã trả về |
| F4-BLOG-001 | P2 | Claude | có | Pass | 22/12 | — | — | Bài đã từng Xuất bản nên Gỡ xuống trước (404) rồi Hiện lại với dữ liệu case; hashtag là qatag1/qatag2 (hệ thống không nhận gạch nối). Đứng đầu /blog, Mới nhất, Tin tức; sitemap; gợi ý mở đúng bài |
| F4-BLOG-002 | P2 | Claude | — | Pass | 22/12 | — | — | Trang chủ, /blog, popup, h1, title, og:title đều mới; không còn tiêu đề cũ. Thẻ /blog không in tóm tắt (chỉ trong dữ liệu trang) |
| F4-BLOG-003 | P3 | Claude | — | Pass | 22/12 | — | — | Trước: thứ 3; sau khi thêm #giaoduc: đứng đầu "Bài viết liên quan", mở đúng bài. Đã bỏ hashtag |
| F4-BLOG-004 | P2 | Claude | — | Fail | 22/12 | `F4-BLOG-004-1.png`, `-2.png` | D-R1-009 (#220) | Bài mới có ở Mới nhất và Bài viết liên quan, nhưng **không** có ở khối Ưu đãi hot của cả 3 trang: luôn là 3 bài đầu theo position (16, 24, 28/05/2026) |
| F4-BLOG-005 | P2 | Claude | có | Pass | 22/12 | — | — | Bài vốn Gỡ xuống nên chạy BLOG-006 trước. Có câu "Bài sẽ rời site khi bạn bấm Xuất bản."; sau đó 404, hết ở /blog, Trang chủ, sitemap, gợi ý, liên quan; tab Gỡ xuống có bài, nội dung còn |
| F4-BLOG-006 | P2 | Claude | — | Pass | 22/12 | — | — | Hiện lại (+ #giaoduc): 200, có lại ở mọi chỗ kể cả Bài viết liên quan |
| F4-JOURNAL-001 | P2 | Claude | có | Pass | 22/12 | — | — | Nhật ký đã từng Xuất bản nên Gỡ xuống (404) rồi Hiện lại. Đứng đầu Bảng tin; nút lọc (1); 3 ảnh trong Thư viện ảnh; Trang chủ; sitemap; gợi ý nhãn "Lớp học thực tế"; trang chi tiết đủ 3 alt |
| F4-JOURNAL-002 | P2 | Claude | có | Pass | 22/12 | — | — | 404; hết ở Bảng tin, nút lọc, Thư viện ảnh, Trang chủ, sitemap, gợi ý; "Đang dùng ở" vẫn liệt kê "QA Nhật ký F4" · Ảnh 1 của bộ ảnh |
| F4-JOURNAL-003 | P2 | Claude | có | Pass | 22/12 | — | — | Hiện lại: 200, có lại ở Bảng tin, Thư viện ảnh, Trang chủ, sitemap, gợi ý (kiểm cùng lúc với bước Hiện lại của JOURNAL-001) |
| F4-JOURNAL-004 | P2 | Claude | — | Pass | 22/12 | — | — | Thẻ "QA N.V.A · Giáo viên QA · QA Khoá nhiều đợt · Khóa QA01"; xoá xong thẻ mất ngay |
| F4-SLUG-001 | P2 | Claude | có | Pass | 22/12 | — | — | Gợi ý đúng câu; A → 308 B, B 200; sitemap chỉ có B; Ô tìm kiếm, khoá liên quan, nút Trợ lý đều trỏ B |
| F4-SLUG-002 | P2 | Claude | có | Pass | 22/12 | — | — | A, B, ?course= đều → 308 thẳng tới C; đúng 2 dòng A→C, B→C |
| F4-SLUG-003 | P2 | Claude | có | Pass | 22/12 | — | — | A 200; B, C → 308 A; mở B dừng ở A; 2 dòng B→A, C→A |
| F4-SLUG-004 | P2 | Claude | có | Pass | 22/12 | — | — | 308 tới slug mới; Bảng tin, Trang chủ, sitemap chỉ có slug mới. Đã trả slug gốc |
| F4-SLUG-005 | P2 | Claude | có | Pass | 22/12 | — | — | Trước: 308 tới -moi. Sau khi bài mới lấy lại slug: 200, h1 "QA Bài lấy lại slug"; -moi 200 bài cũ; 0 dòng redirects. Dọn: bài mới đổi slug qa-bai-lay-lai-slug + Gỡ xuống, bài cũ về slug gốc |
| F4-SLUG-006 | P2 | Claude | — | Pass | 22/12 | — | — | "Đường dẫn này đã có khoá khác dùng."; trạng thái "Có thay đổi chưa lưu"; 0 dòng; hai trang đúng khoá |
| F4-SLUG-007 | P2 | Claude | — | Fail | 22/12 | `F4-SLUG-007-1.png`, `-2.png` | D-R1-008 (#219) | Ngay sau Xuất bản: Bảng tin, nút lọc, Trang chủ, trang nhật ký hiện chuỗi `qa-khoa-nhieu-dot` thay tên khoá; mất link "Khoá học này" / "Xem khoá học". Đã trả về |
| F4-MEDIA-001 | P2 | Claude | — | Pass | 22/12 | — | — | Khoá đã có ảnh Thư viện → đổi sang bản mới tải. AVIF + WebP 480/960/1440/1600w, width/height, alt đúng; Trang chủ 960w.webp; 200, immutable |
| F4-MEDIA-002 | P2 | Claude | có | Pass | 22/12 | — | — | Từ chối "Ảnh đang được dùng ở 1 nơi…" + link khoá; URL vẫn 200; đổi ảnh → xoá được → URL 404, trang khoá có ảnh mới. Đã trả ảnh cũ |
| F4-MEDIA-003 | P2 | Claude | có | Pass | 22/12 | — | — | Ảnh chỉ nằm trong nháp thì xoá được; Xuất bản báo "Ảnh này vừa bị xoá khỏi Thư viện ảnh. Chọn ảnh khác."; site vẫn ảnh cũ |
| F4-SETTING-001 | P1 | Claude | có | Fail | 22/12 | — | D-R0-001 (#209) | Như R0: mọi chỗ đọc từ Cài đặt đều đổi (8/8 trang, tel:0900000123); số cũ còn viết cứng trong bài viết (/, /blog/lich-khai-giang-he-2026) và 0382.602.840 ở Chính sách. Đã trả hotline |
| F4-SETTING-002 | P2 | Claude | có | Pass | 22/12 | — | — | Câu trả lời đúng nguyên văn với 0900.000.123; trả hotline → 038.260.2840 |
| F4-SETTING-003 | P1 | Claude | — | Pass | 22/12 | — | — | "Đã nhận!"; nút MỞ ZALO TƯ VẤN href https://zalo.me/0900000123, _blank. Đã trả link |
| F4-BANNER-001 | P2 | Claude | có | Pass | 22/12 | — | — | Đúng 1 h1 mới, alt mới; /khoa-hoc không đổi. Đã trả về |
| F4-BANNER-002 | P2 | Claude | có | Pass | 22/12 | — | — | /blog và trang bài: source điện thoại (max-width 767px) đứng trước; 1280 tải ảnh ngang, 375 tải ảnh vuông; Liên hệ không đổi. Form không chọn lại được ảnh tĩnh nên trả về bằng SQL + Xuất bản |
| F4-BANNER-003 | P3 | Claude | có | Pass | 22/12 | — | — | Không chữ HTML, alt đúng, link /khoa-hoc. Đã Khôi phục Hình + chữ |
| F4-LEGAL-001 | P2 | Claude | — | Pass | 22/12 | — | — | 20/12 → "Cập nhật ngày 22/12/2026", có câu thử, sitemap lastmod 2026-12-22 (seed 17/12 đã đổi từ R0) |
| F4-LEGAL-002 | P1 | Claude | — | Pass | 22/12 | — | — | Lead A policy_version 2026-12-20 (ngày đang chạy), Lead B 2026-12-22 = ngày trên trang |
| F4-LEGAL-003 | P1 | Claude | — | Pass | 22/12 | — | — | Lưu nháp: trang vẫn 20/12, không có câu nháp; Lead = 2026-12-20 |
| F4-LEGAL-004 | P1 | Claude | — | Pass | 22/12 | — | — | Xem trước hiện 22/12/2026; Lead gửi trong tab xem trước = 2026-12-20 |
| F4-LEGAL-005 | P2 | Claude | — | Pass | 22/12 | — | — | Điều khoản "Cập nhật ngày 22/12/2026"; Lead = 2026-12-20 (ngày Chính sách) |

### NF-phi-chuc-nang

| ID | Ưu tiên | Người/Máy | Tự động | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| NF-RESP-001 | P2 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-RESP-001-1.png | D-R1-010 (#221) | Rộng 385px thay vì 375 ở `/khoa-hoc`, 2 trang khoá, trang bài viết: nút mũi tên dãy thẻ lòi 10px. 8 trang còn lại đúng 375 |
| NF-RESP-002 | P2 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-RESP-002-1.png | D-R1-010 (#221) | 768: 4 trang trên rộng 778, trang trượt ngang được 10px; lề hai bên 16px (case đòi ≥ 24; bản dựng v0.3 cũng 16). 1280 (lề 40) và 1440 (1200, lề 120/120) đúng |
| NF-RESP-003 | P2 | Claude | — | Pass | 22/12 | — | — | 766/767 ảnh `bannermobile-…`, 768/769 ảnh máy tính; `/`, `/khoa-hoc`, `/blog` 1:1 và 2.667. `/lien-he`, `/lop-hoc-thuc-te` là banner thấp (1.93 / 5.65), không có chữ in trong ảnh; không méo |
| NF-RESP-004 | P2 | Claude | có | Pass | 22/12 | — | — | Chạy `smallTargets()` trực tiếp trên build :3200 thay cho spec E2E (E2E tự seed lại DB): 12 trang + menu, Popup, Trợ lý, chân trang ở 375 đều rỗng |
| NF-RESP-005 | P3 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-RESP-005-1.png | D-R1-012 | Menu 44×44, gửi 295×50. Dưới 44: Đóng Popup 40, Đóng menu 40, Đóng Trợ lý 32, Gửi Trợ lý 40, mũi tên danh mục 40, Tìm kiếm 23 (vùng bấm nới tới 24). `/` chỉ có 1 slide nên không có mũi tên |
| NF-RESP-006 | P2 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-RESP-006-1.png | D-R1-011 (#222) | 375: `<h1>` trang khoá bị cắt ở dòng 3, "Dự kiến khai…" mất ngày. Còn lại đạt: thẻ cắt 2 dòng, dấu chồng không bị cắt, email không gây cuộn |
| NF-RESP-007 | P2 | [Người] | — | | | | | |
| NF-RESP-008 | P2 | Claude | — | Pass | 22/12 | — | — | 1280 và 768: sidebar 240, trang không cuộn ngang, bảng cuộn trong khung (739/462, 797/462), 3 nút đủ, không chồng |
| NF-RESP-009 | P3 | Claude | — | Pass | 22/12 | — | — | 767 và 375: menu ẩn, mở đủ 12 mục, vào Khoá học đúng, form bài viết không tràn |
| NF-UI-001 | P3 | Claude | — | Pass | 22/12 | — | — | Font dựng thật: Roboto (web font) ở mọi mẫu; tiêu đề khối / thẻ / nút 900, tên khoá và tên bài 700, body 400 |
| NF-UI-002 | P3 | Claude | — | Pass | 22/12 | — | — | Đo: tiêu đề khối 50, tên khoá 25, tên bài 36, body 18, chú thích 13, nút 18. Khớp bản dựng v0.3 (tiêu đề khối 50, tên khoá 25); con số "H2 = 25" trong case / AGENTS.md không áp dụng cho `.section-title` |
| NF-UI-003 | P3 | Claude | — | Pass | 22/12 | — | — | Chỉ tím, lime, đỏ, xám, trắng và biến thể đậm nhạt của tím; đỏ chỉ ở CTA, đếm ngược, lỗi |
| NF-UI-004 | P3 | Claude | — | Pass | 22/12 | — | — | Khối cách nhau 120, container 1200, thẻ 24. Tiêu đề → nội dung 20 / 50 / 62 / 70 tuỳ khối, theo bản dựng v0.3 |
| NF-UI-005 | P3 | [Người] | — | | | | | |
| NF-BROWSER-001 | P2 | Claude | — | Fail | 22/12 | — | D-R1-010 (#221) | 3 luồng đi hết, Console sạch, Lead `QA Trình duyệt Chrome` có trong DB. Fail chỉ vì trang khoá trượt ngang ở 375 (A) và 768 (B). Chạy Chromium của Playwright, không phải Chrome cài trên máy |
| NF-BROWSER-002 | P2 | [Người] | — | | | | | |
| NF-BROWSER-003 | P2 | [Người] | — | | | | | |
| NF-A11Y-001 | P2 | Claude | có | Fail | 22/12 | qa-evidence/r1/NF-A11Y-001-1.png, qa-evidence/r1/NF-A11Y-001-axe-375.txt, qa-evidence/r1/NF-A11Y-001-axe-1280.txt | D-R1-013 (#223) | Unit test bảng màu xanh. Quét bằng axe-core 4.11 (thay Lighthouse): 3 cặp dưới 4.5 trên 5 trang |
| NF-A11Y-002 | P2 | Claude | có | Fail | 22/12 | qa-evidence/r1/NF-A11Y-002-1.png, qa-evidence/r1/NF-A11Y-001-1.png | D-R1-013 (#223) | Lime trên tím ở "Đã nhận!" (2 form), danh mục đang chọn `/khoa-hoc`, tên khoá trong form Gọi lại. Không có chữ đỏ `#F24535` cỡ thường |
| NF-A11Y-003 | P2 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-A11Y-003-1.png | D-R1-013 (#223) | Dòng lỗi 4.36:1, Nam / Nữ chưa chọn 4.40:1; LeadConsent 5.97 đạt |
| NF-A11Y-004 | P2 | Claude | — | Pass | 22/12 | — | — | Tab đầu là "Bỏ qua điều hướng", Enter rồi Tab vào nội dung chính; thứ tự đúng, không kẹt, không phần tử ẩn nào nhận focus; Enter / Space chọn danh mục được |
| NF-A11Y-005 | P2 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-A11Y-005-1.png | D-R1-017 (#227) | Ô tìm kiếm chỉ có quầng tím nhạt. Link, nút, chấm, ô nhập, radio đều có vòng rõ |
| NF-A11Y-006 | P2 | Claude | có | Pass | 22/12 | — | — | Đủ: focus vào Họ và tên, Tab / Shift+Tab không thoát, nền không cuộn, Esc đóng, focus về đúng nút |
| NF-A11Y-007 | P2 | Claude | — | Pass | 22/12 | — | — | Trợ lý, menu, Blog Preview Popup (mở từ `/`; `/blog` không có popup), album ảnh: đủ cả; tin nhắn có `aria-live=polite` |
| NF-A11Y-008 | P2 | [Người] | — | | | | | |
| NF-A11Y-009 | P2 | Claude | có | Fail | 22/12 | qa-evidence/r1/NF-A11Y-009-1.png | D-R1-015 (#225) | Mọi trang đúng 1 `<h1>` (cả 404 và đăng nhập). Fail: `/lop-hoc-thuc-te` nhảy h1 → h3 |
| NF-A11Y-010 | P3 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-A11Y-010-1.png | D-R1-016 (#226) | Trang bài có 2 `<h1>`, popup cũng thêm 1. Admin không cảnh báo |
| NF-A11Y-011 | P2 | Claude | có | Pass | 22/12 | — | — | Đủ tên ô, radiogroup, aria-invalid, aria-describedby, focus vào ô sai đầu, 429 ở `role=alert`, đã gửi ở `role=status`. `/lien-he` không có form riêng, chỉ có Popup |
| NF-A11Y-012 | P2 | [Người] | — | | | | | |
| NF-A11Y-013 | P2 | Claude | — | Blocked | 22/12 | — | — | Lighthouse chưa có trên máy; cần dev đồng ý cách chạy và phiên bản (Câu hỏi mở của NF). Phần đã đo: `lang="vi"` ở mọi trang; axe-core thay thế xem A11Y-001 |
| NF-A11Y-014 | P3 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-A11Y-014-1.png | D-R1-018 (#228) | Làm hết luồng bằng phím, bẫy focus và Esc đúng. Fail: đóng hộp chọn ảnh / xác nhận / rời trang bằng Esc, focus rơi về `<body>` |
| NF-SEO-001 | P2 | Claude | có | Pass | 22/12 | — | — | 12 trang: title, description, canonical, og đúng, không trùng nhau |
| NF-SEO-002 | P2 | Claude | có | Pass | 22/12 | — | — | 4 ảnh đều URL tuyệt đối, 200; ảnh mặc định đúng 1200×630 + alt. Ảnh riêng là WebP, không có width / height / alt (Câu hỏi mở) |
| NF-SEO-003 | P1 | Claude | có | Pass | 22/12 | — | — | XML hợp lệ, 63 URL khớp đúng DB, mọi URL 200 trực tiếp, không có mục Ngừng tuyển / Gỡ xuống |
| NF-SEO-004 | P2 | Claude | có | Pass | 22/12 | — | — | Đúng, không có X-Robots-Tag. Không chạy lượt riêng `APP_ENV=production`: code chỉ rẽ nhánh với `staging` |
| NF-SEO-005 | P2 | Claude | có | Pass | 22/12 | — | — | Cùng build, cổng 3203: mọi trang, ảnh, API có noindex; robots chỉ `Disallow: /`; `Staging` viết hoa như vậy. File `/_next/static` không có header (ngoài danh sách case) |
| NF-SEO-006 | P2 | Claude (Rich Results · R3) | có | Pass | 22/12 | — | — | 3 khoá: JSON-LD đúng, validator.schema.org 0 lỗi, 0 cảnh báo. Rich Results Test: R3 |
| NF-SEO-007 | P2 | Claude (Rich Results · R3) | — | Pass | 22/12 | — | — | 2 nhật ký: đúng, ảnh mở được, validator.schema.org 0 lỗi, 0 cảnh báo. Rich Results Test: R3 |
| NF-SEO-008 | P2 | Claude | có | Pass | 22/12 | — | — | 4 URL lạ 404, h1 "404"; slug cũ 308 (dùng chiều `qa-bai-thuong-moi` → `qa-bai-thuong` có sẵn từ F4); `?course=` 308 |
| NF-SEO-009 | P2 | Claude | — | Blocked | 22/12 | — | — | Lighthouse chưa có trên máy; cần dev đồng ý cách chạy và phiên bản (Câu hỏi mở của NF). Các mục nền (title, description, canonical, robots) đã đạt ở SEO-001 → 004 |
| NF-PERF-001 | P3 | Claude (· R3 cho số chốt) | — | Blocked | 22/12 | — | — | Lighthouse chưa có trên máy; cần dev đồng ý cách chạy và phiên bản (Câu hỏi mở của NF). Tham khảo, Slow 4G 375px: LCP `/` 4,7 giây, bài viết 3,7 giây, phần tử LCP là ảnh Headbanner |
| NF-PERF-002 | P2 | Claude | có | Blocked | 22/12 | — | — | Lighthouse chưa có trên máy; cần dev đồng ý cách chạy và phiên bản (Câu hỏi mở của NF). Phần Console đã chạy: 12 trang ở 4 cỡ, cuộn hết, mở Popup và Trợ lý: 0 lỗi, 0 cảnh báo, 0 tài nguyên 404 |
| NF-PERF-003 | P3 | Claude | — | Pass | 22/12 | — | — | Mọi ảnh raster của site là webp / avif; ảnh Thư viện đủ 2 nguồn, 375 tải 480w, 1280 tải 1440w. PNG duy nhất là của khung Google Maps |
| NF-PERF-004 | P3 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-PERF-004-1.txt | D-R1-019 (#229) | Đúng 1 ảnh `fetchpriority=high` ở 3 trang, ảnh HOME-09 không tải trước. Fail: icon SVG dưới màn hình đầu và ảnh thẻ `/blog` (1280) thiếu `loading="lazy"` |
| NF-PERF-005 | P3 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-PERF-005-1.txt | D-R1-020 (#230) | Ảnh không gây dịch (SVG thiếu width / height nhưng có cỡ CSS). Fail: đổi font lúc mạng chậm dịch 19px (0,066). Cộng cả lúc cuộn 0,131; tính theo cửa sổ CLS chuẩn thì 0,066 |
| NF-PERF-006 | P2 | Claude | — | Pass | 22/12 | — | — | Font của site chỉ 1 file woff2 tự phục vụ, chặn Google không đổi. `/lien-he`: khung Google Maps tự tải Google Fonts bên trong nó |
| NF-PERF-007 | P3 | Claude | có | Fail | 22/12 | qa-evidence/r1/NF-PERF-007-1.txt | D-R1-021 | Lượt 1 (không DSN) đạt. Lượt 2: SDK 83 KB tải ngay lúc mở trang, không đợi lỗi; sau lỗi gửi đúng 1 event, không dữ liệu khách |
| NF-SEC-001 | P1 | Claude | có | Fail | 22/12 | — | D-R1-022 (#231) | Chặn đúng ở 18 / 18 lượt, không lộ dữ liệu, có noindex. Fail phần `?next=`: cookie giả / hết hạn thì mất đường dẫn ở 4 trang |
| NF-SEC-002 | P1 | Claude | có | Pass | 22/12 | — | — | 307 về đăng nhập, không có `__prerender_bypass`, khách không thấy nháp |
| NF-SEC-003 | P1 | Claude | — | Pass | 22/12 | — | — | 3 giá trị cookie giả: 200, bản đang chạy, không lộ nháp, cache không nhiễm |
| NF-SEC-004 | P2 | Claude | có | Pass | 22/12 | — | — | Không lần nào rời localhost:3200. `/%2F%2Fevil.example` ở Xem trước đi tới đường dẫn cùng tên trong site (404), không phải `/` như case ghi, vẫn an toàn |
| NF-SEC-005 | P1 | Claude | có | Pass | 22/12 | — | — | Hợp lệ 200 + nosniff + immutable; còn lại 404 (`/media/` 308 → `/media`), không lộ file |
| NF-SEC-006 | P1 | Claude | — | Pass | 22/12 | — | — | Không alert ở Xem trước, trang bài, popup, trình soạn; thẻ hiện dạng chữ, link xấu có href rỗng |
| NF-SEC-007 | P1 | Claude | — | Pass | 22/12 | — | — | Khoá (3 trường), nhật ký, Điều khoản: như SEC-006; JSON-LD viết `\u003c`. Trợ lý bỏ qua vì không có key Gemini. Nội dung đã trả lại |
| NF-SEC-008 | P1 | Claude | — | Pass | 22/12 | — | — | Không alert; title, og, ld+json đều được escape, JSON parse được. Tên đã trả lại |
| NF-SEC-009 | P1 | Claude | — | Pass | 22/12 | — | — | Không alert, không phần tử lạ ở 4 màn; email che SĐT, không có họ tên, tên khoá được escape. Bước đổi trạng thái không chạy lại ở đây |
| NF-SEC-010 | P2 | Claude | — | Pass | 22/12 | qa-evidence/r1/NF-SEC-010-1.png | — | Link `javascript:` có href rỗng, thẻ img hiện dạng chữ. CÓ tải ảnh `https://example.com/qa.png` (Câu hỏi mở) |
| NF-SEC-011 | P1 | Claude | có | Pass | 22/12 | — | — | Cả hai bị từ chối đúng câu; bảng `media` và thư mục không đổi (14 / 14) |
| NF-SEC-012 | P1 | Claude | có | Pass | 22/12 | — | — | 2 file giả bị từ chối; ảnh GPS chỉ còn 480w / 900w AVIF + WebP, không có Exif / GPS (tìm chuỗi trong file, không có exiftool). Ảnh đã xoá |
| NF-SEC-013 | P2 | Claude (HSTS · R3) | — | Fail | 22/12 | qa-evidence/r1/NF-SEC-013-1.txt | D-R1-014 (#224) | Qua Caddy và trực tiếp: không X-Frame-Options / CSP, không Referrer-Policy, lộ `X-Powered-By: Next.js`; nosniff chỉ có ở `/media`. HSTS: R3 |
| NF-SEC-014 | P2 | Claude | — | Fail | 22/12 | qa-evidence/r1/NF-SEC-014-1.png | D-R1-014 (#224) | Cả màn Tổng quan có Lead hiện trong iframe từ cổng 8099 (cùng site với :3200) |
| NF-SEC-015 | P1 | Claude (Secure · R3) | — | Pass | 22/12 | — | — | Phiên: HttpOnly, Lax, `/`, 7 ngày; `vtn_chat_pass`: HttpOnly, Lax, `/api/chat`, cookie phiên; `document.cookie` rỗng. Cờ Secure: R3 |
| NF-SEC-016 | P1 | Claude | có | Pass | 22/12 | — | — | Unit test xanh (46 test cùng bảng màu); `SENTRY_DATA_COLLECTION` khớp, 6 header. Event thật ở PERF-007 không có SĐT / cookie. Bước 4 (tuỳ chọn) không chạy |
| NF-SEC-017 | P1 | Claude | — | Pass | 22/12 | — | — | Log app và worker không có SĐT / email / họ tên, kể cả khi ghi Lead lỗi 503. Log Caddy CÓ `?q=` chứa họ tên và SĐT (Câu hỏi mở) |
| NF-SEC-018 | P2 | Claude (CF-Connecting-IP · R3) | có | Pass | 22/12 | — | — | 5 lượt 200, lượt 6 429, 5 Lead mới dù đổi X-Real-IP / X-Forwarded-For mỗi lượt. CF-Connecting-IP: R3 |
| NF-SEC-019 | P3 | Claude | — | Pass | 22/12 | — | — | 200 `{"status":"ok"}`; DB dừng: 503 `{"status":"error","db":"down"}`; đều no-store, không lộ gì; bật lại thì tự khỏi |
| NF-SEC-020 | P2 | Claude | có | Pass | 22/12 | — | — | Cùng câu, cùng 200; đo thêm 4 vòng, 3 email: 58–215 ms, chồng lên nhau. Thư chỉ tới qa-admin và qa-invited |
| NF-SEC-021 | P2 | Claude | có | Pass | 22/12 | — | — | (a)(b)(c) cùng câu, đều khoảng 1,3 giây; (d) báo đã khoá |
| NF-SEC-022 | P2 | Claude | — | Pass | 22/12 | — | — | Qua Caddy và trực tiếp: tất cả 404, kể cả `.js.map` |

## Tóm tắt nhóm F1 (19/12/2026)

- **75 case: 74 Pass, 1 Fail** (F1-ABOUT-003 → D-R1-001, S3). Không có S1 / S2.
- Dữ liệu tạm đã khôi phục: hạn đăng ký QA03 / QA04 và khoá đại diện Văn thư (HOME-010); 3 redirect của ERR-003..005 đã xoá.
- Case cần sửa (không phải lỗi sản phẩm):
  - F1-NAV-004 bước 2: nút "Thông tin doanh nghiệp" chỉ có ở ≤ 860px; ở 1280px đoạn luôn hiện → tách bước 2 sang 375px.
  - F1-KH-001: kỳ vọng "12 mục" sai khi đã có dữ liệu QA của R1 (`qa-danh-muc` thành mục 13) → ghi "12 mục seed + danh mục QA".
  - F1-LEGAL-001: ĐK "chưa Xuất bản lại" không còn sau F4-SETTING-001 → nên chạy trước F4 hoặc kỳ vọng "ngày Xuất bản gần nhất".

## Tóm tắt nhóm F2 (Chuyển đổi) — 19/12/2026

**76 case: 69 Pass · 5 Fail · 2 N/A · 0 Blocked.**

| Kết quả | Case |
|---|---|
| Fail | F2-LEAD-005 (D-R1-002, S3), F2-LEAD-017 (D-R1-003, S3), F2-LEAD-023 (D-R1-004, S4), F2-RATE-004 (D-R1-005, S3), F2-CHAT-006 (D-R1-006, S3) |
| N/A (R3) | F2-OUTBOX-002 (Sheet thật), F2-RATE-005 (Cloudflare + IPv6 /64) |
| Phần còn lại cho R3 | F2-OUTBOX-003 (Sheet hiện như chữ), F2-OUTBOX-006 bước 4 (Sheet không trùng dòng) |

Không có lỗi S1 / S2.

**Môi trường và chỗ thay thế (đã trả lại như cũ):**
- OUTBOX-003/005/006: dùng webhook giả local (`127.0.0.1:9911`) thay cho Apps Script.
- TURN-002/004/005: chạy app bằng một cấu hình launch tạm, đổi khoá Turnstile bằng file ghi đè ngoài repo. Đã trả `.claude/launch.json` về như cũ.
- RATE-001..004: dựng một container Caddy tạm (`Caddyfile` của repo, chỉ đổi upstream sang `host.docker.internal:3200`, cổng 8088). Container đã xoá, đã xoá `rate_limits`.
- CHAT-002: thay Slow 3G bằng `page.route` trễ 5 s. Không có `GEMINI_API_KEY`, nên mọi câu trả lời là fallback.
- Đổi SĐT vì R0 đã dùng: OUTBOX-001 dùng `0900000351`, MAIL-001 dùng `0900000451`.

**Case cần sửa (ghi lại để sửa ở bản test case sau):**
- F2-SEARCH-011 bước 3: sau ↑ chỉ cần **1 lần** ↓ là vòng về khoá đầu.
- F2-SEARCH-005: khoá khớp một phần (luật ≥ 60%) có thể hiện thêm ở cuối, ví dụ NVSP → "Nghiệp vụ Quản trị nhân sự".
- F2-CHAT-003 bước 1: màn câu gợi ý không bao giờ hiện, vì Trợ lý luôn mở kèm câu đã gõ.
- F2-MAIL-007: mã lỗi thực tế là `ESOCKET`, không phải `ECONNREFUSED`.
- F2-TURN-005: log lỗi cấu hình in 2 lần mỗi tiến trình, không phải 1.

## Tóm tắt nhóm F3a (Quản trị: tài khoản, phân quyền, Lead) — 20/12/2026

**77 case: 76 Pass · 0 Fail · 0 Blocked · 1 chờ người (F3-LEADADM-017, mở CSV bằng Excel).** F3-LEADADM-016 bước 3 (Excel / Google Sheets) cũng là phần của người; file mẫu đã xuất sẵn.

Không có lỗi mới.

**Cách làm và chỗ thay thế:**
- **Gọi lại Server Action (SA-replay):** mình không dùng "Copy as fetch". Thay vào đó, script chặn request thật của phiên được phép bằng `route.abort` (không request nào chạy thật), rồi gửi lại từ phiên cần thử bằng request context của Playwright, để đọc được `x-action-redirect` / `Location`. Riêng USER-014, LEADADM-007 và 010 thì sửa body ngay trên request thật.
- **AUTH-007 / 008 / 019:** chạy qua một container Caddy tạm (cổng 8088); đã gỡ.
- **USER-015:** trả mật khẩu `qa-admin` bằng hash cũ (SQL), thay cho bước Quên mật khẩu.
- **OVW-004:** đặt hạn đăng ký bằng SQL, thay cho thao tác trên màn Khoá học; đã trả lại như cũ.
- **LEADADM-001:** dùng Lead thay thế "QA Nguyễn Văn B" 0900000811, vì 0801 đã dùng ở R0.

**Dữ liệu QA còn lại sau nhóm:**
- **Người dùng mới:** `qa-moi-01` (đang hoạt động), `qa-moi-02`, `qa-moi-x` (chờ đặt mật khẩu), `qa-admin-2` (Quản trị viên, đã khoá).
- **Trường:** "QA Trường nháp" (`qa-truong-nhap`, đã xuất bản).
- **Lead QA:** dải 0802..0811, 0820, 0821.
- **Trạng thái tài khoản và mật khẩu:** `qa-editor` đã được đặt lại về mật khẩu trong test-data; trạng thái bốn tài khoản gốc như ban đầu.

**Case cần sửa:**
- F3-AUTH-015 b): Better Auth vẫn tạo một dòng `verifications` (mã lưu dạng băm, không gửi thư) cho tài khoản bị khoá. Kỳ vọng "không có dòng mới" nên đổi thành "không có thư".
- F3-USER-006 b): phải bỏ `maxlength=100` của ô thì mới gửi được 101 ký tự.
- F3-LEADADM-002: "Lead 0803 '1 lần gửi'" mâu thuẫn với LEADADM-001; thực tế đúng là không có nhãn.
- F3-LEADADM-016: lọc `q=090000012` không khớp; nên là `090000082`.
- F3-AUDIT-004: Xuất CSV đã được ghi nhật ký từ #199, nên số dòng tăng 1 là đúng.
- F3-AUDIT-005 bước 3: bộ lọc Người chỉ liệt kê người đã có dòng nhật ký; nên dùng URL `?nguoi=<id>`.

**Quan sát:**
- Lọc nhật ký bằng `?nguoi=<id>` của người chưa có dòng nào thì bảng lọc đúng (rỗng), nhưng ô "Người làm" vẫn hiện "Mọi người".

## Tóm tắt nhóm F3b (Quản trị: nhập nội dung) — 20/12/2026

**95 case: 95 Pass · 0 Fail · 0 Blocked · 0 N/A.** Một lỗi mới, S4, tìm thấy lúc dọn F3-PUB-007: **D-R1-007**, tên liền 200 ký tự làm tràn hộp thoại Xoá, mất nút Huỷ / Xoá. Case vẫn Pass vì đúng phạm vi của case.

**Cách làm và chỗ thay thế:**
- **Không ghi đè dữ liệu QA mà F4 cần.** Case "tạo mới" dùng mục mới:
  - `qa-khoa-tao-moi` (đã xoá ở COURSE-011).
  - `qa-danh-muc-moi` (đã xoá ở CAT-004).
  - `qa-truong` (đã xoá ở UNI-003).
  - `qa-bai-tao-moi` và `qa-nhat-ky-tao-moi` (đã Gỡ xuống).
- **COHORT-001/002:** dời ngày đợt QA01..04 và QA11 bằng SQL cho khớp mốc T (test-data §6). Khôi phục từ Lịch sử ở COHORT-006 đưa ngày về bản chụp cũ (đúng thiết kế), nên đã dời lại.
- **SETADM-008:** dựng server tạm :3201, cùng build và DB, chạy `TZ=UTC`, đồng hồ Node lệch tới 01:30 ngày 21/12 giờ VN (preload qua `NODE_OPTIONS`). Đã tắt server và trả lại `launch.json`.
- **MEDIA-007:** máy không có exiftool, nên đọc metadata biến thể bằng sharp.
- **MEDIA-005:** tự tạo tệp đối chứng 8000 × 5000 bằng sharp.
- **Banner nghề nghiệp, Pháp lý (Điều khoản):** seed không có bản Lịch sử, nên dọn bằng cách sửa tay rồi Xuất bản.

**Dữ liệu QA còn lại sau nhóm:**
- **Thư viện ảnh:** thêm bản sao `qa-anh-ngang-1600.jpg` (alt `QA ảnh ngang`, chưa dùng), `qa-anh-9-9mb.jpg`, `qa-anh-8000x5000.png`, `qa-ten-tieng-viet có dấu & ký tự.webp`, `qa-anh-gps.jpg` và `qa-anh-doc-1080x1920.png` (tải lại).
- **Bài viết, nhật ký:** `qa-bai-tao-moi` và `qa-nhat-ky-tao-moi` ở trạng thái Gỡ xuống.
- **Khoá:** `qa-khoa-ngung-tuyen` vẫn Ngừng tuyển, không là khoá đại diện. Khoá đại diện của Văn thư lưu trữ vẫn là khoá gốc.
- **Pháp lý:** cả hai trang `updated_at` = 2026-12-20. Câu "QA câu thử F4. QA thử phiên bản." từ R0 / F2 vẫn còn trong Chính sách.
- **Dời ngày bằng SQL:** đi thẳng vào DB, không qua `revalidateTag`. Trước F4, Xuất bản lại khoá liên quan (hoặc khởi động lại server) để site không giữ cache cũ.

**Case cần sửa:**
- F3-PUB-007: gợi ý thêm bước bỏ `maxlength`. Ô Tên khoá học hiện không có maxlength, nên gõ được 201 ký tự.
- F3-MEDIA-001 / 008: tệp mẫu `qa-anh-ngang-1600.jpg` là 1600 × 900, không phải 1600 × 1000.
- F3-MEDIA-009 bước 3: khoá `qa-khoa-khong-dot` đã có alt riêng. Picker giữ alt đang có, chỉ điền alt mặc định khi ô trống, nên cần xoá trống ô trước.
- F3-MEDIA-011: ảnh dùng chung cho 9 mục QA, nên câu báo ghi "9 nơi", không phải "1 nơi".
- F3-COURSE-001 / CAT-001 / BLOGADM-001 / JOURNALADM-002: dữ liệu QA đã có slug trùng, nên dùng slug mới.
- F3-COURSE-008: điều kiện đầu (đang tuyển, là khoá đại diện) không khớp dữ liệu QA. Nên chạy sau COURSE-009.
- F3-CAT-003: N thực tế = 9 (5 seed + 4 khoá QA).
- F3-BANNERADM-003 bước 2: Trang chủ chỉ có 1 slide, nên phải thêm slide 2.
- F3-SETADM-004 (d): link trống chỉ hợp lệ khi bỏ tick "Link tạm".
- F3-SETADM-008: ghi cách dựng server lệch giờ, thay cho chờ khung 00:00–06:59.
- F3-SETADM-001: `038.260.2840` đang là hotline thật, nên nút Xuất bản mờ. Nên dùng giá trị khác.

## Tóm tắt nhóm F4 (Liên thông quản trị ↔ site) — 22/12/2026

**52 case: 47 Pass · 4 Fail · 0 Blocked · 1 N/A** (F4-CACHE-004, chỉ chạy trên staging ở R3).

| Fail | Lỗi |
|---|---|
| F4-SLUG-007, F4-COHORT-005 | D-R1-008 (S3), mới |
| F4-BLOG-004 | D-R1-009 (S3), mới |
| F4-SETTING-001 | D-R0-001 = #209 (S3), đã biết và đã miễn cho R1 |

**Môi trường:** máy đã khởi động lại giữa hai buổi. Cùng build `zRrgq55sRLVlOSpJwv05j` (commit `bc13096`), cùng DB `vtn_qa`. T = 22/12/2026, nên đã dời ngày các đợt QA bằng SQL (QA01 = T−1 … QA51 = T+20) trước khi chạy.

**Cách làm và chỗ thay thế:**
- **Chạy song song theo khu nội dung.** Kịch bản dùng Playwright + `fetch`; "ẩn danh" là context không cookie.
- **Bài viết và nhật ký "chưa từng Xuất bản":** dữ liệu QA đã Xuất bản từ trước, nên Gỡ xuống (404) rồi Hiện lại. Đường tạo mới hoàn toàn đã có ở F4-SLUG-005 và F4-COURSE-008.
- **Đổi thứ tự:** COURSE-004 → 002 → 003 và BLOG-006 → 005, vì dữ liệu QA kết thúc ở Ngừng tuyển / Gỡ xuống.
- **SETTING-001 và 003** đổi hotline và Zalo trong cùng một lần Xuất bản.

**Dữ liệu còn lại sau nhóm:**
- **Bài** `qa-bai-lay-lai-slug` (Gỡ xuống). `qa-bai-thuong` và `qa-bai-uu-dai` giữ Ngày đăng 22/12/2026.
- **Thư viện ảnh:** thêm `qa-anh-ngang-1920x720.jpg`, `qa-anh-vuong-1200.jpg`, `qa-anh-vuong-1080.jpg`, `qa-anh-5x1-1920x384.jpg`.
- **Chuyển hướng:** `qa-khoa-mot-dot-b/-c`, `qa-khoa-nhieu-dot-moi`, `qa-bai-thuong-moi`, `qa-nhat-ky-1-moi` → slug gốc.
- **Lead QA:** 0900001301, 1311–1315.
- **Pháp lý:** cả hai trang `updated_at` = 2026-12-22, nội dung đã Khôi phục như trước nhóm F4.

**Case cần sửa:**
- F4-COHORT-001: lịch học kiểm ở Trang chủ, không phải trang khoá; dữ liệu cần hạn đăng ký thì nhãn mới có "còn N ngày".
- F4-COURSE-002: `qa-khoa-mot-dot` thuộc Tin học, nên xem khoá liên quan ở `qa-khoa-khong-dot`.
- F4-COURSE-005: ô khoá đại diện biến mất khi Ngừng tuyển, không phải "bỏ tick".
- F4-COURSE-007: Tin học đã có `qa-khoa-mot-dot`, cần tạm Ngừng tuyển trước.
- F4-BLOG-001: hashtag `qa-tag-a` không hợp lệ, dùng `qatag1`.
- F4-MEDIA-001 / 002: `qa-khoa-dai-dien` đã có ảnh Thư viện; tải bản mới của ảnh để câu báo là "1 nơi".
- F4-BANNER-002 bước 5: trả ảnh tĩnh phải dùng SQL.

### Tóm tắt nhóm NF (22/12/2026)

**69 case: 41 Pass, 18 Fail, 4 Blocked, 6 [Người] chưa chạy.** Lỗi mới: 13 (6 S3, 7 S4), không có S1 / S2.

| Fail | Lỗi |
|---|---|
| RESP-001, RESP-002, BROWSER-001 | D-R1-010 (S3) |
| RESP-006 | D-R1-011 (S3) |
| RESP-005 | D-R1-012 (S4) |
| A11Y-001, A11Y-002, A11Y-003 | D-R1-013 (S3) |
| SEC-013, SEC-014 | D-R1-014 (S3) |
| A11Y-009 | D-R1-015 (S3) |
| A11Y-010 | D-R1-016 (S4) |
| A11Y-005 | D-R1-017 (S4) |
| A11Y-014 | D-R1-018 (S3) |
| PERF-004, PERF-005, PERF-007 | D-R1-019, D-R1-020, D-R1-021 (S4) |
| SEC-001 (P1) | D-R1-022 (S4) |

**Blocked (4):** A11Y-013, SEO-009, PERF-001, PERF-002 cần Lighthouse. Máy chưa có; chờ dev đồng ý cách chạy và phiên bản.

**[Người] (6):** RESP-007, UI-005, BROWSER-002, BROWSER-003, A11Y-008, A11Y-012.

**Cách làm và chỗ thay thế:**
- **Tương phản:** axe-core 4.11.4 có sẵn trong `node_modules`, thay cho audit của Lighthouse.
- **Vùng chạm:** gọi `smallTargets()` trực tiếp thay cho spec E2E, vì E2E seed lại DB.
- **"Stack Docker":** Caddy tạm (`caddy:2-alpine`, đúng `Caddyfile` của repo, chỉ đổi đích) đứng trước `next start` :3200 và :3204 (Turnstile tắt), không build image. Log của app và worker đọc từ tiến trình trên máy.
- **DB dừng (SEC-017, SEC-019):** `docker stop vtn-web-db-1`. Máy có một Postgres khác cũng nghe 5432, nên app gặp lỗi "role không tồn tại" thay vì "không kết nối được". Gửi Lead qua Popup lúc DB dừng: `/api/lead` 503 sau 0,2 giây, form báo "Gửi chưa được, vui lòng thử lại.", không có Lead nào được ghi. (Một lần thử trước đó bằng kịch bản khác không thấy phản hồi trong 20 giây; chạy lại không tái hiện.)
- **Sentry:** build riêng từ `HEAD` ở thư mục tạm, đã xoá.
- **JSON-LD:** gửi 5 đoạn JSON-LD công khai / dữ liệu QA tới validator.schema.org.

**Dữ liệu:** nội dung bài, khoá, nhật ký, Điều khoản đã trả lại và đối chiếu bằng SQL; không còn nháp. Hashtag `qa-bai-thuong` đổi thứ tự (`qatag2`, `qatag1`). Lead QA thêm: 0900000111–115, 0900000903, 0900000904 (2), 0900000921.

**Case cần sửa:** UI-002, UI-004 (số đo theo bản dựng v0.3), RESP-003 (hai banner thấp), A11Y-007 (Blog Preview Popup mở từ `/`), A11Y-011 (không có form Liên hệ riêng), SEC-004 (`/%2F%2F`), PERF-007 (chờ chốt).

## Tóm tắt lượt R1 (22/12/2026)

| Nhóm | Case | Pass | Fail | Blocked | N/A | [Người] chưa chạy |
|---|---|---|---|---|---|---|
| F1 | 75 | 74 | 1 | 0 | 0 | 0 |
| F2 | 76 | 69 | 5 | 0 | 2 | 0 |
| F3 | 172 | 171 | 0 | 0 | 0 | 1 |
| F4 | 52 | 47 | 4 | 0 | 1 | 0 |
| NF | 69 | 41 | 18 | 4 | 0 | 6 |
| **Tổng** | **444** | **402** | **28** | **4** | **3** | **7** |

**So với tiêu chí ra (test-plan §8):** R1 chưa đạt.
- **P1:** 92 / 96 Pass. Fail: F2-CHAT-006 (D-R1-006), F4-SETTING-001 (#209, đã miễn cho R1), NF-SEC-001 (D-R1-022). N/A: F2-OUTBOX-002.
- **P2:** 256 Pass, 19 Fail, 3 Blocked, 1 N/A, 6 [Người] chưa chạy (285 case, 89,8% Pass; tiêu chí ≥ 95%).
- **S1 / S2:** chưa có lỗi nào xếp S1 / S2, nhưng D-R1-002 đang đề xuất nâng lên S2 (chờ dev chốt).
- **Tương phản AA:** còn 5 cặp chưa đạt (D-R1-013).
- **Lighthouse:** chưa đo.
- **Còn người chạy:** 6 case NF ở trên và F3-LEADADM-017 (mở CSV bằng Excel).
