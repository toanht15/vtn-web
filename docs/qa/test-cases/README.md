# Bộ test case — mục lục

> Thiết kế ngày 19/12/2026 theo `docs/qa/test-plan.md`. Dữ liệu và tài khoản: `docs/qa/test-data.md`.
> Cập nhật 22/12/2026 sau R1: sửa lời các case ghi ở "Case cần sửa" của log R1, thêm F3-PUB-018.
> Trạng thái: **dev đã duyệt 19/12/2026** (Q1–Q8 chưa chốt). Lượt chạy: `docs/qa/runs/`.

## 1. Số liệu

| File | Nhóm | Số case | P1 | P2 | P3 | [Người] | Chỉ ở R3 | Đã có test tự động |
|---|---|---|---|---|---|---|---|---|
| [F1-site.md](F1-site.md) | Site công khai | 75 | 4 | 58 | 13 | 0 | 0 | 38 |
| [F2-chuyen-doi.md](F2-chuyen-doi.md) | Lead, Turnstile, outbox, email, Ô tìm kiếm, Trợ lý | 76 | 24 | 46 | 6 | 0 | 3 | 57 |
| [F3a-quan-tri-tai-khoan.md](F3a-quan-tri-tai-khoan.md) | Đăng nhập, người dùng, phân quyền, Lead, Tổng quan, Nhật ký hoạt động | 77 | 42 | 29 | 6 | 2 | 0 | 59 |
| [F3b-quan-tri-noi-dung.md](F3b-quan-tri-noi-dung.md) | Nháp / Xuất bản, các màn nhập nội dung, Thư viện ảnh | 96 | 5 | 71 | 20 | 0 | 0 | 81 |
| [F4-lien-thong.md](F4-lien-thong.md) | Xuất bản trong admin → site đổi đúng mọi chỗ | 52 | 7 | 42 | 3 | 0 | 1 | 26 |
| [NF-phi-chuc-nang.md](NF-phi-chuc-nang.md) | Responsive, giao diện, a11y, SEO, hiệu năng, bảo mật | 69 | 14 | 40 | 15 | 6 | 6 | 25 |
| **Tổng** | | **445** | **96** | **286** | **63** | **8** | **10** | **286** |

"Đã có test tự động" gồm cả E2E (`e2e/*.spec.ts`) lẫn unit test (`unit: lib/…`), ghi ở cột **Tự động**. Theo
test-plan §5.3, kết quả các case này lấy từ lượt CI xanh của đúng commit; riêng P1 chạy tay thêm một lần ở R1.

Số case cao hơn ước lượng ban đầu (250–300) vì bảng quyết định phân quyền, các biên thời gian và luồng outbox được
tách thành case riêng. Lịch R1 trong test-plan §10 đã điều chỉnh theo.

## 2. Bộ smoke R0 (18 case)

| # | ID | Kiểm |
|---|---|---|
| 1 | F1-HOME-001 | Trang chủ mở được, đủ khối |
| 2 | F1-KH-001 | `/khoa-hoc` mở được, dãy danh mục |
| 3 | F1-COURSE-001 | Trang riêng của khoá |
| 4 | F1-COURSE-012 | Khoá Ngừng tuyển vẫn mở Popup tư vấn |
| 5 | F2-LEAD-001 | Popup "Nhận tư vấn ngay" ghi đúng một Lead |
| 6 | F2-LEAD-002 | Form "Gọi lại cho tôi" gắn khoá đang xem |
| 7 | F2-OUTBOX-001 | Lead sinh việc outbox |
| 8 | F2-MAIL-001 | Email báo Tư vấn viên tới Mailpit |
| 9 | F3-AUTH-001 | Đăng nhập Quản trị viên |
| 10 | F3-AUTH-009 | `/admin*` chặn khi chưa đăng nhập |
| 11 | F3-PERM-003 | Biên tập viên gõ URL Người dùng bị đưa về Tổng quan |
| 12 | F3-LEADADM-001 | Lead từ site hiện trong màn Lead |
| 13 | F3-PUB-004 | Xuất bản một mục, Lịch sử có dòng mới (P2 nhưng là luồng lõi) |
| 14 | F4-SETTING-001 | Đổi hotline → toàn site đổi |
| 15 | F4-LEGAL-002 | Lead sau khi Xuất bản Chính sách mang đúng `policy_version` |
| 16 | F4-PREVIEW-002 | Sau Xem trước, khách không thấy nháp |
| 17 | NF-SEC-009 | Lead chứa script không chạy ở Trang quản trị |
| 18 | NF-SEO-003 | sitemap không lộ khoá Ngừng tuyển / bài Gỡ xuống |

## 3. Câu hỏi mở tổng hợp (61 câu, chi tiết ở cuối từng file)

### 3.1 Nghi lỗi — đọc code thấy, sẽ xác nhận khi chạy

| # | Nghi vấn | Case | Bằng chứng trong code |
|---|---|---|---|
| L1 | Đổi slug khoá / mã đợt → Nhật ký lớp học dùng slug cũ tới khi cache `journal` hết hạn: nhãn khoá hiện slug thô, mất link "Xem khoá học" | F4-SLUG-007, F4-COHORT-005 | `lib/admin/entities/index.ts` — `course` chỉ làm mới tag `courses` + `redirects`; `readClassJournal` (`lib/db/read-content.ts`) tự đọc `courses.slug`, `cohorts.code` dưới tag `journal` |
| L2 | Bài Ưu đãi hot mới tạo có thể không bao giờ hiện: chỉ lấy 3 bài hot đầu, seed đã có 5 | F1 Q3, F4-BLOG-004 | `lib/content.ts:139` `.filter(hotOffer).slice(0, 3)` |
| L3 | Nguồn Lead ở `/gioi-thieu` lặp tên trang: "Giới thiệu · Giới thiệu · Kết trang" | F2-LEAD-023 | `components/site/about-page.tsx:260` + `leadSource` (`lib/lead.ts:102`) |
| L4 | Không có header bảo mật (X-Frame-Options / CSP `frame-ancestors`, Referrer-Policy, HSTS); còn `X-Powered-By` → `/admin` nhúng được vào iframe | NF-SEC-013, NF-SEC-014 | `next.config.ts`, `Caddyfile` không đặt header nào |
| L5 | Chữ trong form Lead dưới AA: lỗi trường `#ffd2cc` 14px trên `#5246F2` ≈ 4,36:1; nút Nam/Nữ chưa chọn ≈ 4,40:1; "Đã nhận!" là chữ lime trên tím (trái quy tắc AGENTS.md) | NF-A11Y | tính từ màu trong code |
| L6 | SĐT `+84 900…` thành `84900…`, được nhận nhưng bị coi là khách khác `0900…` → lệch nhóm Lead và luật 1 email / 24 giờ | F2-LEAD-010 | ô SĐT bỏ mọi ký tự không phải số |
| L7 | Tên / SĐT khách nằm trong URL màn Lead (`?q=`, lọc theo SĐT) → vào access log của Caddy | NF-SEC | `scrubEvent` chỉ lọc Sentry |
| L8 | Danh sách nội dung admin không phân trang, trong khi `docs/admin-ui.md` §3 yêu cầu khi > 50 dòng | F3b | — |
| L9 | Nút "Trang trước" ở `/gioi-thieu` có thể về tab trống khi trang mở trong tab mới | F1 Q7 | — |

### 3.2 Cần dev / owner chốt hành vi mong đợi

| # | Câu hỏi | Case |
|---|---|---|
| Q1 | "Hôm nay" của Đợt đang tuyển / Countdown theo giờ máy người xem, còn JSON-LD theo giờ VN: khách ở UTC−5 thấy hạn kéo dài thêm 12 giờ. Có thống nhất về giờ VN không? | F1-HOME-011, F1 Q2 |
| Q2 | Đợt khai giảng **đúng hôm nay** còn là Đợt đang tuyển không? Code dùng `startDate > today` | F1 Q1 |
| Q3 | Ngừng tuyển khoá đại diện của một danh mục nhiều khoá: chọn khoá nào làm đại diện? Tuyển lại có trả cờ không? | F4-COURSE-005 |
| Q4 | Rate-limit đăng nhập đếm cả lần đúng: nhân viên chung IP văn phòng có thể tự chặn nhau | F3-AUTH-007 |
| Q5 | Xin link quên mật khẩu mới thì link cũ còn dùng được không? | F3a |
| Q6 | Bộ header bảo mật tối thiểu cần có (để NF-SEC-013/014 có kết quả mong đợi cố định) | NF-SEC-013, 014 |
| Q7 | Vùng chạm tối thiểu: 24px (E2E) hay 44px (thiết kế)? | NF-RESP |
| Q8 | Ô "thiếu quyền Lead / nội dung" chưa tái hiện được vì cả 2 vai đều có `content.edit` + `leads.manage` — chờ O5 (vai Tư vấn viên) | F3-PERM, F3-OVW |

### 3.3 Đã xử lý trong lúc thiết kế

- test-plan §2 ghi nhầm "form Liên hệ": `/lien-he` chỉ có nút mở Popup; form thứ ba là **Form Lớp học thực tế**
  (CONTEXT.md → Lead). Đã sửa test-plan.
- Hashtag `qa-tag-a` bị chuẩn hoá thành `qataga` → đổi quy ước sang `qatag1`, `qatag2` (test-data §3, §4).
- Giả định dữ liệu QA của F1 (A1–A5) và tệp mẫu của F3b / F4 đã chép vào test-data.md.
- Dải SĐT tách theo nhóm để luật 24 giờ không chéo giữa các nhóm (test-data §3).
