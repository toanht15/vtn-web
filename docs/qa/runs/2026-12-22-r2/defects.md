# Lỗi lượt R2 (22/12/2026)

> Mã tạm `D-R2-NNN`, đã tạo issue ngày 22/12/2026: D-R2-001 là #242, D-R2-002 là #243. D-R2-003 tới D-R2-010 tìm được ở 3 phiên exploratory cùng ngày, dev duyệt và đã tạo issue cùng ngày (số ở từng mục). Bằng chứng ở `qa-evidence/r2/` (không commit).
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

# Lỗi từ các phiên exploratory

> Mức độ đã được dev duyệt. Ghi chép từng phiên ở `docs/qa/exploratory/`, bằng chứng ở `qa-evidence/exploratory/`.

## D-R2-003 · #245 · S2 · Đóng popup hoặc đổi khoá khi đang gửi thì mất Lead

- **Bước:** mạng chậm (script Turnstile về trễ 4 giây) → điền form, bấm gửi → khi nút còn "ĐANG GỬI…", đóng popup bằng Esc; hoặc ở `/khoa-hoc` bấm sang danh mục khác.
- **Thực tế:** không có Lead trong DB. Khoảng 30 giây sau trình duyệt mới gửi request không có token, server trả 403. Khách không thấy báo gì.
- **Kỳ vọng:** đã bấm gửi thì Lead tới được server, hoặc khách biết là chưa gửi.
- **Tần suất:** 4/4 khi token chưa về. Token đã có thì Lead vẫn vào DB (2/2). Ở máy, token về sau khoảng 2 giây kể từ lúc form hiện, nên khách thường ít gặp; mạng chậm hoặc bị Cloudflare bắt bấm ô kiểm thì dễ gặp hơn.
- **Nguyên nhân (xem code):** form bị gỡ thì widget bị xoá (`components/site/turnstile.tsx:169`), `getToken` đang chờ không còn ai trả token, hết `TOKEN_WAIT_MS` thì gửi không token. Form gọi lại bị gỡ vì `key={course.slug}` (`components/site/course-detail.tsx:156`), và `key={categoryId}` khi danh mục trống (`components/site/courses-page.tsx:127`).
- **Bằng chứng:** `scripts/re2.mjs`, `lead-doi-khoa-khi-gui.png`.
- **Vì sao S2:** đúng chữ "Mất Lead" của S1, nhưng cần khách tự đóng form trong lúc đang gửi. Dev duyệt S2 ngày 22/12/2026.

## D-R2-004 · #246 · S2 · Mục mới: gõ tiếp ngay sau khi bấm Lưu nháp thì mất phần vừa gõ

- **Bước:** `/admin/bai-viet/moi` → nhập Tiêu đề, Đường dẫn → **Lưu nháp** → gõ ngay vào Tóm tắt.
- **Thực tế:** trang chuyển sang `/admin/bai-viet/<id>`, ô Tóm tắt trống, trạng thái "Đã lưu nháp", không cảnh báo.
- **Kỳ vọng:** giữ phần đang gõ và báo "Có thay đổi chưa lưu", như khi lưu một mục đã có.
- **Tần suất:** 5/5, kể cả khi không thêm độ trễ mạng.
- **Nguyên nhân (xem code):** lần lưu đầu gọi `router.replace` sang trang sửa (`components/admin/entity-editor.tsx:138`), form dựng lại từ nháp trong DB. Mọi màn nhập liệu dùng chung đoạn này; mới thử ở Bài viết.
- **Bằng chứng:** `pub-go-tiep.png`, `scripts/pub.mjs`, `scripts/re.mjs`.

## D-R2-005 · #247 · S3 · Server không trả lời thì form Lead đứng ở "ĐANG GỬI…"

- **Bước:** điền popup, bấm gửi khi `/api/lead` nhận kết nối nhưng không phản hồi.
- **Thực tế:** sau 90 giây (lúc dừng theo dõi) nút vẫn "ĐANG GỬI…", không báo lỗi, không bấm lại được.
- **Kỳ vọng:** sau một khoảng hợp lý thì báo "Gửi chưa được, vui lòng thử lại."
- **Nguyên nhân (xem code):** `fetch` không đặt thời hạn (`components/site/consult-modal.tsx:72`).
- **Bằng chứng:** `lead-treo-90s.png`.

## D-R2-006 · #248 · S3 · Hết phiên khi đang sửa: mất form hoặc báo sai là lỗi mạng

- **Còn cookie, phiên hết hạn trong DB:** bấm Lưu nháp thì nhảy thẳng sang trang đăng nhập; đăng nhập lại về `/admin/bai-viet/moi` với form trống. Không hỏi trước khi rời.
- **Không còn cookie (vd đã đăng xuất ở tab khác):** form còn nguyên, nhưng báo "Không lưu được. Kiểm tra kết nối mạng rồi thử lại."
- **Kỳ vọng:** giữ nội dung đang sửa và báo phiên đã hết, cần đăng nhập lại.
- **Tần suất:** mỗi nhánh thử 1 lần.
- **Bằng chứng:** `pub-het-phien-con-cookie.png`, `pub-het-phien.png`.
- **Vì sao S3:** phiên dài 7 ngày nên ít gặp.

## D-R2-007 · #249 · S3 · Mất mạng khi "Lưu alt" ảnh: nút kẹt "Đang lưu…"

- **Bước:** mở một ảnh trong Thư viện ảnh → sửa Alt mặc định → ngắt mạng → **Lưu alt** → bật lại mạng.
- **Thực tế:** nút đứng ở "Đang lưu…", không báo lỗi; có mạng lại vẫn không bấm được, phải tải lại trang.
- **Kỳ vọng:** báo lỗi và cho bấm lại.
- **Nguyên nhân (xem code):** lời gọi không bắt lỗi (`components/admin/media-detail.tsx:31`).
- **Tần suất:** thử 1 lần. **Bằng chứng:** `media-alt-mat-mang.png`.

## D-R2-008 · #250 · S4 · Mất phản hồi khi Lưu nháp: bấm lại thì báo xung đột với chính mình

- **Bước:** Lưu nháp, server đã ghi nhưng kết nối đứt trước khi có phản hồi → bấm Lưu nháp lần nữa.
- **Thực tế:** "QA Quản trị vừa lưu bản mới hơn…", dù chỉ có một người sửa. Phải chép nội dung ra rồi tải lại.
- **Kỳ vọng:** nhận ra bản mới hơn là của chính lần lưu trước.
- **Tần suất:** thử 1 lần. **Bằng chứng:** `pub-xung-dot-chinh-minh.png`.

## D-R2-009 · #251 · S4 · Mục bị người khác xoá khi đang sửa: báo sai là "vừa lưu bản mới hơn"

- **Bước:** B mở một nháp và sửa dở → A xoá nháp đó → B bấm Lưu nháp.
- **Thực tế:** "Người khác vừa lưu bản mới hơn… Tải lại để xem"; bấm Tải lại thì ra trang 404 của site.
- **Kỳ vọng:** nói rõ mục đã bị xoá.
- **Tần suất:** thử 1 lần. **Bằng chứng:** `pub-xoa-khi-sua.png`.

## D-R2-010 · #252 · S4 · Rời trang khi đang tải nhiều ảnh: không hỏi, không báo kết quả

- **Tải lại trang giữa chừng:** chọn 4 ảnh, chỉ 1 ảnh vào thư viện, không có câu hỏi hay thông báo.
- **Bấm sang màn khác:** cả 8 ảnh vẫn tải xong, nhưng không có thông báo; ảnh nào lỗi thì người dùng cũng không biết.
- **Kỳ vọng:** hỏi trước khi rời khi còn ảnh đang tải.
- **Tần suất:** mỗi nhánh thử 1 lần. **Bằng chứng:** `scripts/re.mjs`, `scripts/media.mjs`.
