# Lỗi lượt R1 (19/12/2026)

> Mã tạm `D-R1-NNN`. Issue cha: #211. Đã mở issue cho 20 lỗi ngày 22/12/2026; D-R1-012 (chọn 24px) và D-R1-021 (Sentry giữ nguyên) không mở issue, dev chốt 22/12/2026: sửa case, không sửa code.
>
> **Tình trạng 22/12/2026:** đã merge bản sửa cho #217, #219, #226 (PR #232), #218, #228, #231 (PR #233), #213, #214, #215, #223 (PR #234). #220 đóng `wontfix`: giữ thứ tự Ưu đãi hot như cũ. Tất cả chưa retest, chờ lượt R2.

## D-R1-001 · #212 · S3 · [F1-ABOUT-003] Mở thẳng /gioi-thieu ở tab mới, "Trang trước" không về Trang chủ

- **Môi trường:** commit `bc13096`, `pnpm start` :3200, DB `vtn_qa`, Chromium (trình duyệt trong app + Playwright).
- **Bước:** mở tab mới, gõ `http://localhost:3200/gioi-thieu`, Enter, bấm "Trang trước".
- **Kết quả thực tế:** `history.length` = 2 (mục "tab mới" tính là một trang), nên code đi nhánh `router.back()`. Trình duyệt trong app: trang đứng yên. Playwright: về `about:blank`. Trường hợp Cmd+click link mở tab mới thì đúng: về `/`.
- **Kỳ vọng:** về `/` (docs/feedback-v1.md → ABOUT-00: "nếu mở thẳng trang này thì về Trang chủ"), không về trang trống, không đứng yên.
- **Bằng chứng:** `qa-evidence/r1/F1-ABOUT-003-1.png` (trình duyệt trong app, sau khi bấm vẫn ở trang Giới thiệu), `F1-ABOUT-003-2.png` (Playwright: history.length 2 → about:blank).
- **Nguồn:** `components/site/about-page.tsx:153` — `window.history.length > 1 ? router.back() : router.push("/")` (đã nêu ở Q7).
- **Hướng sửa (để dev chọn):** chỉ `router.back()` khi trang trước cùng site (vd `document.referrer` cùng origin, hoặc cờ lưu trong `sessionStorage` khi điều hướng nội bộ); còn lại `router.push("/")`.
- **Vì sao S3:** khách vẫn dùng được logo / menu trình duyệt; chỉ hỏng một nút điều hướng trong trường hợp mở thẳng.

## D-R1-002 · #213 · S3 · [F2-LEAD-005] Sửa ô bị báo lỗi rồi bấm gửi: cú bấm đầu bị mất, không gửi gì

- **Môi trường:** commit `bc13096`, :3200, DB `vtn_qa`, Chromium (trình duyệt trong app, gõ phím + bấm chuột thật; Playwright cũng ra cùng kết quả).
- **Bước:** Popup "Nhận tư vấn ngay" ở `/`: Họ tên `A`, SĐT hợp lệ, bấm NHẬN TƯ VẤN NGAY → báo "Vui lòng nhập họ và tên". Gõ thêm `n` (Họ tên `An`), bấm vào nửa dưới nút NHẬN TƯ VẤN NGAY.
- **Kết quả thực tế:** dòng lỗi biến mất, form giữ nguyên, **không có request `/api/lead`**, không báo gì. Phải bấm lần hai mới "Đã nhận!".
- **Kỳ vọng:** bấm một lần là gửi (case: "Đã nhận!").
- **Nguyên nhân (đã xem code):** `onBlur={… revalidate("name", …)}` (`components/site/consult-modal.tsx:207`; cùng kiểu ở `:254`, `:269`, `:286` và `components/site/callback-form.tsx:147`, `:165`). Nhấn chuột làm ô mất focus → dòng lỗi bị gỡ → mọi thứ bên dưới nhích lên ~27px → lúc nhả chuột, con trỏ đã ở ngoài nút → trình duyệt không phát `click`.
- **Bằng chứng:** `qa-evidence/r1/F2-LEAD-005-1.png` (đang có lỗi, nút ở y≈690), `F2-LEAD-005-2.png` (sau cú bấm: lỗi mất, nút lên y≈663, không gửi).
- **Bổ sung 22/12 (NF):** tái hiện cả khi chạm ở 375px, ở Popup và form Gọi lại, và chỉ cần bấm **giữa** nút (Popup 1280 thì bấm giữa nút vẫn được). Ở form Gọi lại, nhấn Enter thì gửi được. Ảnh `F2-LEAD-005-3.png`.
- **Đề xuất nâng lên S2 (chờ dev chốt):** gặp ở cả hai form thu Lead, cả điện thoại lẫn máy tính, và khách không nhận được báo hiệu nào; hợp định nghĩa S2 "luồng chính hỏng, có đường vòng".
- **Hướng sửa (để dev chọn):** giữ chỗ cho dòng lỗi (min-height cố định) để layout không nhảy; hoặc không gỡ lỗi lúc blur mà chỉ khi submit / khi gõ.
- **Vì sao S3:** chỉ gặp khi khách đã gõ sai một lần; bấm lại là được, nhưng một số khách có thể bỏ đi vì tưởng đã gửi hoặc nút hỏng → mất Lead.

## D-R1-003 · #214 · S3 · [F2-LEAD-017] Mất mạng lúc gửi, có mạng lại: lần gửi sau treo 30 giây rồi báo lỗi

- **Môi trường:** commit `bc13096`, :3200, Turnstile khoá test "luôn qua" (widget thật của Cloudflare), Playwright Chromium (`context.setOffline`).
- **Bước:** form Gọi lại ở `/khoa-hoc`, điền hợp lệ → Offline → bấm GỌI LẠI CHO TÔI (báo "Gửi chưa được, vui lòng thử lại." — đúng) → Online, chờ 10 giây → bấm lại.
- **Kết quả thực tế:** lỗi mạng làm widget reset, xoá token; khi có mạng lại widget **không cấp token mới**. Bấm gửi: nút "ĐANG GỬI…" 30 giây (chờ token), rồi gửi không token → `403 challenge-failed` → "Gửi chưa được…". Lần bấm thứ ba mới "Đã nhận!".
- **Kỳ vọng:** bấm lại sau khi có mạng → "Đã nhận!".
- **Bằng chứng:** `qa-evidence/r1/F2-LEAD-017-1.png`; request: `FAILED ERR_INTERNET_DISCONNECTED` → `403 {"ok":false,"error":"challenge-failed"}` → `200`.
- **Hướng sửa (để dev chọn):** khi chờ token mà widget đang ở trạng thái lỗi thì gọi `turnstile.reset()` lại (hoặc reset khi `online`), thay vì chờ hết 30 giây.
- **Vì sao S3:** cần mạng chập chờn đúng lúc gửi; cuối cùng vẫn gửi được nhưng khách phải đợi 30 giây và thử hai lần.
- **Ghi chú:** chưa thử được trên Chrome thật (trình duyệt trong app không giả lập offline được).

## D-R1-004 · #215 · S4 · [F2-LEAD-023] Nguồn của Popup ở trang Giới thiệu lặp tên trang: "Giới thiệu · Giới thiệu · Kết trang"

- **Môi trường:** commit `bc13096`, :3200, DB `vtn_qa`.
- **Bước:** `/gioi-thieu` → khối kết trang → NHẬN TƯ VẤN NGAY → gửi (SĐT `0900000124`) → `SELECT source FROM leads WHERE phone='0900000124'`.
- **Kết quả thực tế:** `Giới thiệu · Giới thiệu · Kết trang`.
- **Kỳ vọng:** `Giới thiệu · Kết trang` (mẫu "trang · vị trí nút" như mọi Nguồn khác) — Câu hỏi mở #2 đã nghi.
- **Vì sao S4:** chỉ là nhãn dữ liệu trong Lead / Google Sheet; lọc theo Nguồn có thêm một giá trị lạ.

## D-R1-005 · #216 · S3 · [F2-RATE-004] Caddy tin `CF-Connecting-IP` từ mọi IP private → lách được rate-limit bằng header tự gửi

- **Môi trường:** `Caddyfile` của repo (commit `bc13096`), chỉ đổi upstream `app:3000` → `host.docker.internal:3200`; container `caddy:2-alpine` cổng 8088 trên Docker Desktop (macOS); app `pnpm start` :3200, DB `vtn_qa`.
- **Bước:** gửi Lead qua `http://localhost:8088` tới khi bị 429 (5 Lead / giờ / IP). Rồi `curl -X POST http://localhost:8088/api/lead -H 'X-Real-IP: 203.0.113.9' -H 'X-Forwarded-For: 203.0.113.10' -H 'CF-Connecting-IP: 203.0.113.11' …` (Lead hợp lệ, SĐT `0900000613`).
- **Kết quả thực tế:** HTTP 200, Lead `0900000613` được ghi. Log Caddy: `remote_ip=192.168.65.1 client_ip=203.0.113.11` → app nhận `X-Real-IP: 203.0.113.11`, đếm vào bucket mới. (`X-Real-IP` / `X-Forwarded-For` tự gửi thì đúng là bị ghi đè / bỏ qua.)
- **Kỳ vọng:** 429, không có Lead `0900000613` (case: "vẫn tính theo IP thật của máy test").
- **Nguyên nhân:** `Caddyfile` → `trusted_proxies static private_ranges <dải Cloudflare…>` + `client_ip_headers CF-Connecting-IP`. Request tới từ một IP private (ở đây là gateway Docker `192.168.65.1`) được coi là proxy tin cậy, nên header do client tự gửi được dùng làm IP khách.
- **Bằng chứng:** `qa-evidence/r1/F2-RATE-004-1.png` (3 dòng log Caddy + kết quả DB).
- **Cần dev xác nhận ở staging (R3):** trên VPS, nếu Docker chuyển request với nguồn là gateway (userland-proxy, IPv6, hoặc request đi từ mạng nội bộ / container khác) thì ai gọi thẳng vào origin cũng lách được giới hạn 5 Lead/giờ và 20 tin chat/10 phút bằng cách đổi `CF-Connecting-IP`. Nếu mọi request vào origin đều qua Cloudflare (firewall chỉ mở cho dải CF) thì rủi ro thấp.
- **Hướng sửa (để dev chọn):** bỏ `private_ranges` khỏi `trusted_proxies` (chỉ giữ dải Cloudflare), hoặc thêm luật firewall chỉ cho dải Cloudflare vào cổng 80.
- **Vì sao S3:** chỉ là lớp chống spam (Turnstile vẫn còn); lỗi lộ ra tuỳ cách mạng staging/production được dựng.

## D-R1-006 · #217 · S3 · [F2-CHAT-006] Câu có chữ viết tắt + nhiều từ (vd. "NVSP học online được không") không ra khoá nào → Trợ lý không có chip, Popup không điền sẵn khoá

- **Môi trường:** localhost:3200 (bản build `bc13096`), DB `vtn_qa`, không có `GEMINI_API_KEY` (fallback vẫn vẽ khối gợi ý).
- **Bước:** `/` → Ô tìm kiếm gõ `NVSP học online được không` → Enter → bấm NHẬN TƯ VẤN NGAY dưới câu trả lời → gửi Popup (SĐT `0900000702`).
- **Kết quả thực tế:** dropdown không có nhóm Khoá học (chỉ 2 bài viết Sư phạm); Trợ lý không có chip khoá nào; ô Khoá học trong Popup trống; Lead `course` rỗng, source `Trang chủ · Trợ lý AI`.
- **Kỳ vọng:** chip đầu là một khoá Nghiệp vụ Sư phạm; Popup điền sẵn tên chip đầu; Lead có course.
- **Nguyên nhân:** `lib/site-search.ts` — `expand()` giữ chữ viết tắt rồi nối dạng đầy đủ vào sau (`nvsp nghiep vu su pham`), nên câu có 7 từ (nvsp, nghiep, vu, su, pham, hoc, online) → `required(7) = 5`. Tên "Nghiệp vụ Sư phạm" chỉ khớp 4 (không chứa `nvsp`, `hoc`, `online`) → bị loại. Một mình `NVSP` thì ra đúng (F2-SEARCH-005 đạt) — lỗi chỉ lộ khi câu dài thêm. Bài viết có chữ "học" trong tiêu đề thì qua ngưỡng, nên khách thấy bài mà không thấy khoá.
- **Bằng chứng:** `qa-evidence/r1/F2-CHAT-006-1.png` (dropdown), `F2-CHAT-006-2.png` (Trợ lý không chip).
- **Vì sao S3:** khách vẫn gửi được Lead nhưng mất gợi ý khoá và tư vấn viên không biết khoá khách hỏi; viết tắt là cách gõ phổ biến của khách mục tiêu.

## D-R1-007 · #218 · S4 · [F3-PUB-007] Tên không có dấu cách rất dài làm tràn hộp thoại xác nhận Xoá — mất nút Huỷ / Xoá

- **Môi trường:** localhost:3200, Chromium 1280×900, đăng nhập `qa-admin`.
- **Bước:** Thêm khoá học, Tên khoá học = `QA` + 198 chữ `q` (200 ký tự, không dấu cách) → Lưu nháp → Vùng nguy hiểm → "Xoá khoá học".
- **Kết quả thực tế:** tiêu đề "Xoá khoá học “QAqqq…”" không xuống dòng, kéo hộp thoại rộng ra ngoài màn hình; khu nút Huỷ / Xoá nằm ngoài khung nhìn, người dùng không bấm được, chỉ thoát bằng Esc. Thanh cuộn ngang cũng không có.
- **Kỳ vọng:** tiêu đề ngắt dòng (`break-words` / `overflow-wrap:anywhere`), hai nút luôn thấy được.
- **Bằng chứng:** `qa-evidence/r1/F3-PUB-007-1.png`.
- **Vì sao S4:** chỉ lộ với chuỗi liền rất dài (dán nhầm URL, chuỗi thử); tên thật có dấu cách vẫn ngắt bình thường. Có thể ảnh hưởng mọi hộp thoại dùng tên mục trong tiêu đề (Khoá tài khoản, Xoá trường…).

## D-R1-008 · #219 · S3 · [F4-SLUG-007, F4-COHORT-005] Đổi đường dẫn khoá / mã đợt: Nhật ký lớp học giữ dữ liệu cũ, hiện chuỗi slug thay tên khoá

- **Môi trường:** localhost:3200, build production, DB `vtn_qa`, Chromium 1280×900, khách ẩn danh.
- **Bước (đường dẫn):** mở `/lop-hoc-thuc-te` và `/lop-hoc-thuc-te/qa-nhat-ky-1` → admin đổi Đường dẫn của `qa-khoa-nhieu-dot` thành `qa-khoa-nhieu-dot-moi` → Xuất bản → khách tải lại ngay.
- **Kết quả thực tế:** Bảng tin, nút lọc, "Lớp học gần đây" ở Trang chủ và trang nhật ký hiện `qa-khoa-nhieu-dot · Khóa QA01`; link "Khoá học này" / "Xem khoá học" biến mất.
- **Bước (mã đợt):** đổi mã đợt `QA01` → `QA01B` → Xuất bản. DB đã là `QA01B`, cả ba chỗ trên vẫn "Khóa QA01".
- **Kỳ vọng:** tên khoá, link tới đường dẫn mới, mã đợt mới, ngay sau khi Xuất bản (admin báo "khách đang thấy bản này").
- **Nguyên nhân (đọc code):** `readClassJournal` tự đọc `courses.slug`, `cohorts.code` rồi cache dưới tag `journal`, còn Xuất bản Khoá học chỉ làm mới `courses` + `redirects` (`lib/admin/entities/index.ts`). Hết cache (300 giây) mới đúng lại; thời gian tự khỏi chưa đo cho Nhật ký, chỉ đo cho Blog ở F4-CACHE-003.
- **Hướng sửa:** thêm `CONTENT_TAGS.journal` vào loại mục `course`.
- **Bằng chứng:** `qa-evidence/r1/F4-SLUG-007-1.png`, `-2.png`, `F4-COHORT-005-1.png`.
- **Vì sao S3:** ít khi xảy ra và tự hết sau vài phút, nhưng khách thấy chuỗi kỹ thuật và mất link sang khoá.

## D-R1-009 · #220 · S3 · [F4-BLOG-004] Bài Ưu đãi hot mới Xuất bản không hiện ở khối "Ưu đãi hot"

- **Môi trường:** như trên.
- **Bước:** `qa-bai-uu-dai` (chuyên mục Ưu đãi, tick Ưu đãi hot), Ngày đăng 22/12/2026 → Xuất bản → mở `/`, `/blog`, `/blog/lich-khai-giang-he-2026`.
- **Kết quả thực tế:** khối "Ưu đãi hot" ở cả ba trang vẫn là 3 bài tháng 5/2026 ("hết tháng 7", "trước 20/7"). Bài mới chỉ có ở Mới nhất / Bài viết liên quan.
- **Kỳ vọng:** CONTEXT.md → Ưu đãi: bài `hotOffer` xuất hiện ở khối Ưu đãi hot. Gợi ý ngay dưới ô tick trong admin cũng ghi vậy.
- **Nguyên nhân (đọc code):** `homeHotOffers` (`lib/news-tabs.ts`) và `hotOfferCards` (`lib/content.ts`) lấy 3 bài đầu theo `position`; bài mới luôn đứng cuối và admin không có chỗ đổi thứ tự. DB đang có 6 bài hot.
- **Cách tránh tạm:** bỏ tick Ưu đãi hot ở các bài cũ.
- **Hướng sửa:** xếp theo `publishedAt` mới nhất trước. Cần chốt câu hỏi mở 2 của F4 (Q3 của F1).
- **Bằng chứng:** `qa-evidence/r1/F4-BLOG-004-1.png`, `-2.png`.
- **Vì sao S3:** Biên tập viên đăng ưu đãi mà khách không thấy ở chỗ dành cho nó, nhưng có cách tránh.

## D-R1-010 · #221 · S3 · [NF-RESP-001, NF-RESP-002, NF-BROWSER-001] Trang khoá học và bài viết trượt ngang 10px ở 375 và 768

- **Môi trường:** commit `bc13096`, :3200, DB `vtn_qa`, Chromium (Playwright), 375×812 (giả lập điện thoại) và 768×1024.
- **Bước:** mở `/khoa-hoc`, `/khoa-hoc/nghiep-vu-su-pham-hcm`, `/khoa-hoc/qa-khoa-ngung-tuyen`, `/blog/giam-200k-khoa-hoc-su-pham`; vuốt / cuộn ngang.
- **Kết quả thực tế:** `scrollWidth` 385 ở 375 và 778 ở 768; ở 768 trang cuộn ngang được 10px. Phần tử lòi ra duy nhất là nút mũi tên phải của dãy "liên quan" (`.paged-nav`), từ 333 tới 385px, đang ẩn (`opacity: 0`).
- **Kỳ vọng:** trang không trượt ngang; bản dựng v0.3 ở 375 và 768 không tràn.
- **Nguồn:** `app/globals.css:2164` `.paged-nav[data-dir="next"] { right: -14px }` cộng nửa bóng nút, trong khi lề trang ở cỡ này chỉ 16px (có thêm lề âm của khung dãy thẻ).
- **Hướng sửa:** dưới 1240px đặt `right: 0`, hoặc cắt tràn ngang ở khối bọc.
- **Bằng chứng:** `qa-evidence/r1/NF-RESP-001-1.png`, `NF-RESP-002-1.png`.
- **Vì sao S3:** lệch hiển thị, không chặn thao tác, nhưng nằm trên các trang chính ở điện thoại.

## D-R1-011 · #222 · S3 · [NF-RESP-006] Trang khoá ở điện thoại: tên khoá bị cắt, mất ngày khai giảng

- **Bước:** 375px, mở `/khoa-hoc/phuong-phap-gia-tri-song-ky-nang-song`.
- **Kết quả thực tế:** `<h1>` dừng ở dòng 3: "…(Khóa T24) – Dự kiến khai…". Nội dung đủ là "– Dự kiến khai giảng 26/01/2027" (cần 120px, khung 90px).
- **Kỳ vọng:** đọc được tên đầy đủ ở trang chi tiết.
- **Nguyên nhân:** `line-clamp-3` trên `<h1>` của trang khoá.
- **Hướng sửa:** bỏ `line-clamp` ở trang chi tiết.
- **Bằng chứng:** `qa-evidence/r1/NF-RESP-006-1.png`.
- **Vì sao S3:** khách mất ngày khai giảng ngay ở tiêu đề, chỉ với khoá tên dài.

## D-R1-012 · không sửa · S4 · [NF-RESP-005] Một số nút chính nhỏ hơn 44×44px ở điện thoại

- **Đo ở 375px:** Đóng Popup 40×40, Đóng menu 40×40, Đóng Trợ lý 32×32, Gửi Trợ lý 40×40, mũi tên danh mục 40×40, Tìm kiếm 23×23 (vùng bấm nới tới 24).
- **Kỳ vọng:** 44px (`docs/design/shared-header-hero-spec.md:110`, `docs/feedback-v1.md:174`). Mọi nút đều đạt mức 24px mà E2E kiểm; bản dựng v0.3 cũng vẽ nút Đóng và mũi tên 40px.
- **Cần chốt:** 44px hay 24px (Câu hỏi mở). Chọn 24px thì đóng lỗi này.
- **Bằng chứng:** `qa-evidence/r1/NF-RESP-005-1.png`.

## D-R1-013 · #223 · S3 · [NF-A11Y-001, NF-A11Y-002, NF-A11Y-003] Nhiều chữ dưới chuẩn tương phản AA

| Chỗ | Màu | Cỡ | Tỉ lệ (cần 4.5) |
|---|---|---|---|
| Tên khoá trong form Gọi lại (`callback-form.tsx`, "Khoá: …") | lime trên tím nhạt `#6a60f4` | 14px đậm | 3.11 |
| Danh mục đang chọn ở `/khoa-hoc` | lime trên tím | 18px đậm (16px ở điện thoại) | 4.06 |
| Ngày · loại trên thẻ nhật ký (`globals.css:2248`) | `#7a7a8c` trên trắng | 13px | 4.21 |
| Dòng báo lỗi của Popup và form Gọi lại | `#ffd2cc` trên tím | 14px | 4.36 |
| Nút "Nam" / "Nữ" chưa chọn | trắng 80% trên tím | 16px đậm | 4.40 |
| "Đã nhận!" ở Popup và form Gọi lại | lime trên tím | 20px đậm | 4.06, chữ lớn nên đạt AA, nhưng trái quy tắc "lime không đặt trên tím" của AGENTS.md |

- **Kỳ vọng:** tiêu chí ra "không cặp màu nào dưới AA" (test-plan §8).
- **Hướng sửa:** dùng trắng cho các chữ trên nền tím; xám `#6b6b80` hoặc đậm hơn cho ngày; thêm các cặp này vào `lib/palette.test.ts`.
- **Bằng chứng:** `qa-evidence/r1/NF-A11Y-001-1.png`, `NF-A11Y-002-1.png`, `NF-A11Y-003-1.png`, `NF-A11Y-001-axe-375.txt`, `NF-A11Y-001-axe-1280.txt`.
- **Vì sao S3:** đọc khó với người mắt kém; phải xử lý trước khi ra vì là tiêu chí ra.

## D-R1-014 · #224 · S3 · [NF-SEC-013, NF-SEC-014] Trang quản trị nhúng được vào iframe, thiếu header bảo mật

- **Bước:** đăng nhập `qa-admin`, mở trang ở cổng 8099 có iframe tới `http://localhost:3200/admin`.
- **Kết quả thực tế:** hiện nguyên màn Tổng quan có tên Lead. Response (trực tiếp và qua Caddy) không có `X-Frame-Options`, CSP `frame-ancestors`, `Referrer-Policy`; có `X-Powered-By: Next.js`; `nosniff` chỉ ở `/media`.
- **Kỳ vọng:** trang admin không nhúng được; có `nosniff`, `Referrer-Policy`; không lộ `X-Powered-By`.
- **Mức độ thật:** cổng 8099 và 3200 là cùng site nên cookie được gửi. Từ một tên miền khác, cookie `SameSite=Lax` không đi theo, nên kẻ xấu chỉ nhúng được form đăng nhập. Chưa thử với tên miền khác.
- **Hướng sửa:** `headers()` và `poweredByHeader: false` trong `next.config.ts`.
- **Bằng chứng:** `qa-evidence/r1/NF-SEC-014-1.png`, `NF-SEC-013-1.txt`.

## D-R1-015 · #225 · S3 · [NF-A11Y-009] /lop-hoc-thuc-te: link ảnh không có tên, tiêu đề nhảy h1 → h3

- **Kết quả thực tế:** 18 link chỉ chứa ảnh `alt=""` (12 trong bộ ảnh của thẻ nhật ký, 6 ở "Ảnh mới"), trình đọc màn hình chỉ đọc "link" hoặc đường dẫn. Thẻ nhật ký dùng `<h3>` ngay dưới `<h1>`.
- **Kỳ vọng:** link có tên; thứ bậc h1 → h2 → h3.
- **Nguồn:** `components/site/class-journal-feed.tsx:22` (bộ ảnh).
- **Hướng sửa:** link trùng với tiêu đề thẻ thì `aria-hidden` + `tabIndex={-1}`, hoặc đặt `aria-label`; thêm `<h2>` ẩn cho Bảng tin.
- **Bằng chứng:** `qa-evidence/r1/NF-A11Y-009-1.png`, `NF-A11Y-001-axe-1280.txt`.

## D-R1-016 · #226 · S4 · [NF-A11Y-010] Dòng `# …` trong nội dung bài sinh thêm một `<h1>`

- **Bước:** `qa-bai-thuong`, ô Markdown thô: `# Tiêu đề cấp một QA` → Xuất bản.
- **Kết quả thực tế:** trang bài có 2 `<h1>`, dòng này lại hiện như chữ thường (không có kiểu tiêu đề); Blog Preview Popup cũng có `<h1>`. Admin không cảnh báo.
- **Kỳ vọng:** hạ xuống h2 trở xuống, hoặc chặn / cảnh báo.
- **Nguồn:** `components/site/markdown.tsx` chỉ đổi h2 / h3.
- **Vì sao S4:** ô thô chỉ mở khi bài có định dạng trình soạn chưa hỗ trợ, nên khó gặp.
- **Bằng chứng:** `qa-evidence/r1/NF-A11Y-010-1.png`.

## D-R1-017 · #227 · S4 · [NF-A11Y-005] Ô tìm kiếm gần như không có dấu hiệu focus

- **Kết quả thực tế:** `outline: none`, thay bằng quầng `rgba(82,70,242,.25)` 4px quanh thanh lime: rất nhạt trên nền sáng, không tới 3:1.
- **Kỳ vọng:** vòng focus ≥ 3:1 như các phần tử khác.
- **Nguồn:** `app/globals.css:1135`.
- **Bằng chứng:** `qa-evidence/r1/NF-A11Y-005-1.png`.

## D-R1-018 · #228 · S3 · [NF-A11Y-014] Admin: đóng hộp thoại bằng Esc thì mất vị trí focus

- **Bước:** chỉ dùng bàn phím ở trang sửa `qa-bai-thuong`: mở "Đổi ảnh" → Esc; bấm Xuất bản → Esc; mở hộp rời trang → Esc.
- **Kết quả thực tế:** hộp đóng nhưng focus về `<body>` ở cả ba. Lần Tab sau bắt đầu lại từ đầu trang.
- **Kỳ vọng:** focus về nút vừa mở hộp thoại.
- **Nguyên nhân (suy từ code, chưa sửa thử):** các `Dialog` mở bằng biến trạng thái, không có `DialogTrigger`, nên Radix không biết trả focus về đâu.
- **Hướng sửa:** nhớ phần tử đang focus lúc mở và trả lại trong `onCloseAutoFocus` của `DialogContent` dùng chung.
- **Bằng chứng:** `qa-evidence/r1/NF-A11Y-014-1.png`.

## D-R1-019 · #229 · S4 · [NF-PERF-004] Ảnh dưới màn hình đầu thiếu `loading="lazy"`

- **Kết quả thực tế:** icon SVG mũi tên / chân trang ở mọi trang (5–33 thẻ một trang) và ở 1280 ảnh thẻ đầu của `/blog`, ảnh trong trang bài viết (đều là ảnh raster) không có `loading="lazy"`.
- **Kỳ vọng:** AGENTS.md: mọi `<img>` dưới màn hình đầu có `loading="lazy"`.
- **Vì sao S4:** SVG nhỏ, dùng lại cùng file; ảnh raster chỉ một tấm mỗi trang.
- **Bằng chứng:** `qa-evidence/r1/NF-PERF-004-1.txt`.

## D-R1-020 · #230 · S4 · [NF-PERF-005] Mạng chậm: trang nhích 19px khi font về

- **Bước:** 375px, Slow 4G, tải `/` và `/blog/giam-200k-khoa-hoc-su-pham`.
- **Kết quả thực tế:** đúng lúc file woff2 về (khoảng 1,9 giây), Ô tìm kiếm và khối dưới nhích 19px (0,066). Chặn font thì không còn. Lúc cuộn, Ô tìm kiếm chuyển sang dính gây thêm 0,064. Cộng hết 0,131; CLS theo cách tính chuẩn (cửa sổ lớn nhất) 0,066, dưới 0,1.
- **Kỳ vọng:** không dịch do font.
- **Hướng sửa:** chỉnh cỡ font dự phòng, hoặc cố định chiều cao nhãn Ô tìm kiếm ở điện thoại.
- **Bằng chứng:** `qa-evidence/r1/NF-PERF-005-1.txt`.

## D-R1-021 · không sửa · S4 · [NF-PERF-007] Build có Sentry: SDK 83 KB tải ngay lúc mở trang

- **Kết quả thực tế:** chunk SDK về ở khoảng 0,4 giây, `__SENTRY__` có sẵn khi chưa có lỗi nào.
- **Kỳ vọng của case:** chỉ tải sau khi có lỗi.
- **Ghi chú:** `startClientMonitoring` (`lib/sentry-client.ts`) gọi `loadSentry()` ngay, không đợi lỗi, và comment trong code mô tả đúng như vậy. Có thể case sai chứ không phải code. **Cần dev chốt**; muốn nhẹ hơn thì đợi lỗi đầu tiên hoặc lúc trang rảnh.
- **Bằng chứng:** `qa-evidence/r1/NF-PERF-007-1.txt`.

## D-R1-022 · #231 · S4 · [NF-SEC-001] Phiên hết hạn: đăng nhập lại thì mất trang đang định mở

- **Bước:** mở `/admin/lead/<id>` với cookie phiên giả hoặc của phiên đã đăng xuất.
- **Kết quả thực tế:** về `/admin/dang-nhap` không có `?next=` (thử ở `/admin/lead`, `/admin/lead/<id>`, `/admin/nguoi-dung`, `/admin/khoa-hoc/moi`). Không có cookie thì có `next` đúng; `/admin/lead/xuat-csv` luôn đúng.
- **Kỳ vọng:** luôn có `?next=`.
- **Ảnh hưởng:** link "Mở Lead" trong email, bấm khi phiên đã hết hạn, đăng nhập xong rơi về Tổng quan. Không có rủi ro lộ dữ liệu.
- **Nguyên nhân (suy từ code):** `proxy.ts` chỉ kiểm có cookie hay không; `requireAdminUser()` ở trang được gọi không kèm `next`.
- **Bằng chứng:** mã HTTP và `Location` ghi ở dòng NF-SEC-001 của log.

## Quan sát (không mở issue)
- **[NF-SEC-010] Ảnh Markdown từ máy chủ ngoài được tải:** `![](https://…)` trong câu trả lời Trợ lý (và nội dung dùng chung `<Markdown>`) khiến trình duyệt khách gọi thẳng máy chủ đó, lộ IP. Cần chốt có chặn hay không.
- **[NF-SEC-017] Log Caddy có họ tên và SĐT khách:** màn Lead tìm bằng `?q=`, Caddy ghi cả URL. Cần chốt: chấp nhận hay bỏ query khỏi log.
- **[NF-SEO-002] Ảnh chia sẻ của khoá / bài / nhật ký là WebP,** không có width / height / alt. Cần thử trên Zalo / Facebook ở staging.
- **[NF-RESP-002] Lề trang 16px ở 768:** đúng bản dựng v0.3, trái "gutter ≥ 24px" của AGENTS.md. Cần sửa một trong hai.
- **[NF-SEC-004]** `/admin/xem-truoc?duong-dan=/%2F%2Fevil.example` đi tới đường dẫn cùng tên trong site (404), không rời site.
- **[F4-COHORT-001] Trang khoá không hiện lịch học:** `/khoa-hoc/<slug>` và Course Detail View trên `/khoa-hoc` chỉ có "Số buổi học" và ngày khai giảng; ô "Lịch học" nhập trong admin chỉ hiện ở Trang chủ → Khám phá khoá học. Cần chủ sản phẩm chốt có chủ ý hay không.
- **[F4-LEGAL-004] Nguồn Lead ở trang Pháp lý là đường dẫn thô:** "/chinh-sach-bao-mat · Chân trang", vì `PAGE_NAMES` (`lib/lead.ts`) không có hai trang Pháp lý. Có thể sửa cùng D-R1-004.
- **[F4-BANNER-002] Đổi ảnh tĩnh có sẵn sang ảnh Thư viện là một chiều:** form không cho chọn lại ảnh có sẵn; bản seed chưa có Lịch sử nên không Khôi phục được.
- **[F3-PUB-014] `next` mã hoá 2 lần chữ `/`:** khách chưa đăng nhập mở `/admin/xem-truoc?duong-dan=/khoa-hoc` thì bị chuyển tới `…next=%2Fadmin%2Fxem-truoc%3Fduong-dan%3D%252Fkhoa-hoc`. Đăng nhập xong vẫn tới đúng nội dung `/khoa-hoc` (route vẫn hiểu), nhưng thanh địa chỉ dừng ở `/admin/xem-truoc?duong-dan=%2Fkhoa-hoc`. Không ảnh hưởng chức năng.
- **[F3-COHORT-006] Khôi phục từ Lịch sử dùng bản chụp:** dữ liệu sửa bằng SQL ngoài admin (dời ngày đợt) bị đưa về giá trị trong bản chụp. Đúng thiết kế; chỉ cần nhớ khi lùi ngày bằng SQL.

- Bỏ tick "Khoá đại diện" ở một khoá không tự trả khoá đại diện cũ: danh mục không còn khoá đại diện nào cho tới khi chọn lại (ghi lúc khôi phục dữ liệu HOME-010). Có thể là đúng thiết kế.
- Cột phải `/lop-hoc-thuc-te`: 6 ảnh "Ảnh mới" có `alt=""` — kiểm lại ở NF-A11Y nếu link bọc ảnh không có tên.
- `[turnstile] Thiếu TURNSTILE_SECRET_KEY…` in 2 lần mỗi tiến trình (có lẽ mỗi lớp module của Next một lần), không tăng theo request (F2-TURN-005 lượt B). Case ghi "một lần".
- Mất mạng / chặn script Turnstile: form chờ token tối đa 30 giây rồi mới báo lỗi (F2-TURN-006, Câu hỏi mở #7).
- Đóng Trợ lý (nút Đóng / Esc / nền tối) đưa focus về `<body>`, không về Ô tìm kiếm (F2-CHAT-001). Case chỉ ghi "focus trả về trang" nên tính Pass; xem lại ở nhóm a11y (NF).
- Màn câu gợi ý của Trợ lý (`chat-modal.tsx:75`, "Khi nào khai giảng đợt tới?"…) không bao giờ hiện: Trợ lý chỉ mở từ Ô tìm kiếm và luôn tự gửi câu đã gõ (F2-CHAT-003). Có thể là code thừa, hoặc thiếu một lối mở Trợ lý trống.
