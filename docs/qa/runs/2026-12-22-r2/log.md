# Log lượt R2 — Retest + Regression (chuẩn bị 22/12/2026, chưa chạy)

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

- [ ] Merge PR chuẩn bị này; CI và Docker trên `main` xanh.
- [ ] Gắn tag `qa-r2` ở máy trên commit được test, ghi sha vào đây.
- [ ] Làm lại `vtn_qa`: migrate + seed, rồi tạo lại dữ liệu QA theo `test-data.md` với T = ngày chạy (backup DB R1 trước khi làm lại).
- [ ] Build mới, chạy ở :3200; khởi động lại worker.
- [x] Chốt các điểm ở dưới.

## Đã chốt (dev, 22/12/2026)

| Điểm | Case | Quyết định |
|---|---|---|
| Vùng chạm tối thiểu (D-R1-012) | NF-RESP-005 | 24px; đã sửa case, không mở issue |
| Sentry tải ngay lúc mở trang (D-R1-021) | NF-PERF-007 | Giữ nguyên; đã sửa case, không mở issue |
| Lighthouse | NF-A11Y-013, NF-SEO-009, NF-PERF-001, NF-PERF-002 | Dùng `lighthouse@13.9.1`, cài ngoài repo |
| Hotline viết cứng trong hai văn bản Pháp lý (#209) | F4-SETTING-001 | Chờ VTN; case vẫn Fail ở hai trang Pháp lý, miễn cho R2 hay không thì chốt khi có kết quả |

## Đã biết trước khi chạy

- **F4-BLOG-004:** #220 đóng `wontfix`, case đã đổi lời theo thứ tự hiện tại.
- **NF-PERF-004:** ảnh nổi bật ở `/blog`, ảnh đầu trang bài và mũi tên danh mục cố ý tải ngay, vì nằm trong màn hình đầu ở điện thoại (#237).
- **NF-PERF-005:** #237 chỉ sửa phần dịch do font; dịch khoảng 0,064 lúc Ô tìm kiếm chuyển sang dính vẫn còn.
- **F2-RATE-004:** chạy với `Caddyfile` mới, cả khi không đặt và khi đặt `CADDY_EXTRA_TRUSTED_PROXIES` (#238).
- **Lead trên điện thoại thật:** F2-LEAD-005 mới chỉ thử giả lập; nên thử thêm khi chạy NF-BROWSER-002.

## Kết quả

### F1-site

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F1-HOME-001 | P1 | Claude | có | P1 | | | | | |
| F1-KH-001 | P1 | Claude | có | P1; Khu sửa #234, #237 | | | | | |
| F1-KH-002 | P2 | Claude | — | Khu sửa #234, #237 | | | | | |
| F1-KH-003 | P2 | Claude | — | Khu sửa #234, #237 | | | | | |
| F1-KH-004 | P2 | Claude | — | Khu sửa #234, #237 | | | | | |
| F1-KH-005 | P2 | Claude | có | Khu sửa #234, #237 | | | | | |
| F1-KH-006 | P3 | Claude | có | Khu sửa #234, #237 | | | | | |
| F1-KH-007 | P2 | Claude | — | Khu sửa #234, #237 | | | | | |
| F1-COURSE-001 | P1 | Claude | có | P1; Khu sửa #237 | | | | | |
| F1-COURSE-002 | P2 | Claude | có | Khu sửa #237 | | | | | |
| F1-COURSE-003 | P2 | Claude | có | Khu sửa #237 | | | | | |
| F1-COURSE-004 | P2 | Claude | có | Khu sửa #237 | | | | | |
| F1-COURSE-005 | P2 | Claude | — | Khu sửa #237 | | | | | |
| F1-COURSE-006 | P2 | Claude | — | Khu sửa #237 | | | | | |
| F1-COURSE-007 | P3 | Claude | — | Khu sửa #237 | | | | | |
| F1-COURSE-008 | P3 | Claude | có | Khu sửa #237 | | | | | |
| F1-COURSE-009 | P2 | Claude | — | Khu sửa #237 | | | | | |
| F1-COURSE-010 | P2 | Claude | — | Khu sửa #237 | | | | | |
| F1-COURSE-011 | P2 | Claude | có | Khu sửa #237 | | | | | |
| F1-COURSE-012 | P1 | Claude | có | P1; Khu sửa #237 | | | | | |
| F1-COURSE-013 | P2 | Claude | — | Khu sửa #237 | | | | | |
| F1-COURSE-014 | P2 | Claude | có | Khu sửa #237 | | | | | |
| F1-COURSE-015 | P3 | Claude | — | Khu sửa #237 | | | | | |
| F1-POST-001 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F1-POST-002 | P2 | Claude | — | Khu sửa #232, #237 | | | | | |
| F1-POST-003 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F1-POST-004 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F1-JOURNAL-001 | P2 | Claude | có | Khu sửa #234, #237 | | | | | |
| F1-JOURNAL-002 | P2 | Claude | — | Khu sửa #234, #237 | | | | | |
| F1-JOURNAL-003 | P2 | Claude | có | Khu sửa #234, #237 | | | | | |
| F1-JOURNAL-004 | P2 | Claude | có | Khu sửa #234, #237 | | | | | |
| F1-JOURNAL-005 | P2 | Claude | có | Khu sửa #234, #237 | | | | | |
| F1-JOURNAL-006 | P2 | Claude | có | Khu sửa #234, #237 | | | | | |
| F1-JOURNAL-007 | P3 | Claude | có | Khu sửa #234, #237 | | | | | |
| F1-JOURNAL-008 | P3 | Claude | — | Khu sửa #234, #237 | | | | | |
| F1-ABOUT-001 | P2 | Claude | có | Khu sửa #234, #237 | | | | | |
| F1-ABOUT-002 | P2 | Claude | — | Khu sửa #234, #237 | | | | | |
| F1-ABOUT-003 | P2 | Claude | — | Retest #212; Khu sửa #234, #237 | | | | | |

### F2-chuyen-doi

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F2-LEAD-001 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-LEAD-002 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-LEAD-003 | P1 | Claude | — | P1; Khu sửa #234 | | | | | |
| F2-LEAD-004 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-LEAD-005 | P2 | Claude | có | Retest #213; Khu sửa #234 | | | | | |
| F2-LEAD-006 | P3 | Claude | — | Khu sửa #234 | | | | | |
| F2-LEAD-007 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-LEAD-008 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-LEAD-009 | P2 | Claude | — | Khu sửa #234 | | | | | |
| F2-LEAD-010 | P2 | Claude | — | Khu sửa #234 | | | | | |
| F2-LEAD-011 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-LEAD-012 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-LEAD-013 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-LEAD-014 | P2 | Claude | — | Khu sửa #234 | | | | | |
| F2-LEAD-015 | P1 | Claude | — | P1; Khu sửa #234 | | | | | |
| F2-LEAD-016 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-LEAD-017 | P2 | Claude | — | Retest #214; Khu sửa #234 | | | | | |
| F2-LEAD-018 | P2 | Claude | — | Khu sửa #234 | | | | | |
| F2-LEAD-019 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-LEAD-020 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-LEAD-021 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-LEAD-022 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-LEAD-023 | P2 | Claude | — | Retest #215; Khu sửa #234 | | | | | |
| F2-LEAD-024 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-LEAD-025 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-CONSENT-001 | P1 | Claude | — | P1 | | | | | |
| F2-CONSENT-002 | P1 | Claude | có | P1 | | | | | |
| F2-CONSENT-003 | P1 | Claude | có | P1 | | | | | |
| F2-OUTBOX-001 | P1 | Claude | có | P1 | | | | | |
| F2-OUTBOX-002 | P1 | Claude · R3 (Sheet thật) | có | P1 | | | | | |
| F2-OUTBOX-003 | P1 | Claude | có | P1 | | | | | |
| F2-MAIL-001 | P1 | Claude | có | P1 | | | | | |
| F2-MAIL-003 | P1 | Claude | có | P1 | | | | | |
| F2-TURN-001 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-TURN-002 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-TURN-003 | P1 | Claude | có | P1; Khu sửa #234 | | | | | |
| F2-TURN-004 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-TURN-005 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-TURN-006 | P3 | Claude | — | Khu sửa #234 | | | | | |
| F2-TURN-007 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-TURN-008 | P2 | Claude | có | Khu sửa #234 | | | | | |
| F2-RATE-001 | P2 | Claude | có | Khu sửa #238 | | | | | |
| F2-RATE-002 | P2 | Claude | có | Khu sửa #238 | | | | | |
| F2-RATE-003 | P2 | Claude | có | Khu sửa #238 | | | | | |
| F2-RATE-004 | P2 | Claude | — | Retest #216; Khu sửa #238 | | | | | |
| F2-RATE-005 | P3 | Claude · R3 | có | Khu sửa #238 | | | | | |
| F2-SEARCH-001 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-002 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-003 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-004 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-005 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-006 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-007 | P1 | Claude | có | P1; Khu sửa #232, #237 | | | | | |
| F2-SEARCH-008 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-009 | P2 | Claude | có | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-010 | P3 | Claude | — | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-011 | P2 | Claude | — | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-012 | P2 | Claude | — | Khu sửa #232, #237 | | | | | |
| F2-SEARCH-013 | P3 | Claude | có | Khu sửa #232, #237 | | | | | |
| F2-CHAT-001 | P2 | Claude | có | Khu sửa #232, #234 | | | | | |
| F2-CHAT-002 | P2 | Claude | — | Khu sửa #232, #234 | | | | | |
| F2-CHAT-003 | P2 | Claude | có | Khu sửa #232, #234 | | | | | |
| F2-CHAT-004 | P2 | Claude | có | Khu sửa #232, #234 | | | | | |
| F2-CHAT-005 | P1 | Claude | — | P1; Khu sửa #232, #234 | | | | | |
| F2-CHAT-006 | P1 | Claude | có | Retest #217; P1; Khu sửa #232, #234 | | | | | |
| F2-CHAT-007 | P2 | Claude | — | Khu sửa #232, #234 | | | | | |
| F2-CHAT-008 | P3 | Claude | có | Khu sửa #232, #234 | | | | | |

### F3a-quan-tri-tai-khoan

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F3-AUTH-001 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-002 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-003 | P2 | Claude | — | Khu sửa #233 | | | | | |
| F3-AUTH-004 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-005 | P1 | Claude | — | P1; Khu sửa #233 | | | | | |
| F3-AUTH-006 | P2 | Claude | — | Khu sửa #233 | | | | | |
| F3-AUTH-007 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-008 | P2 | Claude | — | Khu sửa #233 | | | | | |
| F3-AUTH-009 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-010 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-011 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-012 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-013 | P1 | Claude | — | P1; Khu sửa #233 | | | | | |
| F3-AUTH-014 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-015 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-016 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-017 | P1 | Claude | có | P1; Khu sửa #233 | | | | | |
| F3-AUTH-018 | P2 | Claude | có | Khu sửa #233 | | | | | |
| F3-AUTH-019 | P2 | Claude | có | Khu sửa #233 | | | | | |
| F3-AUTH-020 | P2 | Claude | có | Khu sửa #233 | | | | | |
| F3-AUTH-021 | P2 | Claude | — | Khu sửa #233 | | | | | |
| F3-USER-001 | P1 | Claude | có | P1 | | | | | |
| F3-USER-002 | P1 | Claude | có | P1 | | | | | |
| F3-USER-003 | P1 | Claude | có | P1 | | | | | |
| F3-USER-008 | P1 | Claude | — | P1 | | | | | |
| F3-USER-009 | P1 | Claude | — | P1 | | | | | |
| F3-USER-010 | P1 | Claude | có | P1 | | | | | |
| F3-USER-011 | P1 | Claude | có | P1 | | | | | |
| F3-USER-013 | P1 | Claude | có | P1 | | | | | |
| F3-USER-014 | P1 | Claude | có | P1 | | | | | |
| F3-USER-015 | P1 | Claude | có | P1 | | | | | |
| F3-PERM-001 | P1 | Claude | có | P1 | | | | | |
| F3-PERM-002 | P1 | Claude | có | P1 | | | | | |
| F3-PERM-003 | P1 | Claude | có | P1 | | | | | |
| F3-PERM-004 | P1 | Claude | — | P1 | | | | | |
| F3-PERM-005 | P1 | Claude | có | P1 | | | | | |
| F3-PERM-006 | P1 | Claude | có | P1 | | | | | |
| F3-PERM-007 | P1 | Claude | có | P1 | | | | | |
| F3-PERM-008 | P1 | Claude | — | P1 | | | | | |
| F3-PERM-009 | P1 | Claude | — | P1 | | | | | |
| F3-PERM-010 | P1 | Claude | — | P1 | | | | | |
| F3-PERM-011 | P1 | Claude | — | P1 | | | | | |
| F3-PERM-012 | P1 | Claude | có | P1 | | | | | |
| F3-LEADADM-001 | P1 | Claude | có | P1 | | | | | |
| F3-LEADADM-003 | P1 | Claude | có | P1 | | | | | |
| F3-LEADADM-015 | P1 | Claude | có | P1 | | | | | |
| F3-LEADADM-016 | P1 | [Người] (bước 3); Claude (bước 1–2) | có | P1 | | | | | |
| F3-LEADADM-017 | P2 | [Người] | — | Chưa chạy ở R1 | | | | | |
| F3-AUDIT-001 | P1 | Claude | có | P1 | | | | | |
| F3-AUDIT-002 | P1 | Claude | — | P1 | | | | | |

### F3b-quan-tri-noi-dung

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F3-PUB-001 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-002 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-003 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-004 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-005 | P2 | Claude | — | Khu sửa #233, #239 | | | | | |
| F3-PUB-006 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-007 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-008 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-009 | P3 | Claude | — | Khu sửa #233, #239 | | | | | |
| F3-PUB-010 | P3 | Claude | — | Khu sửa #233, #239 | | | | | |
| F3-PUB-011 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-012 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-013 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-014 | P1 | Claude | có | P1; Khu sửa #233, #239 | | | | | |
| F3-PUB-015 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-016 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-017 | P3 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-PUB-018 | P2 | Claude | có | Case mới (#239) | | | | | |
| F3-CAT-001 | P2 | Claude | có | Khu sửa #239 | | | | | |
| F3-CAT-002 | P3 | Claude | có | Khu sửa #239 | | | | | |
| F3-CAT-003 | P2 | Claude | có | Khu sửa #239 | | | | | |
| F3-CAT-004 | P2 | Claude | có | Khu sửa #239 | | | | | |
| F3-UNI-001 | P2 | Claude | có | Khu sửa #239 | | | | | |
| F3-UNI-002 | P3 | Claude | — | Khu sửa #239 | | | | | |
| F3-UNI-003 | P2 | Claude | có | Khu sửa #239 | | | | | |
| F3-REVIEWADM-001 | P1 | Claude | có | P1 | | | | | |
| F3-REVIEWADM-003 | P1 | Claude | có | P1 | | | | | |
| F3-REVIEWADM-004 | P1 | Claude | — | P1 | | | | | |
| F3-MEDIA-001 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-002 | P3 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-003 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-004 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-005 | P3 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-006 | P3 | Claude | — | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-007 | P1 | Claude | có | P1; Khu sửa #233, #239 | | | | | |
| F3-MEDIA-008 | P3 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-009 | P3 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-010 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-011 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-012 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-013 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |
| F3-MEDIA-014 | P2 | Claude | có | Khu sửa #233, #239 | | | | | |

### F4-lien-thong

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| F4-PREVIEW-001 | P2 | Claude | có | Khu sửa #236 | | | | | |
| F4-PREVIEW-002 | P1 | Claude | có | P1; Khu sửa #236 | | | | | |
| F4-PREVIEW-003 | P2 | Claude | — | Khu sửa #236 | | | | | |
| F4-PREVIEW-004 | P1 | Claude | có | P1; Khu sửa #236 | | | | | |
| F4-COHORT-001 | P2 | Claude | có | Khu sửa #232 | | | | | |
| F4-COHORT-002 | P2 | Claude | — | Khu sửa #232 | | | | | |
| F4-COHORT-003 | P2 | Claude | — | Khu sửa #232 | | | | | |
| F4-COHORT-004 | P2 | Claude | — | Khu sửa #232 | | | | | |
| F4-COHORT-005 | P2 | Claude | — | Retest #219; Khu sửa #232 | | | | | |
| F4-BLOG-004 | P2 | Claude | — | Retest #220 | | | | | |
| F4-SLUG-001 | P2 | Claude | có | Khu sửa #232 | | | | | |
| F4-SLUG-002 | P2 | Claude | có | Khu sửa #232 | | | | | |
| F4-SLUG-003 | P2 | Claude | có | Khu sửa #232 | | | | | |
| F4-SLUG-004 | P2 | Claude | có | Khu sửa #232 | | | | | |
| F4-SLUG-005 | P2 | Claude | có | Khu sửa #232 | | | | | |
| F4-SLUG-006 | P2 | Claude | — | Khu sửa #232 | | | | | |
| F4-SLUG-007 | P2 | Claude | — | Retest #219; Khu sửa #232 | | | | | |
| F4-SETTING-001 | P1 | Claude | có | Retest #209; P1 | | | | | |
| F4-SETTING-003 | P1 | Claude | — | P1 | | | | | |
| F4-LEGAL-002 | P1 | Claude | — | P1 | | | | | |
| F4-LEGAL-003 | P1 | Claude | — | P1 | | | | | |
| F4-LEGAL-004 | P1 | Claude | — | P1 | | | | | |

### NF-phi-chuc-nang

| ID | Ưu tiên | Người/Máy | Tự động | Lý do chọn | Kết quả | Thời điểm | Bằng chứng | Lỗi | Ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| NF-RESP-001 | P2 | Claude | — | Retest #221; Khu sửa #237 | | | | | |
| NF-RESP-002 | P2 | Claude | — | Retest #221; Khu sửa #237 | | | | | |
| NF-RESP-003 | P2 | Claude | — | Khu sửa #237 | | | | | |
| NF-RESP-004 | P2 | Claude | có | Khu sửa #237 | | | | | |
| NF-RESP-005 | P3 | Claude | — | Retest D-R1-012; Khu sửa #237 | | | | | |
| NF-RESP-006 | P2 | Claude | — | Retest #222; Khu sửa #237 | | | | | |
| NF-RESP-007 | P2 | [Người] | — | Chưa chạy ở R1; Khu sửa #237 | | | | | |
| NF-RESP-008 | P2 | Claude | — | Khu sửa #237 | | | | | |
| NF-RESP-009 | P3 | Claude | — | Khu sửa #237 | | | | | |
| NF-UI-005 | P3 | [Người] | — | Chưa chạy ở R1 | | | | | |
| NF-BROWSER-001 | P2 | Claude | — | Retest #221 | | | | | |
| NF-BROWSER-002 | P2 | [Người] | — | Chưa chạy ở R1 | | | | | |
| NF-BROWSER-003 | P2 | [Người] | — | Chưa chạy ở R1 | | | | | |
| NF-A11Y-001 | P2 | Claude | có | Retest #223; Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-002 | P2 | Claude | có | Retest #223; Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-003 | P2 | Claude | — | Retest #223; Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-004 | P2 | Claude | — | Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-005 | P2 | Claude | — | Retest #227; Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-006 | P2 | Claude | có | Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-007 | P2 | Claude | — | Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-008 | P2 | [Người] | — | Chưa chạy ở R1; Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-009 | P2 | Claude | có | Retest #225; Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-010 | P3 | Claude | — | Retest #226; Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-011 | P2 | Claude | có | Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-012 | P2 | [Người] | — | Chưa chạy ở R1; Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-013 | P2 | Claude | — | Blocked ở R1; Khu sửa #232–#234, #237 | | | | | |
| NF-A11Y-014 | P3 | Claude | — | Retest #228; Khu sửa #232–#234, #237 | | | | | |
| NF-SEO-003 | P1 | Claude | có | P1 | | | | | |
| NF-SEO-009 | P2 | Claude | — | Blocked ở R1 | | | | | |
| NF-PERF-001 | P3 | Claude (· R3 cho số chốt) | — | Blocked ở R1; Khu sửa #237 | | | | | |
| NF-PERF-002 | P2 | Claude | có | Blocked ở R1; Khu sửa #237 | | | | | |
| NF-PERF-003 | P3 | Claude | — | Khu sửa #237 | | | | | |
| NF-PERF-004 | P3 | Claude | — | Retest #229; Khu sửa #237 | | | | | |
| NF-PERF-005 | P3 | Claude | — | Retest #230; Khu sửa #237 | | | | | |
| NF-PERF-006 | P2 | Claude | — | Khu sửa #237 | | | | | |
| NF-PERF-007 | P3 | Claude | có | Retest D-R1-021; Khu sửa #237 | | | | | |
| NF-SEC-001 | P1 | Claude | có | Retest #231; P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-002 | P1 | Claude | có | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-003 | P1 | Claude | — | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-004 | P2 | Claude | có | Khu sửa #233, #236 | | | | | |
| NF-SEC-005 | P1 | Claude | có | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-006 | P1 | Claude | — | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-007 | P1 | Claude | — | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-008 | P1 | Claude | — | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-009 | P1 | Claude | — | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-010 | P2 | Claude | — | Khu sửa #233, #236 | | | | | |
| NF-SEC-011 | P1 | Claude | có | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-012 | P1 | Claude | có | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-013 | P2 | Claude (HSTS · R3) | — | Retest #224; Khu sửa #233, #236 | | | | | |
| NF-SEC-014 | P2 | Claude | — | Retest #224; Khu sửa #233, #236 | | | | | |
| NF-SEC-015 | P1 | Claude (Secure · R3) | — | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-016 | P1 | Claude | có | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-017 | P1 | Claude | — | P1; Khu sửa #233, #236 | | | | | |
| NF-SEC-018 | P2 | Claude (CF-Connecting-IP · R3) | có | Khu sửa #233, #236 | | | | | |
| NF-SEC-019 | P3 | Claude | — | Khu sửa #233, #236 | | | | | |
| NF-SEC-020 | P2 | Claude | có | Khu sửa #233, #236 | | | | | |
| NF-SEC-021 | P2 | Claude | có | Khu sửa #233, #236 | | | | | |
| NF-SEC-022 | P2 | Claude | — | Khu sửa #233, #236 | | | | | |
