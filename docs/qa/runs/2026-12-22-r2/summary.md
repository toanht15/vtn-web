# Tổng kết lượt R2 (22/12/2026)

Build `920b482` (tag `qa-r2`), chạy ở máy, DB `vtn_qa`. Kết quả từng case ở `log.md`, lỗi mới ở `defects.md`.

**Chưa đủ điều kiện ra:** còn 1 case P1 Fail (#209, chờ VTN) và các case cần người chạy.

## Kết quả

| Ưu tiên | Tổng | Pass | Fail | N/A | Chờ người |
|---|---|---|---|---|---|
| P1 | 96 | 94 | 1 | 1 | 0 |
| P2 | 148 | 140 | 2 | 0 | 6 |
| P3 | 33 | 32 | 0 | 0 | 1 |
| **Tổng** | **277** | **266** | **3** | **1** | **7** |

- 266 Pass gồm 173 case chạy ở lượt này và 93 case lấy từ CI xanh trên đúng commit (`Pass (CI)`, không chạy lại tay; không có case P1 nào thuộc nhóm này).
- N/A: F2-OUTBOX-002 cần Google Sheet thật, để lại cho R3.
- F3-LEADADM-016 tính Pass ở bước 1–2; bước 3 (mở CSV bằng Excel / Google Sheets) còn chờ người.
- Phần Turnstile chạy bằng key test. F1/F2 chưa hỏi Trợ lý thật vì chưa có key Gemini.

## Retest 28 case Fail ở R1

26 Pass, 2 Fail: F4-SETTING-001 (#209) và NF-A11Y-009. Ở NF-A11Y-009, chỗ hỏng của R1 (#225) đã sửa đúng; case Fail vì một chỗ khác (D-R2-002).

## Điều kiện ra

| Điều kiện | Kết quả |
|---|---|
| P1 đạt 100% | Chưa: 94/95 case đã chạy. Còn F4-SETTING-001: hotline viết cứng ở hai trang Pháp lý |
| P2 đạt ≥ 95% | Đạt: 140/142 = 98,6% số case đã chạy |
| Không còn lỗi S1 / S2 mở | Không có lỗi S1 / S2 mới ở R2 |
| Không cặp màu nào dưới AA | Đạt |
| Lighthouse (trung vị 3 lần) | Đạt, xem dưới |

| Trang | Performance (tham khảo, ≥ 80) | Accessibility (≥ 95) | Best Practices (≥ 90) | SEO (≥ 95) |
|---|---|---|---|---|
| `/` | 84 | 100 | 100 | 100 |
| Trang khoá | 100 | 100 | 100 | 100 |
| Trang bài viết | 88 | 97 | 100 | 100 |

## Lỗi mới

- D-R2-001 (S3): màn sửa khoá, tab Đợt, cuộn ngang cả trang khi cửa sổ hẹp.
- D-R2-002 (S4): trang 404 nhảy cấp tiêu đề h1 → h3.

Cả hai có từ trước, không do các bản sửa của R1.

## Còn lại

- **Cần người chạy:** NF-RESP-007, NF-UI-005, NF-BROWSER-002, NF-BROWSER-003, NF-A11Y-008, NF-A11Y-012, F3-LEADADM-017; và bước 3 của F3-LEADADM-016.
- **Cần chốt:** miễn F4-SETTING-001 cho R2 hay chờ VTN trả lời về hotline trong văn bản Pháp lý.
- **Câu hỏi mở:** log Caddy có `?q=` chứa họ tên / SĐT; ảnh ngoài trong Markdown vẫn được tải.
- **Bản Excel cho owner:** chưa xuất, làm khi các case trên xong.
