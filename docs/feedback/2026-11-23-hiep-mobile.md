# Góp ý của Hiệp — 23/11/2026 (điện thoại, cột phải, icon)

Nguồn: tin nhắn kèm ảnh chụp của Hiệp ngày 23/11/2026, sau khi xem bản demo trên vercel.
Nhánh: `feedback-hiep-mobile`. Trạng thái: ✅ đã sửa · 🔎 cần Hiệp thử lại trên máy thật.

## Bảng theo dõi

| # | Góp ý | Nguyên nhân | Đã sửa thế nào | File | Trạng thái |
|---|---|---|---|---|---|
| 1 | Điện thoại: bấm vào ô tìm kiếm thì bàn phím bật lên nhưng thanh tìm kiếm không được đẩy lên theo, tưởng mất thanh tìm kiếm | Thanh nổi ở đáy màn hình đặt cố định `bottom: 12px`. Bàn phím ảo chỉ che phần đáy chứ không làm trình duyệt dời phần tử `position: fixed`, nên thanh nằm dưới bàn phím | Đo phần màn hình còn nhìn thấy bằng `window.visualViewport` → khi có bàn phím, thanh được đặt lại `bottom = 12px + chiều cao bàn phím`, tức nằm ngay trên bàn phím. Đang gõ thì thanh không tự ẩn khi cuộn | `lib/visible-viewport.ts` (hàm `keyboardInset`, có test), `components/site/use-visible-viewport.ts`, `components/site/site-search.tsx` | ✅ 🔎 |
| 2 | Khi gõ, danh sách gợi ý tràn màn hình; vuốt lên thì lố sang cuộn cả trang | Chiều cao tối đa của danh sách là `60vh` — tính theo cả màn hình, không trừ phần bàn phím che. Cuộn hết danh sách thì trình duyệt cuộn tiếp cả trang | Chiều cao tối đa của danh sách tính lại theo khoảng trống thật giữa thanh tìm kiếm và mép phần màn hình còn thấy (mở lên trên khi thanh ở đáy, mở xuống khi thanh trong banner; tối thiểu 160px, tối đa 26rem). Thêm `overscroll-behavior: contain`: cuộn hết danh sách thì dừng, không kéo trang | `lib/visible-viewport.ts` (hàm `suggestMaxHeight`, có test), `site-search.tsx`, `app/globals.css` | ✅ 🔎 |
| 3 | Khung chat với AI cũng bị tương tự khi bàn phím bật | Khung chat cao `100dvh` — không co lại khi bàn phím bật, ô nhập bị bàn phím che | Lớp phủ của khung chat đặt theo phần màn hình còn thấy (`top`/`height` lấy từ `visualViewport`), khung chat cao 100% lớp phủ → ô nhập luôn nằm trên bàn phím, phần tin nhắn cuộn bên trong. Áp dụng luôn cho popup "Nhận tư vấn ngay" (đã chốt) | `components/site/chat-modal.tsx`, `components/site/consult-modal.tsx` | ✅ 🔎 |
| 4 | Tiêu đề chat bị rớt chữ "Nguyên"; icon đóng cần giống ảnh đính kèm | Tiêu đề 18px được phép xuống dòng (quy tắc chung `text-wrap: balance` cho heading còn ghi đè class `whitespace-nowrap`); đầu khung và nút đóng chưa theo bản dựng | Làm lại đầu khung theo bản dựng v0.3: avatar tròn nền lime + icon bot tím, tên "Trợ lý Việt Tinh Nguyên" in đậm 16px **luôn một dòng**, nhãn "AI" nền tím nhạt, nút đóng là vòng tròn viền tím + dấu X (xoay khi rê chuột). Màn hẹp ≤ 400px thu nhỏ chữ/khoảng cách để vẫn vừa một dòng — đã đo ở 320, 360, 375, 390, 414px | `chat-modal.tsx`, `app/globals.css` | ✅ |
| 5 | Nhãn ô tìm kiếm rớt một chữ "dưỡng" xuống dòng; nếu rớt thì rớt cả "bồi dưỡng" | Nhãn được phép xuống dòng ở bất kỳ chỗ nào | Bọc "bồi dưỡng" trong `white-space: nowrap` → nếu phải xuống dòng thì cả cụm "bồi dưỡng" xuống cùng nhau. Đã đo ở 320–414px: không còn tách | `site-search.tsx` | ✅ |
| 6 | Headbanner trang chủ bản điện thoại và bản máy tính khác nhau | Ảnh máy tính `public/home/banner-home01-headbanner.jpg` là bản cũ phủ tông tím (ngày 12/9); ảnh điện thoại đã là bản mới tông xanh. Đây là ảnh duy nhất trong `public/` khác với bản dựng v0.3 | Thay bằng ảnh tông xanh của bản dựng v0.3 (trùng khớp từng byte với `html/ban-dung-v0.3/assets/img/banner-home01-headbanner.jpg`) | `public/home/banner-home01-headbanner.jpg` | ✅ |
| 7 | Blog (máy tính): cột phải nên đứng yên và có thanh cuộn riêng | Cột "Ưu đãi hot" ghim kiểu "2 chiều" theo bản dựng chốt 24/10: cột cao hơn màn hình thì trôi theo trang rồi ghim ở mép dưới | Bỏ kiểu ghim 2 chiều (xoá đoạn JS tính `top`). Cột đứng yên cách đỉnh 110px (dưới thanh tìm kiếm nổi), cao tối đa bằng phần màn hình còn lại, **cuộn riêng**; thanh cuộn mảnh, chỉ hiện khi rê chuột; cuộn hết cột thì trang cuộn tiếp (đã chốt). Áp dụng cho cả Blog và Bài viết | `components/site/blog-cards.tsx`, `app/globals.css` | ✅ |
| 8 | Lớp học thực tế (máy tính): cột phải cũng tương tự | Như #7 | Như #7, cho cột giới thiệu của trang Lớp học thực tế | `components/site/class-aside.tsx`, `app/globals.css` | ✅ |
| 9 | Trang Giới thiệu: icon LinkedIn, Website, Instagram bị lỗi | Icon trắng đặt trên nền tròn tím cùng cỡ 36px: icon dạng vuông (LinkedIn, Instagram) lệch khỏi vòng tròn; icon Website là hình đen nên chìm trên nền tím | Theo bản dựng v0.3: bỏ nền tròn, tô icon màu tím, 36px, cách nhau 14px. Giữ đủ 5 icon như footer các trang khác (đã chốt) | `app/globals.css` | ✅ |

## Đã kiểm tra

- `pnpm test` (133 test, gồm 8 test mới cho phần màn hình còn thấy), `pnpm lint`, `pnpm build`.
- Chrome headless giả lập điện thoại 375×812, **giả lập bàn phím che 330px đáy** (thay `window.visualViewport`):
  thanh tìm kiếm nằm cách mép trên bàn phím 12px; danh sách gợi ý nằm gọn phía trên thanh và cuộn bên trong;
  khung chat và popup tư vấn co lại vừa phần màn hình còn thấy, ô nhập không bị che.
- Máy tính 1440×900: cột phải Blog / Bài viết / Lớp học thực tế đứng yên ở 110px, cao 766px, cuộn riêng.

## Chưa kiểm được

- **Bàn phím thật** trên Android/iOS (#1–3): máy giả lập không bật được bàn phím ảo, chỉ giả lập được phần
  màn hình bị che. Nhờ Hiệp thử lại trên điện thoại đã dùng lúc báo lỗi.
