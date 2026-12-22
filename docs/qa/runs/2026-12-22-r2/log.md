# Log lượt R2 — Retest + Regression (chạy 22/12/2026, T = 2026-12-22)

> Mẫu: test-plan §6.2, phạm vi §8. Bằng chứng ở `qa-evidence/r2/<ID>-n.png` (không commit). Lỗi mới ở `defects.md`, mã `D-R2-NNN`.

## Phạm vi: 277 case

| Lý do chọn | Số case |
|---|---|
| Retest case Fail ở R1 | 28 |
| P1 (regression) | 96 |
| Blocked ở R1 (cần Lighthouse) | 4 |
| Chưa chạy ở R1, cần người | 7 |
| Case mới | 1 |
| Còn lại: khu bị PR sửa lỗi đụng tới | 144 |

Một case có thể có nhiều lý do. Case ngoài danh sách giữ kết quả R1.

## Điều kiện vào

- [x] Merge PR chuẩn bị; CI và Docker trên `main` xanh ở `920b482`.
- [x] Gắn tag `qa-r2` ở máy trên `920b4826cb9bab6c7e4d6cb41ec1e21bec5a179e` (chưa push tag).
- [x] Làm lại `vtn_qa`: migrate + seed, rồi tạo lại dữ liệu QA theo `test-data.md` với T = ngày chạy (backup DB R1 trước khi làm lại).
- [x] Build mới, chạy ở :3200; khởi động lại worker.
- [x] Chốt các điểm ở dưới.

## Đã chốt (dev, 22/12/2026)

| Điểm | Case | Quyết định |
|---|---|---|
| Vùng chạm tối thiểu (D-R1-012) | NF-RESP-005 | 24px; đã sửa case, không mở issue |
| Sentry tải ngay lúc mở trang (D-R1-021) | NF-PERF-007 | Giữ nguyên; đã sửa case, không mở issue |
| Lighthouse | NF-A11Y-013, NF-SEO-009, NF-PERF-001, NF-PERF-002 | Dùng `lighthouse@13.9.1`, cài ngoài repo |
| Hotline viết cứng trong hai văn bản Pháp lý (#209) | F4-SETTING-001 | Miễn cho R2; case vẫn ghi Fail ở hai trang Pháp lý, #209 vẫn mở chờ VTN |

## Đã biết trước khi chạy

- **F4-BLOG-004:** #220 đóng `wontfix`, case đã đổi lời theo thứ tự hiện tại.
- **NF-PERF-004:** ảnh nổi bật ở `/blog`, ảnh đầu trang bài và mũi tên danh mục cố ý tải ngay, vì nằm trong màn hình đầu ở điện thoại (#237).
- **NF-PERF-005:** #237 chỉ sửa phần dịch do font; dịch khoảng 0,064 lúc Ô tìm kiếm chuyển sang dính vẫn còn.
- **F2-RATE-004:** chạy với `Caddyfile` mới, cả khi không đặt và khi đặt `CADDY_EXTRA_TRUSTED_PROXIES` (#238).
- **Lead trên điện thoại thật:** F2-LEAD-005 mới chỉ thử giả lập; nên thử thêm khi chạy NF-BROWSER-002.

## Kết quả

> `Pass` = chạy tay hoặc bằng script trên trình duyệt ở lượt này. `Pass (CI)` = lấy từ CI xanh trên đúng commit được test (run 50977739488), không chạy lại tay. Ô trống = chờ người chạy.

### F1-site

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F1-HOME-001 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | 200, 1 `<h1>` sr-only, đủ khối đúng thứ tự, console sạch |
| F1-KH-001 | P1 | Claude | có | P1; Khu sửa #234, #237 | Pass | 22/12 | — | — | 12 danh mục seed + QA Danh mục; Văn thư lưu trữ chọn sẵn, K40 |
| F1-KH-002 | P2 | Claude | — | Khu sửa #234, #237 | Pass | 22/12 | — | — | — |
| F1-KH-003 | P2 | Claude | — | Khu sửa #234, #237 | Pass | 22/12 | — | — | — |
| F1-KH-004 | P2 | Claude | — | Khu sửa #234, #237 | Pass | 22/12 | — | — | — |
| F1-KH-005 | P2 | Claude | có | Khu sửa #234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-KH-006 | P3 | Claude | có | Khu sửa #234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-KH-007 | P2 | Claude | — | Khu sửa #234, #237 | Pass | 22/12 | — | — | 25 khoá, không có khoá Ngừng tuyển |
| F1-COURSE-001 | P1 | Claude | có | P1; Khu sửa #237 | Pass | 22/12 | — | — | Đủ nội dung, 4 chuyên đề in đậm |
| F1-COURSE-002 | P2 | Claude | có | Khu sửa #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-COURSE-003 | P2 | Claude | có | Khu sửa #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-COURSE-004 | P2 | Claude | có | Khu sửa #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-COURSE-005 | P2 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | Tokyo 21:59 → QA03, 22:00:30 → QA04 (Q2) |
| F1-COURSE-006 | P2 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | Bogota 11:59 → QA02, 12:00:30 → QA03 (Q2) |
| F1-COURSE-007 | P3 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | — |
| F1-COURSE-008 | P3 | Claude | có | Khu sửa #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-COURSE-009 | P2 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | — |
| F1-COURSE-010 | P2 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | — |
| F1-COURSE-011 | P2 | Claude | có | Khu sửa #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-COURSE-012 | P1 | Claude | có | P1; Khu sửa #237 | Pass | 22/12 | — | — | Popup điền sẵn tên khoá |
| F1-COURSE-013 | P2 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | — |
| F1-COURSE-014 | P2 | Claude | có | Khu sửa #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-COURSE-015 | P3 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | — |
| F1-POST-001 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-POST-002 | P2 | Claude | — | Khu sửa #232, #237 | Pass | 22/12 | — | — | — |
| F1-POST-003 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-POST-004 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-JOURNAL-001 | P2 | Claude | có | Khu sửa #234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-JOURNAL-002 | P2 | Claude | — | Khu sửa #234, #237 | Pass | 22/12 | — | — | — |
| F1-JOURNAL-003 | P2 | Claude | có | Khu sửa #234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-JOURNAL-004 | P2 | Claude | có | Khu sửa #234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-JOURNAL-005 | P2 | Claude | có | Khu sửa #234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-JOURNAL-006 | P2 | Claude | có | Khu sửa #234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-JOURNAL-007 | P3 | Claude | có | Khu sửa #234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-JOURNAL-008 | P3 | Claude | — | Khu sửa #234, #237 | Pass | 22/12 | — | — | — |
| F1-ABOUT-001 | P2 | Claude | có | Khu sửa #234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F1-ABOUT-002 | P2 | Claude | — | Khu sửa #234, #237 | Pass | 22/12 | — | — | — |
| F1-ABOUT-003 | P2 | Claude | — | Retest #212; Khu sửa #234, #237 | Pass | 22/12 | — | — | Tab mới → `/`; từ `/blog` → về `/blog` |

### F2-chuyen-doi

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F2-LEAD-001 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | Đủ 6 trường trong DB, con trỏ ở ô Họ tên |
| F2-LEAD-002 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | Khoá đúng nhãn, link Zalo mở tab mới, Gửi số khác giữ khoá |
| F2-LEAD-003 | P1 | Claude | — | P1; Khu sửa #234 | Pass | 22/12 | — | — | Khoá điền sẵn, sửa tay được |
| F2-LEAD-004 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | Hai lần đều báo lỗi, không có request |
| F2-LEAD-005 | P2 | Claude | có | Retest #213; Khu sửa #234 | Pass | 22/12 | — | — | 1280 và 375: một lần bấm là gửi; 100 / 101 ký tự đúng; API 400 |
| F2-LEAD-006 | P3 | Claude | — | Khu sửa #234 | Pass | 22/12 | — | — | — |
| F2-LEAD-007 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | 8 và 12 số: báo lỗi, không có request |
| F2-LEAD-008 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | 9 và 11 số: nhận |
| F2-LEAD-009 | P2 | Claude | — | Khu sửa #234 | Pass | 22/12 | — | — | — |
| F2-LEAD-010 | P2 | Claude | — | Khu sửa #234 | Pass | 22/12 | — | — | Lưu `84900000110` (Câu hỏi mở #3) |
| F2-LEAD-011 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-LEAD-012 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-LEAD-013 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-LEAD-014 | P2 | Claude | — | Khu sửa #234 | Pass | 22/12 | `qa-evidence/r2/F2-LEAD-014-1.png` | — | — |
| F2-LEAD-015 | P1 | Claude | — | P1; Khu sửa #234 | Pass | 22/12 | — | — | Bấm đúp và Enter hai lần: mỗi lần 1 request |
| F2-LEAD-016 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | DB dừng: 503, giữ dữ liệu; bật lại, gửi được, 1 dòng |
| F2-LEAD-017 | P2 | Claude | — | Retest #214; Khu sửa #234 | Pass | 22/12 | — | — | Báo mất mạng; gửi lại một lần là được, 1 dòng DB |
| F2-LEAD-018 | P2 | Claude | — | Khu sửa #234 | Pass | 22/12 | — | — | Giả lập: tự mở Zalo sau 1,2 s |
| F2-LEAD-019 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-LEAD-020 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | 5 điểm vào đúng nguồn |
| F2-LEAD-021 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-LEAD-022 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-LEAD-023 | P2 | Claude | — | Retest #215; Khu sửa #234 | Pass | 22/12 | — | — | Nguồn `Giới thiệu · Kết trang` |
| F2-LEAD-024 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | Chỉ Lead sau có nhãn |
| F2-LEAD-025 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-CONSENT-001 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | 3 form; mở tab mới, dữ liệu còn nguyên |
| F2-CONSENT-002 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | 2026-12-17 ở cả ba nơi |
| F2-CONSENT-003 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | Cách 90,4 giây |
| F2-OUTBOX-001 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | Worker dừng: 200 sau 0,2 s; 2 việc pending |
| F2-OUTBOX-002 | P1 | Claude · R3 (Sheet thật) | có | P1 | N/A | 22/12 | — | — | Case R3: cần Sheet thật, chưa có webhook |
| F2-OUTBOX-003 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | Webhook giả: có tiền tố `'`; DB giữ nguyên văn |
| F2-MAIL-001 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | 1 thư, không lộ tên / SĐT / email / ngày sinh |
| F2-MAIL-003 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | 2 Lead, 1 thư |
| F2-TURN-001 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | Có token trong body, không vào DB |
| F2-TURN-002 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | Bản chạy thứ hai với secret luôn trượt: 403, 0 Lead, 0 lượt |
| F2-TURN-003 | P1 | Claude | có | P1; Khu sửa #234 | Pass | 22/12 | — | — | 403 / 400 đúng thứ tự |
| F2-TURN-004 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-TURN-005 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-TURN-006 | P3 | Claude | — | Khu sửa #234 | Pass | 22/12 | — | — | Báo lỗi sau 30,7 s (Câu hỏi mở #7) |
| F2-TURN-007 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-TURN-008 | P2 | Claude | có | Khu sửa #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-RATE-001 | P2 | Claude | có | Khu sửa #238 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-RATE-002 | P2 | Claude | có | Khu sửa #238 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-RATE-003 | P2 | Claude | có | Khu sửa #238 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-RATE-004 | P2 | Claude | — | Retest #216; Khu sửa #238 | Pass | 22/12 | — | — | Caddyfile mới. Mặc định: 5 lượt 200 rồi 429; tự gửi X-Real-IP / X-Forwarded-For / CF-Connecting-IP vẫn 429. Đặt `private_ranges`: hai khách khác CF-Connecting-IP có lượt riêng |
| F2-RATE-005 | P3 | Claude · R3 | có | Khu sửa #238 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-SEARCH-001 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-SEARCH-002 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-SEARCH-003 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-SEARCH-004 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-SEARCH-005 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-SEARCH-006 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-SEARCH-007 | P1 | Claude | có | P1; Khu sửa #232, #237 | Pass | 22/12 | — | — | Không gợi ý khoá; Enter mở Trợ lý |
| F2-SEARCH-008 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-SEARCH-009 | P2 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-SEARCH-010 | P3 | Claude | — | Khu sửa #232, #237 | Pass | 22/12 | — | — | Đi sang Trợ lý (Câu hỏi mở #6) |
| F2-SEARCH-011 | P2 | Claude | — | Khu sửa #232, #237 | Pass | 22/12 | — | — | — |
| F2-SEARCH-012 | P2 | Claude | — | Khu sửa #232, #237 | Pass | 22/12 | — | — | — |
| F2-SEARCH-013 | P3 | Claude | có | Khu sửa #232, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-CHAT-001 | P2 | Claude | có | Khu sửa #232, #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-CHAT-002 | P2 | Claude | — | Khu sửa #232, #234 | Pass | 22/12 | — | — | — |
| F2-CHAT-003 | P2 | Claude | có | Khu sửa #232, #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-CHAT-004 | P2 | Claude | có | Khu sửa #232, #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F2-CHAT-005 | P1 | Claude | — | P1; Khu sửa #232, #234 | Pass | 22/12 | — | — | Nguồn `Liên hệ · Trợ lý AI` |
| F2-CHAT-006 | P1 | Claude | có | Retest #217; P1; Khu sửa #232, #234 | Pass | 22/12 | `qa-evidence/r2/F2-CHAT-006-1.png`, `qa-evidence/r2/F2-CHAT-006-2.png` | — | Hai chip NVSP có link trang khoá; Popup điền sẵn khoá, Lead đúng khoá và nguồn |
| F2-CHAT-007 | P2 | Claude | — | Khu sửa #232, #234 | Pass | 22/12 | — | — | Chỉ kiểm chip và link: chưa có key Gemini |
| F2-CHAT-008 | P3 | Claude | có | Khu sửa #232, #234 | Pass (CI) | 22/12 | — | — | CI 50977739488 |

### F3a-quan-tri-tai-khoan

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F3-AUTH-001 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-002 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | Cùng câu, thời gian như nhau (~1,37 s) |
| F3-AUTH-003 | P2 | Claude | — | Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-004 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-005 | P1 | Claude | — | P1; Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-006 | P2 | Claude | — | Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-007 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | Qua Caddy: lần 11 bị chặn, không tạo phiên |
| F3-AUTH-008 | P2 | Claude | — | Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-009 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-010 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | 4 giá trị đều về `/admin` |
| F3-AUTH-011 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-012 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-013 | P1 | Claude | — | P1; Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-014 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-015 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | 3 email cùng câu, 0 thư |
| F3-AUTH-016 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-AUTH-017 | P1 | Claude | có | P1; Khu sửa #233 | Pass | 22/12 | — | — | Sessions = 0, trình duyệt B về đăng nhập |
| F3-AUTH-018 | P2 | Claude | có | Khu sửa #233 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-AUTH-019 | P2 | Claude | có | Khu sửa #233 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-AUTH-020 | P2 | Claude | có | Khu sửa #233 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-AUTH-021 | P2 | Claude | — | Khu sửa #233 | Pass | 22/12 | — | — | — |
| F3-USER-001 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-USER-002 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-USER-003 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-USER-008 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | — |
| F3-USER-009 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | — |
| F3-USER-010 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-USER-011 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-USER-013 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-USER-014 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | Gửi lại request thật: cả hai bị từ chối, audit không đổi |
| F3-USER-015 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | Hạ quyền và khoá đều bị chặn; trả mật khẩu bằng SQL |
| F3-PERM-001 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-PERM-002 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-PERM-003 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | HTML không có email người khác |
| F3-PERM-004 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | 3 request đều 303 `khong-du-quyen`; DB, thư, audit không đổi |
| F3-PERM-005 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | HTML không có tên Lead |
| F3-PERM-006 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-PERM-007 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-PERM-008 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | 303 `khong-du-quyen`; trang, nháp, audit không đổi |
| F3-PERM-009 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | — |
| F3-PERM-010 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | 307 về đăng nhập, DB không đổi |
| F3-PERM-011 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | — |
| F3-PERM-012 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-LEADADM-001 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-LEADADM-003 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | Nhãn và cột CSV chỉ ở Lead B |
| F3-LEADADM-015 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | BOM, CRLF, 3 dòng, đủ header |
| F3-LEADADM-016 | P1 | [Người] (bước 3); Claude (bước 1–2) | có | P1 | Pass | 22/12 | `qa-evidence/r2/F3-LEADADM-016.csv` | — | Bước 1–2 đạt; bước 3 (Excel / Google Sheets) chờ người, dùng tệp bằng chứng |
| F3-LEADADM-017 | P2 | [Người] | — | Chưa chạy ở R1 |  |  |  |  | Chờ người chạy |
| F3-AUDIT-001 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-AUDIT-002 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | — |

### F3b-quan-tri-noi-dung

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F3-PUB-001 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-002 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-003 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-004 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-005 | P2 | Claude | — | Khu sửa #233, #239 | Pass | 22/12 | — | — | — |
| F3-PUB-006 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-007 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-008 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-009 | P3 | Claude | — | Khu sửa #233, #239 | Pass | 22/12 | — | — | — |
| F3-PUB-010 | P3 | Claude | — | Khu sửa #233, #239 | Pass | 22/12 | — | — | — |
| F3-PUB-011 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-012 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-013 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-014 | P1 | Claude | có | P1; Khu sửa #233, #239 | Pass | 22/12 | — | — | — |
| F3-PUB-015 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-016 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-017 | P3 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-PUB-018 | P2 | Claude | có | Case mới (#239) | Pass | 22/12 | — | — | CPU chậm 6 lần, theo dõi từng khung hình: không thấy 404 |
| F3-CAT-001 | P2 | Claude | có | Khu sửa #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-CAT-002 | P3 | Claude | có | Khu sửa #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-CAT-003 | P2 | Claude | có | Khu sửa #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-CAT-004 | P2 | Claude | có | Khu sửa #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-UNI-001 | P2 | Claude | có | Khu sửa #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-UNI-002 | P3 | Claude | — | Khu sửa #239 | Pass | 22/12 | — | — | — |
| F3-UNI-003 | P2 | Claude | có | Khu sửa #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-REVIEWADM-001 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | — |
| F3-REVIEWADM-003 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | CHECK của DB chặn |
| F3-REVIEWADM-004 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | — |
| F3-MEDIA-001 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-002 | P3 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-003 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-004 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-005 | P3 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-006 | P3 | Claude | — | Khu sửa #233, #239 | Pass | 22/12 | — | — | — |
| F3-MEDIA-007 | P1 | Claude | có | P1; Khu sửa #233, #239 | Pass | 22/12 | — | — | 900×1600, không EXIF, không có tệp gốc |
| F3-MEDIA-008 | P3 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-009 | P3 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-010 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-011 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-012 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-013 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F3-MEDIA-014 | P2 | Claude | có | Khu sửa #233, #239 | Pass (CI) | 22/12 | — | — | CI 50977739488 |

### F4-lien-thong

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F4-PREVIEW-001 | P2 | Claude | có | Khu sửa #236 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F4-PREVIEW-002 | P1 | Claude | có | P1; Khu sửa #236 | Pass | 22/12 | — | — | — |
| F4-PREVIEW-003 | P2 | Claude | — | Khu sửa #236 | Pass | 22/12 | — | — | — |
| F4-PREVIEW-004 | P1 | Claude | có | P1; Khu sửa #236 | Pass | 22/12 | — | — | — |
| F4-COHORT-001 | P2 | Claude | có | Khu sửa #232 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F4-COHORT-002 | P2 | Claude | — | Khu sửa #232 | Pass | 22/12 | — | — | — |
| F4-COHORT-003 | P2 | Claude | — | Khu sửa #232 | Pass | 22/12 | — | — | — |
| F4-COHORT-004 | P2 | Claude | — | Khu sửa #232 | Pass | 22/12 | — | — | — |
| F4-COHORT-005 | P2 | Claude | — | Retest #219; Khu sửa #232 | Pass | 22/12 | — | — | Đổi mã đợt: trang nhật ký, bảng tin và Trang chủ đổi ngay (QA01B); đã trả lại |
| F4-BLOG-004 | P2 | Claude | — | Retest #220 | Pass | 22/12 | — | — | Khi còn ≤ 2 bài hot cũ, bài mới hiện ở `/`, `/blog`, trang bài; popup đúng. Đã trả lại |
| F4-SLUG-001 | P2 | Claude | có | Khu sửa #232 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F4-SLUG-002 | P2 | Claude | có | Khu sửa #232 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F4-SLUG-003 | P2 | Claude | có | Khu sửa #232 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F4-SLUG-004 | P2 | Claude | có | Khu sửa #232 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F4-SLUG-005 | P2 | Claude | có | Khu sửa #232 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| F4-SLUG-006 | P2 | Claude | — | Khu sửa #232 | Pass | 22/12 | — | — | — |
| F4-SLUG-007 | P2 | Claude | — | Retest #219; Khu sửa #232 | Pass | 22/12 | — | — | Bảng tin và trang nhật ký trỏ thẳng slug mới, không qua 308 |
| F4-SETTING-001 | P1 | Claude | có | Retest #209; P1 | Fail | 22/12 | `qa-evidence/r2/F4-SETTING-001-1.png` | #209 | Trang khoá, bài viết, chân trang… đổi đủ. Còn số cũ viết cứng ở `/chinh-sach-bao-mat` và `/dieu-khoan-su-dung`, chờ VTN. Được miễn cho R2 |
| F4-SETTING-003 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | — |
| F4-LEGAL-002 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | 2026-12-17 → 2026-12-22 |
| F4-LEGAL-003 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | — |
| F4-LEGAL-004 | P1 | Claude | — | P1 | Pass | 22/12 | — | — | Xem trước hiện 22/12, Lead mang 2026-12-17 |

### NF-phi-chuc-nang

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| NF-RESP-001 | P2 | Claude | — | Retest #221; Khu sửa #237 | Pass | 22/12 | — | — | 12 trang ở 375: không tràn, không cuộn ngang |
| NF-RESP-002 | P2 | Claude | — | Retest #221; Khu sửa #237 | Pass | 22/12 | — | — | Hết cuộn ngang ở 768 / 1280 / 1440, khung 1200 giữa trang. Lề ở 768 là 16px như bản dựng v0.3; case ghi ≥ 24, cần sửa lời case |
| NF-RESP-003 | P2 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | — |
| NF-RESP-004 | P2 | Claude | có | Khu sửa #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| NF-RESP-005 | P3 | Claude | — | Retest D-R1-012; Khu sửa #237 | Pass | 22/12 | `qa-evidence/r2/NF-RESP-005-1.png` | — | Nhỏ nhất: nút Tìm kiếm 23px, vùng bấm nới tới 24; còn lại 32–52 |
| NF-RESP-006 | P2 | Claude | — | Retest #222; Khu sửa #237 | Pass | 22/12 | — | — | `<h1>` trang khoá không còn bị cắt; chỉ thẻ khoá cắt 2 dòng |
| NF-RESP-007 | P2 | [Người] | — | Chưa chạy ở R1; Khu sửa #237 |  |  |  |  | Chờ người chạy |
| NF-RESP-008 | P2 | Claude | — | Khu sửa #237 | Fail | 22/12 | `qa-evidence/r2/NF-RESP-008-1.png`, `qa-evidence/r2/NF-RESP-008-2.png` | D-R2-001 (#242) | Màn sửa khoá, tab Đợt, rộng 768 và 900: cả trang cuộn ngang 254 / 122px. Các màn khác đạt |
| NF-RESP-009 | P3 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | — |
| NF-UI-005 | P3 | [Người] | — | Chưa chạy ở R1 |  |  |  |  | Chờ người chạy |
| NF-BROWSER-001 | P2 | Claude | — | Retest #221 | Pass | 22/12 | — | — | 3 luồng, console sạch, Lead có trong DB. Chạy trên Chromium của Playwright |
| NF-BROWSER-002 | P2 | [Người] | — | Chưa chạy ở R1 |  |  |  |  | Chờ người chạy |
| NF-BROWSER-003 | P2 | [Người] | — | Chưa chạy ở R1 |  |  |  |  | Chờ người chạy |
| NF-A11Y-001 | P2 | Claude | có | Retest #223; Khu sửa #232–#234, #237 | Pass | 22/12 | — | — | axe-core 4.11, 12 trang + đăng nhập ở 1280 và 375, tắt chuyển động: 0 cặp dưới AA. Lighthouse báo 4 chữ ở trang bài vì khối nằm dưới màn hình đang mờ dần theo cuộn; đo lúc vào khung nhìn thì độ mờ ≥ 0,98. Chữ trên nền gradient axe không tự tính được, dựa vào `lib/palette.test.ts` |
| NF-A11Y-002 | P2 | Claude | có | Retest #223; Khu sửa #232–#234, #237 | Pass | 22/12 | — | — | Không còn lime trên tím; lime chỉ trên #333; không có chữ đỏ `#F24535` cỡ thường |
| NF-A11Y-003 | P2 | Claude | — | Retest #223; Khu sửa #232–#234, #237 | Pass | 22/12 | `qa-evidence/r2/NF-A11Y-003-1.png` | — | Popup và form Gọi lại khi báo lỗi: thấp nhất 4,57:1 |
| NF-A11Y-004 | P2 | Claude | — | Khu sửa #232–#234, #237 | Pass | 22/12 | — | — | — |
| NF-A11Y-005 | P2 | Claude | — | Retest #227; Khu sửa #232–#234, #237 | Pass | 22/12 | `qa-evidence/r2/NF-A11Y-005-1.png` | — | Ô tìm kiếm có viền focus tím 3px + quầng trắng |
| NF-A11Y-006 | P2 | Claude | có | Khu sửa #232–#234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| NF-A11Y-007 | P2 | Claude | — | Khu sửa #232–#234, #237 | Pass | 22/12 | — | — | — |
| NF-A11Y-008 | P2 | [Người] | — | Chưa chạy ở R1; Khu sửa #232–#234, #237 |  |  |  |  | Chờ người chạy |
| NF-A11Y-009 | P2 | Claude | có | Retest #225; Khu sửa #232–#234, #237 | Fail | 22/12 | `qa-evidence/r2/NF-A11Y-009-1.png` | D-R2-002 (#243) | `/lop-hoc-thuc-te` đã đúng (h1 → h2 → h3). Trang 404 nhảy h1 → h3 |
| NF-A11Y-010 | P3 | Claude | — | Retest #226; Khu sửa #232–#234, #237 | Pass | 22/12 | — | — | Bài có `#` trong nội dung: trang và popup vẫn 1 `<h1>`, mục đó thành `<h2>` |
| NF-A11Y-011 | P2 | Claude | có | Khu sửa #232–#234, #237 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| NF-A11Y-012 | P2 | [Người] | — | Chưa chạy ở R1; Khu sửa #232–#234, #237 |  |  |  |  | Chờ người chạy |
| NF-A11Y-013 | P2 | Claude | — | Blocked ở R1; Khu sửa #232–#234, #237 | Pass | 22/12 | — | — | Lighthouse 13.9.1, trung vị 3 lần: `/` 100, trang khoá 100, trang bài 97 |
| NF-A11Y-014 | P3 | Claude | — | Retest #228; Khu sửa #232–#234, #237 | Pass | 22/12 | — | — | Esc trả focus về nút mở: chọn ảnh, Xuất bản, rời trang |
| NF-SEO-003 | P1 | Claude | có | P1 | Pass | 22/12 | — | — | 63 URL, tất cả 200, không thừa không thiếu |
| NF-SEO-009 | P2 | Claude | — | Blocked ở R1 | Pass | 22/12 | — | — | Trung vị 3 lần: 100 / 100 / 100 |
| NF-PERF-001 | P3 | Claude (· R3 cho số chốt) | — | Blocked ở R1; Khu sửa #237 | Pass | 22/12 | — | — | Trung vị 3 lần: `/` 84 (LCP 4,6 s), trang khoá 100 (1,5 s), trang bài 88 (3,8 s). LCP là ảnh Headbanner |
| NF-PERF-002 | P2 | Claude | có | Blocked ở R1; Khu sửa #237 | Pass | 22/12 | — | — | Best Practices 100 / 100 / 100. Console 12 trang (cuộn hết, mở Popup, Trợ lý): 0 lỗi; `/khoa-hoc` có 1 cảnh báo postMessage của script Cloudflare khi đóng Popup sớm |
| NF-PERF-003 | P3 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | — |
| NF-PERF-004 | P3 | Claude | — | Retest #229; Khu sửa #237 | Pass | 22/12 | — | — | 1 ảnh ưu tiên cao ở mỗi trang; ảnh tải ngay chỉ còn ngoại lệ đã chốt (#237) |
| NF-PERF-005 | P3 | Claude | — | Retest #230; Khu sửa #237 | Pass | 22/12 | — | — | Font không còn gây dịch; còn 0,064 do Ô tìm kiếm chuyển sang dính (đã biết) |
| NF-PERF-006 | P2 | Claude | — | Khu sửa #237 | Pass | 22/12 | — | — | Yêu cầu Google Fonts chỉ do khung Google Maps |
| NF-PERF-007 | P3 | Claude | có | Retest D-R1-021; Khu sửa #237 | Pass | 22/12 | — | — | Build riêng có DSN: SDK là chunk riêng 83 KB; chưa lỗi thì 0 event, sau lỗi đúng 1 event, không cookie / SĐT. Không DSN: `__SENTRY__` không có |
| NF-SEC-001 | P1 | Claude | có | Retest #231; P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | 6 URL × 3 kiểu (không cookie, cookie giả, đã đăng xuất): 307 về đăng nhập, giữ `?next=` |
| NF-SEC-002 | P1 | Claude | có | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-003 | P1 | Claude | — | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-004 | P2 | Claude | có | Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-005 | P1 | Claude | có | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-006 | P1 | Claude | — | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-007 | P1 | Claude | — | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | Khoá, nhật ký, Điều khoản. Phần hỏi Trợ lý bỏ qua: chưa có key Gemini |
| NF-SEC-008 | P1 | Claude | — | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-009 | P1 | Claude | — | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-010 | P2 | Claude | — | Khu sửa #233, #236 | Pass | 22/12 | — | — | Ảnh Markdown ngoài vẫn được tải (Câu hỏi mở) |
| NF-SEC-011 | P1 | Claude | có | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-012 | P1 | Claude | có | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-013 | P2 | Claude (HSTS · R3) | — | Retest #224; Khu sửa #233, #236 | Pass | 22/12 | — | — | Trực tiếp và qua Caddy: nosniff, Referrer-Policy mọi response; `/admin*` có frame-ancestors none + X-Frame-Options DENY; hết X-Powered-By. HSTS: R3 |
| NF-SEC-014 | P2 | Claude | — | Retest #224; Khu sửa #233, #236 | Pass | 22/12 | `qa-evidence/r2/NF-SEC-014-1.png` | — | Iframe bị trình duyệt chặn |
| NF-SEC-015 | P1 | Claude (Secure · R3) | — | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | Secure: R3 |
| NF-SEC-016 | P1 | Claude | có | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | Unit test xanh, cấu hình khớp |
| NF-SEC-017 | P1 | Claude | — | P1; Khu sửa #233, #236 | Pass | 22/12 | — | — | App: không có SĐT / email / nội dung chat. Log Caddy vẫn có `?q=` chứa SĐT (Câu hỏi mở) |
| NF-SEC-018 | P2 | Claude (CF-Connecting-IP · R3) | có | Khu sửa #233, #236 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| NF-SEC-019 | P3 | Claude | — | Khu sửa #233, #236 | Pass | 22/12 | — | — | — |
| NF-SEC-020 | P2 | Claude | có | Khu sửa #233, #236 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| NF-SEC-021 | P2 | Claude | có | Khu sửa #233, #236 | Pass (CI) | 22/12 | — | — | CI 50977739488 |
| NF-SEC-022 | P2 | Claude | — | Khu sửa #233, #236 | Pass | 22/12 | — | — | Trực tiếp và qua Caddy: 404 hết |
