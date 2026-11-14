# Feedback v1 — Website Việt Tinh Nguyên

> Nguồn: `VTN-Feedback-v1.html` (Quảng Thanh Hiệp, 25/10/2026). Chuẩn duy nhất là **bản dựng HTML v0.3**, lưu tại `html/ban-dung-v0.3/` (mở `index.html`; bấm "Mã section" để thấy mã khối; ảnh ở `assets/img/`).
> File này là bản trích chữ: mỗi khối có danh sách Sửa / Bỏ / Thêm và bảng thông số (kích thước · màu · chữ · bo/bóng · rê chuột · bấm). Ảnh chụp so sánh không được trích — xem bản dựng.
> Các quyết định domain khi áp feedback vào repo: `CONTEXT.md`, `docs/adr/0006-*`, `docs/adr/0007-*`.

**Đã chốt (thay cho mục "Cần anh chốt" trong file gốc):** COURSE-03 bỏ thanh Trường và thanh Khoá · 3 form ghi chung một sheet Lead · trang Giới thiệu không có menu/chân trang chung · có màn gửi lỗi (giữ dữ liệu, nút trở lại, "Gửi chưa được, vui lòng thử lại.") · tiêu đề khoá & bài viết dùng Bold · lượt xem và đánh giá sao **tạm ẩn**.

Quy tắc chung (áp dụng mọi trang)
Khoảng cách giữa các khối
Đo từ nội dung CUỐI của khối trên tới nội dung ĐẦU của khối dưới, mọi khối cách đều: Website 120px · Tablet 90px · Điện thoại 70px (Trang chủ) và 48px (các trang con). Khối đầu tiên dưới thanh tìm kiếm cách mép dưới thanh 120px (điện thoại 48px). Web dev hiện cách không đều: 116–316px (vd Trang chủ: Ưu đãi hot → Banner nghề nghiệp 316px; Số liệu → Quy trình 300px).
Cỡ chữ tiêu đề khối
Tiêu đề khối (“Đối tác uy tín”, “Hôm nay có gì mới?”…): 50px website · 40px tablet · 32px điện thoại · Roboto Black · tím #5246f2. Web dev đang 36px / 31px / 24px.
Mốc màn hình
Bản dựng đổi bố cục ở các mốc: 600px · 767px (ảnh banner điện thoại) · 860px (điện thoại) · 1240px (tablet ngang).
Màu & chữ
Nền trang #f0efff · chữ #333333 · tím #5246f2 · xanh chuối #c6e217 · đỏ #f24535 · font Roboto. Nội dung 18px · chú thích 13px · tiêu đề khoá/form 25px.
Hiệu ứng chung
Nút: rê chuột nâng 2px, tối 8%, bóng tím nhẹ 150ms · Thẻ bài/ưu đãi: nâng 6–8px, bóng đậm hơn, tiêu đề chuyển tím, mũi tên dịch phải 4px 200–250ms · Khối hiện dần + trượt lên 24px 600ms khi cuộn tới · Ô nhập khi bấm vào: viền #c6e217 3px; lỗi: viền #f24535 + dòng nhắc · Tắt hiệu ứng khi máy bật “giảm chuyển động”.
Ngắt dòng tiếng Việt
Không tách từ ghép (“học tập”, “lưu trữ”) · cụm “khóa bồi dưỡng”, “Khóa 29”, “Việt Tinh Nguyên” không tách · không để 1 từ đơn ở dòng cuối · dấu “–” nằm cuối dòng trên. Tiêu đề cân dòng.
Ảnh banner điện thoại
Mọi banner đầu trang trên điện thoại (≤767px) dùng ẢNH RIÊNG cho điện thoại (tên file bannermobile-…), không cắt từ ảnh ngang.
Đầu trang & chân trang (mọi trang)
Menu · thanh tìm kiếm · chân trang · popup
NAV
MenuXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1ThêmThêm mục “Lớp học thực tế” giữa Blog và Liên hệ (6 mục). Màn 861–1180px: chữ menu 16px để 6 mục vẫn 1 hàng.
2SửaĐiện thoại: thanh menu cao 84px (web dev đang 140px như website).
3SửaĐiện thoại: bấm ☰ mở menu trượt từ phải, có nền tối phía sau, khoá cuộn trang.
Thông số bản dựng · 5 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Thanh menu (nền) | 1440×140
ĐT 390×84 | nền #f0efff · chữ #333333
ĐT nền #f0efff | 18px Regular · dòng 1.20
ĐT — |  | chữ nền trong suốt → #c6e217 | —
 | Logo | 175×32 |  |  |  | — | Đi tới Trang chủ  [index.html]
 | Mục menu (thường) | 123×44
ĐT ẩn | chữ #333333 | 18px Bold · dòng 1.20 | bo 22px · đệm 0px 24px | nền trong suốt → #c6e217 150ms | Đi tới trang Khoá học  [khoa-hoc.html]
 | Mục menu (đang xem) | 129×44
ĐT ẩn | nền #c6e217 · chữ #333333 | 18px Bold · dòng 1.20 | bo 22px · đệm 0px 24px | — | Đi tới Trang chủ  [index.html] — Trang đang xem: chữ tím, không đổi khi rê
 | Nút ☰ (điện thoại) | Web ẩn
ĐT 44×44 |  |  | ĐT bo 12px | — | Mở menu trượt từ phải, nền tối phía sau, khoá cuộn trang (xem MENU-MOBILE)
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
HOME-01 · HOME-02
Banner đầu trang + thanh tìm kiếmXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaBanner giữ đúng tỉ lệ ảnh 1920×720 ở website/tablet (1440px → cao 540px) — web dev đang cố định 702px nên ảnh bị cắt khác nhau theo màn.
2SửaĐiện thoại: khung vuông 1:1 dùng ảnh điện thoại riêng (bannermobile-home01-headbanner.jpg) — web dev đang cắt ảnh ngang thành 375×420.
3SửaThanh tìm kiếm 756×73px · bo góc 24px (không bo tròn hẳn) · chữ 17px · icon 23px · nằm giữa mép dưới banner. Điện thoại: 2 dòng (chữ “Tôi muốn tìm hiểu thêm…” trên, ô nhập dưới), ô nhập 16px.
4ThêmChấm chuyển banner: 12px, cách 10px, chấm đang xem dài 28px; mũi tên trái/phải; tự chuyển 5s, trượt 700ms, dừng khi rê chuột; vuốt được. Chỉ 1 banner thì ẩn chấm & mũi tên.
5SửaCuộn qua: website → thanh tìm kiếm nổi ở đầu trang (trượt xuống + hiện dần). Điện thoại → dính đáy màn hình, cuộn xuống thì ẩn, cuộn lên thì hiện.
6ThêmGõ ≥2 ký tự → danh sách gợi ý 3 nhóm: Khoá học (tối đa 5, chỉ theo tên khoá) · Bài viết & lớp học (tối đa 3) · Hỏi trợ lý. Enter với nội dung không có trong danh sách → mở popup trợ lý AI. Xem ảnh “Gợi ý tìm kiếm” ở cuối phần này.
Thông số bản dựng · 9 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Banner | 1440×540
ĐT 390×390 | nền #3f37c9 |  |  | mũi tên hiện ra | —
 | Ảnh banner | 1440×540
ĐT 390×390 |  |  |  | — | —
 | Mũi tên chuyển banner | 52×52
ĐT 36×36 | nền trắng 85% |  | bo tròn · bóng 0 6px 18px rgb(33,30,70) 25% | nền trắng 85% → #c6e217 · phóng to ×1.08 · hiện ra 200ms/150ms | Sang banner kế/trước, trượt 700ms; chỉ hiện khi rê chuột vào banner
 | Chấm (đang xem) | 34×14 | nền #c6e217 |  | bo 6px | — | Banner đang hiện: chấm dài 28px
 | Chấm (thường) | 12×12 | nền trắng 60% |  | bo 6px | — | Nhảy tới banner tương ứng
 | Thanh tìm kiếm | 756×73
ĐT 342×95 | nền #c6e217 · chữ #333333 | 18px Regular · dòng 1.20 | bo 24px · đệm 0px 35px 0px 46px
ĐT bo 20px · đệm 14px 18px | — | —
 | Chữ “Tôi muốn tìm hiểu thêm…” | 325×20
ĐT 306×19 | chữ #333333 | 17px Bold · dòng 1.20
ĐT 16px Bold · dòng 1.20 |  | — | —
 | Ô nhập | 304×22
ĐT 275×21 |  |  | đệm 1px 2px | — | Gõ ≥2 ký tự → gợi ý 3 nhóm (xem SEARCH); chọn 1 khoá → trang Khoá học chọn sẵn khoá; Enter với nội dung không có trong gợi ý → popup trợ lý AI
 | Nút kính lúp | 23×23 |  |  |  | phóng to ×1.15 150ms | Như phím Enter ở ô nhập
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
FOOTER
Chân trangXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaCột 2 đổi thành “Khoá học nổi bật”: CDNN Giáo viên · NVSP các cấp · Văn thư lưu trữ · Tiếng anh (A1 - B2) · Tin học · Kế toán. Các link trang (Giới thiệu, Khóa học, Blog, Lớp học thực tế, Liên hệ) chuyển sang cột 1 dưới “Về chúng tôi”, trên 4 icon mạng xã hội.
2SửaĐịa chỉ: Block B - Tầng 16, Luxcity 528 Huỳnh Tấn Phát, Phường Tân Thuận, TP. Hồ Chí Minh. Email đúng tên miền: hotro247@viettinhnguyen.com và doitac.ctv@viettinhnguyen.com (web dev đang thiếu chữ “t”: vietinhnguyen).
3SửaNút “NHẬN TƯ VẤN NGAY” nền đỏ #f24535 (web dev đang xanh chuối).
4SửaDải dưới: Công ty TNHH Giáo dục Việt Tinh Nguyên · Mã số thuế: 0318813550 · Trụ sở chính: 243/4/25 Hoàng Diệu, Phường Khánh Hội, TP. Hồ Chí Minh · Tên thương hiệu · © Copyright Việt Tinh Nguyên 2026 · mục “Thông tin doanh nghiệp”. Giữ 2 link Chính sách bảo mật / Điều khoản sử dụng.
5SửaĐiện thoại: chân trang gọn — link dạng lưới, 2 cột liên hệ bấm để mở/thu, nút ở cuối (web dev đang xếp dài 1.086px).
Thông số bản dựng · 8 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Chân trang (tầng trên) | 1440×488
ĐT 390×647 | nền #5246f2 · chữ trắng #fff | 18px Regular · dòng 1.20 | đệm 86px 0px
ĐT đệm 40px 0px 32px | — | —
 | Tiêu đề cột | 224×22
ĐT 358×19 | chữ trắng #fff | 18px Bold · dòng 1.20
ĐT 16px Bold · dòng 1.20 |  | — | —
 | Link trong cột | 75×22
ĐT 63×18 | chữ trắng #fff | 18px Regular · dòng 1.20
ĐT 15px Regular · dòng 1.20 |  | chữ trắng #fff → #c6e217 150ms | Đi tới trang Giới thiệu  [gioi-thieu.html]
 | Icon mạng xã hội | 26×26 |  |  | bo tròn | chữ trắng #fff → #c6e217 · nâng 3px 150ms | Link trang mạng xã hội của VTN (chờ VTN gửi link) — mở tab mới
 | Đoạn mời tư vấn | 340×86
ĐT 322×57 | chữ trắng #fff | 18px Regular · dòng 1.20
ĐT 14px Regular · dòng 1.35 |  | — | —
 | Nút NHẬN TƯ VẤN NGAY | 211×50
ĐT 322×50 | nền #f24535 · chữ trắng #fff | 18px Black · dòng 1.20 | bo 26px · đệm 0px 20px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Mở popup “Nhận tư vấn ngay” (ô Khoá để trống)
 | Dải dưới (pháp lý) | 1440×275
ĐT 390×104 | nền #333333 · chữ trắng #fff | 18px Regular · dòng 1.20
ĐT 12.5px Regular · dòng 1.35 | đệm 56px 0px
ĐT đệm 22px 0px | — | —
 | Chữ dải dưới | 600×163
ĐT 358×60 | chữ trắng #fff | 18px Regular · dòng 1.20
ĐT 12.5px Regular · dòng 1.35 |  | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
Trang chủ
Trang chủ
HOME-03
Đối tác uy tínXem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaTiêu đề 50px (quy tắc chung), cách mép dưới thanh tìm kiếm 120px (điện thoại 48px).
2SửaDải logo cao 432px (website) · 220px (điện thoại — web dev vẫn 432px). Chạy ngang 60s/vòng, dừng khi rê chuột.
Thông số bản dựng · 3 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1440×58
ĐT 390×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Dải logo | 1440×432
ĐT 390×220 |  |  |  | — | Chạy ngang liên tục 60s/vòng, rê chuột thì dừng
 | Ảnh dải logo | 2904×432
ĐT 1479×220 |  |  |  | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
HOME-04
Khám phá các khoá họcXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ thanh chọn trường (Đại học Nhân văn Hồ Chí Minh…) trong thẻ tím.
2SửaCột danh mục trái: khung viền tím #5246f2 3px bo tròn, chữ canh giữa, không tô nền ô — rê chuột chữ #c6e217, đang chọn chữ #5246f2; mũi tên ↑↓ mờ đi khi hết danh sách.
3SửaThẻ tím cao 662px · ảnh 330×495 (2:3) · tên khoá 25px Black trắng · có thêm “Đối tượng học” và “Chứng chỉ”.
4SửaĐồng hồ: bỏ 4 ô đỏ “CÒN LẠI 00”. Dùng 1 dòng “Thời gian đăng ký còn lại” + “5 ngày 04:59:55” chạy thật, ngăn với nút bằng vạch dọc; cụm chữ này luôn 1 dòng.
5SửaĐiện thoại (≤600px): ảnh trong thẻ, cách đều 24px trên–trái–phải, khung 4:5; nút + đồng hồ đủ chỗ thì 1 hàng, thiếu chỗ mỗi khối 1 hàng kéo ngang; danh mục dùng mũi tên trái–phải.
Thông số bản dựng · 12 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1200×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Mô tả dưới tiêu đề | 1200×49
ĐT 358×97 | chữ #333333 | 18px Regular · dòng 1.35 |  | — | —
 | Khung danh mục trái | 182×662
ĐT 358×99 | nền #f0efff · chữ #333333 · viền 3px #5246f2 | 18px Regular · dòng 1.20 | bo 40px · đệm 14px 0px
ĐT bo 24px · đệm 6px | chữ chữ #333333 → #c6e217 | —
 | Mục danh mục (thường) | 176×110
ĐT 152×81 | chữ #333333 | 18px Bold · dòng 1.20 | đệm 0px 8px
ĐT đệm 0px 6px | chữ chữ #333333 → #c6e217 150ms | Chọn danh mục → thẻ tím đổi sang khoá của danh mục đó
 | Mục danh mục (đang chọn) | 176×110
ĐT 95×81 | chữ #333333 | 18px Bold · dòng 1.20 | đệm 0px 8px
ĐT đệm 0px 6px | — | —
 | Mũi tên danh mục | 44×44
ĐT 36×36 |  |  | bo tròn | nền trong suốt → #c6e217 150ms | Cuộn danh mục lên/xuống; mờ đi khi hết danh sách
 | Thẻ khoá học (tím) | 997×662
ĐT 358×1149 | nền #5246f2 · chữ trắng #fff | 18px Regular · dòng 1.20 | bo 40px · đệm 70px 72px 70px 67px
ĐT bo 28px · đệm 24px 24px 32px | — | —
 | Tên khoá | 502×30
ĐT 310×60 | chữ trắng #fff | 25px Black · dòng 1.20 |  | chữ gạch chân | —
 | Thông tin khoá | 502×382
ĐT 310×452 | chữ trắng #fff | 18px Regular · dòng 1.20 | đệm 0px 8px 0px 0px | — | —
 | Ảnh khoá | 330×495
ĐT 310×380 |  |  |  | — | —
 | Nút NHẬN TƯ VẤN NGAY | 211×50
ĐT 310×50 | nền #c6e217 · chữ #333333 | 18px Black · dòng 1.20 | bo 26px · đệm 0px 20px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Mở popup “Nhận tư vấn ngay”, ô Khoá điền sẵn “Nghiệp vụ Văn thư – Lưu trữ (Khóa 29)”
 | Đồng hồ “Thời gian đăng ký còn lại” | 215×58
ĐT 310×58 | chữ trắng #fff | 18px Regular · dòng 1.60 | đệm 0px 0px 0px 14px | — | Đếm lùi thật tới hạn đăng ký của khoá, cập nhật mỗi giây
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
HOME-05
Hôm nay có gì mới?Xem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ dòng mô tả dưới tiêu đề.
2SửaTab Mới nhất / Sự kiện / Ưu đãi / Tin tức: chữ thường, không nền — tab đang chọn chữ tím + gạch chân 3px.
3SửaThẻ: ngày + tag xuống CUỐI thẻ (ngày trái, tag tím phải); mô tả 5 dòng 18px; tiêu đề 2 dòng Black. Rê chuột thẻ nâng 8px 250ms.
4SửaBấm thẻ → mở popup đọc bài ngay tại Trang chủ (xem ảnh “Popup bài viết”). Bỏ nút “Đọc nhanh”.
5SửaĐiện thoại: thành slider 1 thẻ/lượt (màn 601–860px: 2 thẻ), có mũi tên + chấm + vuốt — web dev đang xếp dọc 6 thẻ.
Thông số bản dựng · 10 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1200×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Tab (thường) | 65×37 | chữ #333333 | 18px Bold · dòng 1.20 | đệm 6px 2px | chữ #333333 → #5246f2 150ms | Lọc thẻ theo chuyên mục (Mới nhất / Sự kiện / Ưu đãi / Tin tức)
 | Tab (đang chọn) | 75×37 | chữ #5246f2 | 18px Bold · dòng 1.20 | đệm 6px 2px | — | —
 | Thẻ bài | 384×512
ĐT 358×453 | nền #c6e217 · chữ #333333 | 18px Regular · dòng 1.20 | bo 18px · bóng 0 4px 14px xám #333 14% | nâng 8px · bóng → 0 0px 0px 1px tím 6% + 0 12px 36px xám #333 16% + 0 2px 10px xám #333 8% 250ms | Mở popup đọc bài (xem POPUP-BLOG), không chuyển trang
 | Ảnh thẻ | 384×256
ĐT 358×239 | nền #333333 |  |  | — | —
 | Tiêu đề thẻ | 304×43
ĐT 310×41 | chữ #333333 | 18px Black · dòng 1.20
ĐT 17px Black · dòng 1.20 |  | — | —
 | Mô tả thẻ | 304×108
ĐT 310×77 | chữ #333333 | 18px Regular · dòng 1.20
ĐT 16px Regular · dòng 1.20 |  | — | —
 | Ngày | 52×16 | chữ #333333 | 13px Regular · dòng 1.20 |  | — | —
 | Tag chuyên mục | 62×26 | nền #5246f2 · chữ trắng #fff | 13px Regular · dòng 1.20 | bo 4px · đệm 0px 10px | — | —
 | Nút Xem thêm | 151×50 | nền #5246f2 · chữ trắng #fff | 18px Black · dòng 1.20 | bo 26px · đệm 0px 34px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Đi tới trang Blog  [blog.html]
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
HOME-06
Ưu đãi hot, đăng ký ngay!Xem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ dòng mô tả dưới tiêu đề.
2SửaThẻ vuông 1:1 rộng 384px (3 thẻ kín khung 1200px), ảnh 3:2, tiêu đề 18px Black. Bấm thẻ → popup bài ưu đãi.
3SửaĐiện thoại: slider 1 thẻ/lượt như HOME-05 (web dev đang xếp dọc).
Thông số bản dựng · 5 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1200×58
ĐT 358×74 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Thẻ ưu đãi | 384×384
ĐT 358×358 | nền #5246f2 · chữ trắng #fff | 18px Regular · dòng 1.20 | bo 18px · bóng 0 4px 14px xám #333 14% | nâng 6px · bóng → 0 14px 30px tím 35% · mũi tên dịch phải 4px 200ms | Mở popup đọc bài (xem POPUP-BLOG)
 | Ảnh thẻ | 384×256
ĐT 358×239 | nền #333333 |  |  | — | —
 | Tiêu đề thẻ | 328×43
ĐT 320×38 | chữ trắng #fff | 18px Black · dòng 1.20
ĐT 16px Black · dòng 1.20 |  | — | —
 | Nút mũi tên | 30×30 |  |  |  | dịch phải 4px 150ms | Như bấm thẻ
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
HOME-07
Banner nghề nghiệpXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaCÁCH LÀM KHÁC NHAU — web dev đang dùng 1 ẢNH THIẾT KẾ SẴN (banner-home07-infobanner.jpg): mảng xanh lá và chữ “Đừng để thiếu chứng chỉ / Chậm lộ trình nghề nghiệp” đều nằm trong ảnh. Bản dựng tách 3 lớp: (a) ảnh nền chỉ có người & phòng học, không chữ (banner-home07-bg.jpg 1920×384; điện thoại banner-home07-bg-mobile.jpg 1080×1080); (b) mảng xanh lá #c6e217 do CODE VẼ (hình vector) đè lên ảnh — website/tablet là khối tròn bên trái phủ tới ≈1070/1920 bề ngang; (c) chữ là CHỮ THẬT trên web (Google đọc được, sửa trên CMS không cần thiết kế lại ảnh): nhãn nền tím chữ trắng + tiêu đề 2 dòng chữ đen Black.
2SửaVị trí & cỡ chữ (bản dựng): khối chữ nằm trong vùng an toàn x 360–1000 của khung 1920 (cách trái 18,75%, rộng 33,33% bề ngang banner), canh giữa theo chiều dọc. Nhãn = 1,85% bề ngang banner, tiêu đề = 5% (ở 1440px: nhãn ≈27px, tiêu đề ≈72px); chữ co giãn theo bề ngang banner nên giữ đúng tỉ lệ ở mọi màn. Chữ dài/cỡ lớn tự thu nhỏ để không chạm mép mảng xanh (cách mép ≥3%, cách đáy ≥5%, cách 2 bên ≥7%). File khung vùng chữ: Source\HOME07\…-safezone.png.
3SửaĐiện thoại: khung vuông 1:1, ảnh nền điện thoại riêng; mảng xanh lá là VÒM CONG do code vẽ ở nửa dưới (từ ≈54% chiều cao xuống đáy); chữ canh giữa trên vòm, cách đáy 5%; nhãn 4,25% bề ngang, tiêu đề 10,3%. Web dev đang cắt ảnh ngang có chữ sẵn → chữ bị nhỏ/cắt.
4ThêmCMS cho banner có 2 chế độ: “Hình + chữ” (MẶC ĐỊNH) — nhập Nhãn, Tiêu đề (≤2 dòng), Cỡ nhãn %, Cỡ tiêu đề % (70–140%), Link + 2 ảnh nền (website 1920×384, điện thoại 1080×1080); mảng xanh lá luôn do code vẽ nên mọi banner cùng hình dạng. “Chỉ hình” — dùng khi muốn đăng ảnh đã thiết kế sẵn chữ (như ảnh web dev đang dùng): hình website 1920×384 + hình điện thoại 1080×1080, bắt buộc nhập Alt, Link. Bản dựng có nút “Banner HOME-07” ở góc màn hình để thử 2 chế độ & cỡ chữ.
5SửaBanner tràn hết bề ngang, tỉ lệ 5:1 (1440px → cao 288px), không đặt trong khối có khoảng trống trên dưới như web dev. Rê chuột: ảnh nền phóng nhẹ 1.02. Bấm banner → trang Khoá học.
Thông số bản dựng · 4 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Banner | 1440×288
ĐT 390×390 | nền #c6e217 · chữ #333333 | 18px Regular · dòng 1.20 |  | icon/ảnh phóng to ×1.02 | Đi tới trang Khoá học  [khoa-hoc.html]
 | Mảng xanh lá (vector) | 1440×288
ĐT ẩn |  |  |  | — | Đi tới trang Khoá học  [khoa-hoc.html]
 | Nhãn | 357×61
ĐT 206×33 | nền #5246f2 · chữ trắng #fff | 26.64px Bold · dòng 1.20
ĐT 15.5805px Bold · dòng 1.20 | bo 18.648px · đệm 14.652px 31.968px
ĐT bo 10.9064px · bóng 0 0px 0px 0.975px trắng 35% · đệm 7.01122px 17.1385px | — | Đi tới trang Khoá học  [khoa-hoc.html]
 | Tiêu đề | 424×150
ĐT 222×78 | chữ #333333 | 72px Black · dòng 1.04
ĐT 37.7598px Black · dòng 1.03 |  | — | Đi tới trang Khoá học  [khoa-hoc.html]
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
HOME-08
Số liệu + “Lớp học gần đây” (mới)Xem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaIcon cao 105px · số 112px (tablet 86 · điện thoại 69) · chữ dưới số 23px, không dài hơn số. Số đếm từ 0 trong 1,2s khi cuộn tới.
2SửaĐiện thoại: hiện 1 số liệu/lần, mờ dần chuyển sang số kế + 3 chấm (web dev đang xếp dọc 3 số).
3ThêmThêm dải “Lớp học gần đây” dưới 3 số liệu: trái = tiêu đề 50px + mô tả + nút “XEM LỚP HỌC THỰC TẾ” → trang Lớp học thực tế; phải = slider 4 bài mới nhất của trang Lớp học thực tế.
4ThêmWebsite: hiện đủ 4 ảnh 1 hàng, đứng yên (cột chữ 260px). Tablet (601–1240px): slider 2 ảnh/lượt, giữ chữ trái · ảnh phải; cột ảnh tự co theo bề ngang màn để cột chữ luôn ≥ 280px (861–1240px) / ≥ 220px (601–860px) — nút “XEM LỚP HỌC THỰC TẾ” rộng bằng cột chữ, không bao giờ đè lên ảnh. Điện thoại: 1 ảnh 72% màn canh giữa, thấy 1 phần ảnh trước & sau (slider). Khung 3:4 bo 18px, nhãn “loại · ngày” + “khoá · K”. Slider (tablet/điện thoại): vòng lặp vô tận, tự chuyển 5s, mũi tên + chấm + vuốt; bấm ảnh → trang bài.
Thông số bản dựng · 9 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1200×58
ĐT 358×74 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Icon số liệu | 105×105 |  |  |  | — | —
 | Con số | 384×112
ĐT 358×69 | chữ #333333 | 112px Black · dòng 1.00
ĐT 69px Black · dòng 1.00 |  | — | —
 | Chữ dưới số | 384×28
ĐT 358×17 | chữ #333333 | 22.96px Bold · dòng 1.20
ĐT 14.145px Bold · dòng 1.20 |  | — | —
 | Tiêu đề “Lớp học gần đây” | 260×115
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Mô tả | 260×48
ĐT 358×45 | chữ #333333 | 16px Regular · dòng 1.50
ĐT 15px Regular · dòng 1.50 |  | — | —
 | Nút XEM LỚP HỌC THỰC TẾ | 264×50
ĐT 358×44 | nền #5246f2 · chữ trắng #fff | 18px Black · dòng 1.20
ĐT 14px Black · dòng 1.20 | bo 26px · đệm 0px 34px
ĐT bo 26px · đệm 0px 12px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Đi tới trang Lớp học thực tế  [lop-hoc-thuc-te.html]
 | Ảnh lớp học | 215×287
ĐT 281×374 | chữ trắng #fff | 18px Regular · dòng 1.20 | bo 18px · bóng 0 4px 14px xám #333 14% | icon/ảnh phóng to ×1.05 | Đi tới trang Lớp học thực tế — mở bài “be-giang-van-thu-luu-tru-k29-tphcm-10-2026”  [lop-hoc-thuc-te.html?p=be-giang-van-thu-luu-tru-k29-tphcm-10-2026]
 | Nhãn ảnh (loại · ngày) | 187×16
ĐT 253×16 | chữ #c6e217 | 12px Bold · dòng 1.35 |  | — | Đi tới trang Lớp học thực tế — mở bài “be-giang-van-thu-luu-tru-k29-tphcm-10-2026”  [lop-hoc-thuc-te.html?p=be-giang-van-thu-luu-tru-k29-tphcm-10-2026]
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
HOME-09
Đăng ký dễ dàng, học tập an tâmXem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaThẻ 432×648 (web dev 588×882) cách 30px; website 2 thẻ giữa + lộ 1 phần thẻ 2 bên; vòng lặp vô tận.
2Sửa8 chấm (1 chấm = 1 bước, web dev đang 3 chấm) · chấm 12px cách 10px, đang chọn dài 28px · ở bước 01 ẩn nút lùi.
3ThêmRê chuột 1 thẻ: dừng tự chuyển, thẻ to 1.06 + sáng hơn + bóng dưới, các thẻ khác tối nhẹ (300ms).
4SửaTablet ngang: thẻ 38% bề ngang (tối đa 432px) · 601–860px: 44% (tối đa 360px) · điện thoại: 72% + lộ 2 bên.
Thông số bản dựng · 5 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1248×58
ĐT 390×74 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 | đệm 0px 24px
ĐT đệm 0px 16px | — | —
 | Thẻ bước | 432×648
ĐT 281×421 |  |  | bo 29px | — | —
 | Nút mũi tên | 52×52
ĐT 40×40 | nền trắng 85% |  | bo tròn · bóng 0 6px 18px rgb(33,30,70) 25% | nền trắng 85% → #c6e217 · phóng to ×1.08 · hiện ra 200ms/150ms | Trượt 1 thẻ; đang ở bước 01 thì ẩn nút lùi
 | Chấm (đang chọn) | 28×12 | nền #5246f2 |  | bo 6px | — | —
 | Chấm (thường) | 12×12 | nền #c9c5f9 |  | bo 6px | phóng to ×1.15 150ms/200ms | Nhảy tới thẻ tương ứng
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
Khoá học
Trang Khoá học
COURSE-01
Banner + thanh tìm kiếmXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaGiống HOME-01/02: tỉ lệ 1920×720, điện thoại ảnh vuông riêng (bannermobile-course01-headbanner.jpg); thanh tìm kiếm 756×73 bo 24px.
Thông số bản dựng · 2 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Banner | 1440×540
ĐT 390×390 | nền #3f37c9 |  |  | — | —
 | Thanh tìm kiếm | 756×73
ĐT 342×95 | nền #c6e217 · chữ #333333 | 18px Regular · dòng 1.20 | bo 24px · đệm 0px 35px 0px 46px
ĐT bo 20px · đệm 14px 18px | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
COURSE-03
Danh mục khoá họcXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaTiêu đề “Danh mục khoá học” 50px canh GIỮA (web dev 25px canh trái), cách thanh tìm kiếm 120px.
2Sửa1 thanh 1200×180 nền TÍM #5246f2 bo 40px (web dev nền xanh chuối). Mục chữ trắng, không ô trắng — rê chuột & đang chọn: chữ #c6e217. Mũi tên trái/phải trắng.
3BỏBỏ thanh chọn Trường (Đại học Nhân văn…) và thanh chọn Khoá K34–K39.
4SửaBấm danh mục → đổi nội dung COURSE-04 + tự điền khoá vào form. Danh mục chưa có khoá → thông báo + nút tư vấn.
Thông số bản dựng · 5 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1200×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Thanh danh mục | 1200×180
ĐT 358×96 | nền #5246f2 · chữ trắng #fff | 18px Regular · dòng 1.20 | bo 40px · đệm 0px 22px
ĐT bo 24px · đệm 10px | — | —
 | Mục (thường) | 120×92
ĐT 120×76 | chữ trắng #fff | 18px Bold · dòng 1.20
ĐT 16px Bold · dòng 1.20 | đệm 0px 22px
ĐT đệm 0px 18px | chữ chữ trắng #fff → #c6e217 | Chọn danh mục → đổi khoá chi tiết bên dưới, đổi địa chỉ trang thành ?cat=<danh mục> (không tải lại trang)
 | Mục (đang chọn) | 120×92
ĐT 120×76 | chữ trắng #fff | 18px Bold · dòng 1.20
ĐT 16px Bold · dòng 1.20 | đệm 0px 22px
ĐT đệm 0px 18px | — | —
 | Mũi tên | 40×40 |  |  | bo tròn | nền trong suốt → trắng 18% 150ms | Cuộn thanh danh mục sang trái/phải
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
COURSE-04 · COURSE-05
Chi tiết khoá học + formXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaẢnh khoá rộng hết khung 1200×400 (3:1) nằm TRÊN cả 2 cột (web dev ảnh nhỏ trong cột trái). Danh mục → ảnh cách 60px.
2SửaTên khoá 25px chữ đậm Bold, có thêm dòng “Số buổi học”.
3Sửa2 nhãn “Thông tin khoá học” / “Chương trình giảng dạy” có mũi tên ⌄, bấm để thu/mở (400ms). Nội dung không đặt trong khung trắng.
4BỏForm bỏ các trường: Dân tộc · Giới tính · Ngày tháng năm sinh · Căn cước công dân · Ngày cấp · Email · Khoá học quan tâm.
5SửaForm chỉ còn Họ tên + Số điện thoại. Lời dẫn “Để lại số điện thoại, tư vấn viên gọi lại cho bạn sớm nhất (trong giờ hành chính)”, nhãn “Khoá: <tên khoá đang xem>” tự gắn, nút “GỌI LẠI CHO TÔI”. Ô nhập trong suốt viền trắng. Form ghim khi cuộn (website).
6ThêmGửi xong: dấu tick + “Đã nhận! Việt Tinh Nguyên sẽ gọi bạn sớm.” · điện thoại tự mở Zalo 0382602840 sau ~1,2s · máy tính hiện nút “MỞ ZALO TƯ VẤN” + “Gửi số khác”.
7Sửa“Tìm hiểu thêm” (chữ 18 + icon 28) và nút “NHẬN TƯ VẤN NGAY” nằm cuối cột nội dung; “Tìm hiểu thêm” mở phần mô tả dài và đổi thành “Thu gọn” (không nhảy xuống khoá liên quan). Điện thoại: “Tìm hiểu thêm” trên, nút kéo ngang bên dưới.
Thông số bản dựng · 14 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Ảnh khoá | 1200×400
ĐT 358×179 |  |  |  | — | —
 | Tên khoá | 590×90
ĐT 358×90 | chữ #333333 | 25px Bold · dòng 1.20 |  | — | —
 | Thông tin (giảng viên, số buổi…) | 590×130
ĐT 358×146 | chữ #333333 | 18px Regular · dòng 1.20 |  | — | —
 | Nhãn thu/mở | 217×50
ĐT 358×50 | nền #f0efff · chữ #333333 · viền 2px #5246f2 | 18px Bold · dòng 1.20 | bo 16px · đệm 0px 18px | nền #f0efff → trắng #fff 150ms | Thu/mở phần nội dung bên dưới, 400ms; mũi tên ⌄ xoay
 | Nội dung | 590×279
ĐT 358×344 | chữ #333333 | 18px Regular · dòng 1.20 |  | — | —
 | Link “Tìm hiểu thêm” | 159×28 | chữ #5246f2 | 18px Bold · dòng 1.20 |  | chữ #5246f2 → #333333 150ms | Mở phần mô tả dài, chữ đổi thành “Thu gọn”, icon xoay 180°; không nhảy trang
 | Nút NHẬN TƯ VẤN NGAY | 211×50
ĐT 358×50 | nền #5246f2 · chữ trắng #fff | 18px Black · dòng 1.20 | bo 26px · đệm 0px 20px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Mở popup “Nhận tư vấn ngay”, ô Khoá điền sẵn “Phương pháp giảng dạy Giá trị sống và Kỹ năng sống – Tổ chức hoạt động trải nghiệm và hoạt động giáo dục ngoài giờ (Khóa 34) – Dự kiến khai giảng 29/06/2026”
 | Form (khung tím) | 488×521
ĐT 358×498 | nền #5246f2 · chữ trắng #fff | 18px Regular · dòng 1.20 | bo 40px · đệm 56px 40px
ĐT bo 28px · đệm 40px 24px | ô nhập nền trong suốt → trắng 6% | —
 | Tiêu đề form | 408×30
ĐT 310×26 | chữ trắng #fff | 25px Black · dòng 1.20
ĐT 22px Black · dòng 1.20 |  | — | —
 | Lời dẫn | 408×46
ĐT 310×44 | chữ trắng #fff | 16px Regular · dòng 1.45
ĐT 15px Regular · dòng 1.45 |  | — | —
 | Nhãn “Khoá: …” | 397×32
ĐT 310×51 | nền trắng 14% · chữ trắng #fff | 14px Regular · dòng 1.40 | bo 16px · đệm 6px 14px | — | —
 | Nhãn ô nhập | 408×22
ĐT 310×22 | chữ trắng #fff | 18px Bold · dòng 1.20 |  | — | —
 | Ô nhập | 408×50
ĐT 310×50 | viền 1px trắng #fff |  | bo 15px · đệm 0px 18px | nền trong suốt → trắng 6% 150ms | Bấm vào: vòng 3px #c6e217 · ô SĐT chỉ nhận chữ số
 | Nút GỌI LẠI CHO TÔI | 408×50
ĐT 310×50 | nền #c6e217 · chữ #333333 | 18px Black · dòng 1.20 | bo 26px · đệm 0px 20px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Kiểm tra → ĐANG GỬI… → Đã nhận! (xem khối “Sau khi bấm GỌI LẠI CHO TÔI” ngay dưới)
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
COURSE-05 · Sau khi bấm
Form “Gọi lại cho tôi” — điều gì xảy ra khi bấmXem trên webP1
① Ban đầu
② Bấm khi thiếu / sai
③ Đang gửi
④ Gửi xong
① Ban đầu
② Bấm khi thiếu / sai
③ Đang gửi
④ Gửi xong
① Ban đầu
② Bấm khi thiếu / sai
③ Đang gửi
④ Gửi xong | 
 | Bước | Khi nào | Hiển thị · thông số · hành vi
 | ① Ban đầu | Khi trang mở | Tiêu đề “ĐĂNG KÝ KHOÁ HỌC” 25px Black trắng (điện thoại 22px). Lời dẫn “Để lại số điện thoại, tư vấn viên gọi lại cho bạn sớm nhất (trong giờ hành chính)” 16px (điện thoại 15px), dòng 1.45; cụm “(trong giờ hành chính)” không tách dòng. Nhãn “Khoá: <tên khoá>” 14px, nền trắng 14%, bo 16px, đệm 6px 14px; tên khoá chữ đậm #c6e217 — tự lấy theo khoá đang xem, đổi ngay khi khách chọn khoá khác ở danh mục. Nhãn ô “Họ và tên”, “Số điện thoại” 18px Bold. Ô nhập cao 50px, bo 15px, viền 1px trắng, nền trong suốt, chữ trắng 18px, lề trái 18px; rê chuột nền trắng 6%; bấm vào ô: vòng 3px #c6e217 (150ms). Ô SĐT chỉ nhận chữ số (gõ chữ / dấu cách bị loại ngay). Nút “GỌI LẠI CHO TÔI” rộng hết khung, cao 50px, bo 26px, nền #c6e217, chữ #333 18px Black; rê chuột: nâng 2px + tối 8% + bóng 0 6px 16px tím 28% (150ms); nhấn: tối 14%, hết bóng. Khung: nền #5246f2, bo 40px, đệm 56px 40px; điện thoại bo 28px, đệm 40px 24px. Website: khung ghim khi cuộn, cách đỉnh màn hình 120px; điện thoại không ghim.
 | ② Kiểm tra | Khi bấm nút (và khi rời một ô đã gõ) | Họ tên: ít nhất 2 ký tự. SĐT: 9–11 chữ số. Sai → viền ô đỏ #f24535 + vòng 2px #f24535, dòng nhắc 14px màu #ffd2cc ngay dưới ô: “Vui lòng nhập họ và tên” / “Số điện thoại gồm 9–11 chữ số”. Con trỏ tự nhảy vào ô sai đầu tiên. KHÔNG gửi, giữ nguyên chữ khách đã gõ. Sửa đúng rồi rời ô → dòng nhắc tự mất.
 | ③ Đang gửi | Khi hợp lệ | Nút bị khoá (không bấm lặp được), nền mờ, đổi thành vòng xoay 16px + “ĐANG GỬI…”. Bản dựng giả lập 0,9 giây — web thật: giữ trạng thái này tới khi máy chủ báo lưu xong.
 | ④ Gửi xong | Khi lưu thành công | Ẩn lời dẫn, nhãn khoá và 2 ô nhập; khối “đã nhận” hiện dần + trượt lên 10px (400ms), canh giữa: vòng tròn 56px #c6e217 có dấu ✓ tím #5246f2 nét 4px → “Đã nhận!” 20px đậm #c6e217 → “Việt Tinh Nguyên sẽ gọi bạn sớm.” 17px trắng → nút “MỞ ZALO TƯ VẤN” (nền #c6e217, đệm ngang 28px, mở https://zalo.me/0382602840 ở tab mới) → chữ “Gửi số khác” 14px trắng 85% gạch chân. Xoá dữ liệu 2 ô (giữ tên khoá). Bấm “Gửi số khác” → quay lại form trống, con trỏ vào ô Họ và tên.
 | ⑤ Điện thoại & máy tính bảng | Nhận theo LOẠI THIẾT BỊ (không theo độ rộng màn) | Thêm dòng “Đang mở Zalo để bạn kết nối với tư vấn viên…” 14px trắng 85% dưới câu cảm ơn, rồi sau 1,2 giây TỰ CHUYỂN sang https://zalo.me/0382602840 (máy có app Zalo → mở app; chưa có → trang Zalo có nút Nhắn tin / Kết bạn). Máy tính: không tự chuyển, chỉ hiện nút MỞ ZALO TƯ VẤN.
 | ⑥ Dữ liệu ghi về | Mỗi lần gửi thành công | Họ và tên · Số điện thoại · Khoá (đúng tên khoá trên nhãn “Khoá: …”, trống nếu chưa chọn) · và đề xuất ghi thêm: Nguồn = “Trang Khoá học · Form gọi lại” · Thời gian gửi · Link trang. Có gộp chung sheet với popup “Nhận tư vấn ngay” hay không: chờ anh chốt (mục Form ở đầu tài liệu).
1ThêmWeb dev hiện chỉ có nút “GỬI ĐĂNG KÝ”, chưa có các trạng thái ②③④⑤ — làm đủ theo bảng trên.
2ThêmBản dựng chưa vẽ trường hợp gửi LỖI (mất mạng / máy chủ lỗi). Đề xuất: nút trở lại “GỌI LẠI CHO TÔI”, giữ dữ liệu, dòng 14px #ffd2cc dưới nút “Gửi chưa được, vui lòng thử lại.” — chờ anh chốt.
COURSE-06
Khoá học liên quanXem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaTiêu đề 50px canh TRÁI (điện thoại canh giữa).
2BỏBỏ dòng mô tả dưới tiêu đề.
3ThêmDưới hàng thẻ: “1–3 / 27 khoá” + thanh tiến độ. “Khám phá thêm”, mũi tên hoặc vuốt trượt sang 3 khoá kế tiếp ngay tại chỗ (không dài trang thêm). Trang cuối: nút đổi thành “Chọn khoá học khác” và cuộn lên danh mục. Điện thoại 1 khoá/lượt.
Thông số bản dựng · 7 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1200×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Thẻ khoá | 384×384
ĐT 358×358 | nền #5246f2 · chữ trắng #fff | 18px Regular · dòng 1.20 | bo 18px · bóng 0 4px 14px xám #333 14% | nâng 6px · bóng → 0 14px 30px tím 35% · mũi tên dịch phải 4px 200ms | Đi tới trang Khoá học — chọn sẵn khoá “Kỹ năng sống và Tổ chức hoạt động ngoại khóa”  [khoa-hoc.html?q=K%E1%BB%B9%20n%C4%83ng%20s%E1%BB%91ng%20v%C3%A0%20T%E1%BB%95%20ch%E1%BB%A9c%20ho%E1%BA%A1t%20%C4%91%E1%BB%99ng%20ngo%E1%BA%A1i%20kh%C3%B3a]
 | Tiêu đề thẻ | 328×43
ĐT 320×38 | chữ trắng #fff | 18px Black · dòng 1.20
ĐT 16px Black · dòng 1.20 |  | — | Đi tới trang Khoá học — chọn sẵn khoá “Kỹ năng sống và Tổ chức hoạt động ngoại khóa”  [khoa-hoc.html?q=K%E1%BB%B9%20n%C4%83ng%20s%E1%BB%91ng%20v%C3%A0%20T%E1%BB%95%20ch%E1%BB%A9c%20ho%E1%BA%A1t%20%C4%91%E1%BB%99ng%20ngo%E1%BA%A1i%20kh%C3%B3a]
 | Bộ đếm “1–3 / 27 khoá” | 120×18 | chữ #6b6b80 | 15px Regular · dòng 1.20 |  | — | —
 | Thanh tiến độ | 180×4
ĐT 120×4 | nền #d9d6fb |  | bo 4px | — | —
 | Nút Khám phá thêm | 195×50 | nền #5246f2 · chữ trắng #fff | 18px Black · dòng 1.20 | bo 26px · đệm 0px 34px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Trượt sang 3 khoá kế; đến trang cuối chữ đổi thành “Chọn khoá học khác” → cuộn lên danh mục COURSE-03
 | Mũi tên trái/phải | 52×52
ĐT 40×40 | nền trắng 90% |  | bo tròn · bóng 0 6px 18px rgb(33,30,70) 25% | nền trắng 90% → #c6e217 · phóng to ×1.08 · hiện ra 200ms/150ms | Trượt 3 khoá; bộ đếm & thanh tiến độ chạy theo
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
Blog
Trang Blog
BLOG-01
Đầu trangXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ khung chữ “Tin tức” trên ảnh mờ.
2ThêmThay bằng banner ảnh (banner-blog01-headbanner.jpg, điện thoại bannermobile-blog01-headbanner.jpg) + thanh tìm kiếm nằm giữa mép dưới banner, giống Trang chủ.
Thông số bản dựng · 2 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Banner | 1440×540
ĐT 390×390 | nền #3f37c9 |  |  | mũi tên hiện ra | —
 | Thanh tìm kiếm | 756×73
ĐT 342×95 | nền #c6e217 · chữ #333333 | 18px Regular · dòng 1.20 | bo 24px · đệm 0px 35px 0px 46px
ĐT bo 20px · đệm 14px 18px | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
BLOG-02
Dòng chuyên mụcXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ thanh tím 5 nút.
2ThêmDòng chữ canh giữa: icon nhà › Blog › Tin tức | Sự kiện | Ưu đãi | Cộng đồng | Thư viện (mỗi mục có icon), chữ 18px đậm, cách thanh tìm kiếm 120px. Mục đang xem chữ + icon tím. Điện thoại: dòng 1 “Trang chủ › Blog”, dòng 2 chuyên mục cuộn ngang 1 hàng.
Thông số bản dựng · 5 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Dòng chuyên mục | 1200×32
ĐT 358×92 | chữ #333333 | 18px Bold · dòng 1.20
ĐT 15px Bold · dòng 1.20 |  | chữ chữ #333333 → #5246f2 · icon chữ #333333 → #5246f2 | —
 | Mục chuyên mục (thường) | 97×32
ĐT 81×36 | chữ #333333 | 18px Bold · dòng 1.20
ĐT 15px Bold · dòng 1.20 | 
ĐT đệm 4px 0px | chữ #333333 → #5246f2 · icon chữ #333333 → #5246f2 150ms | Đi tới trang Blog — lọc sẵn danh mục “tin-tuc”  [blog.html?cat=tin-tuc]
 | Mục chuyên mục (đang xem) | 77×32
ĐT 71×32 | chữ #5246f2 | 18px Bold · dòng 1.20
ĐT 15px Bold · dòng 1.20 |  | — | Đi tới trang Blog  [blog.html]
 | Icon chuyên mục | 32×32 |  |  |  | chữ #333333 → #5246f2 | Đi tới Trang chủ  [index.html]
 | Vạch ngăn “|” | 5×22
ĐT 4×18 | chữ #333333 | 18px Black · dòng 1.20
ĐT 15px Black · dòng 1.20 |  | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
BLOG-03
Danh sách bàiXem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1ThêmThêm tiêu đề trang “Blog” 50px canh trái (điện thoại canh giữa), cách bài nổi bật 70px.
2SửaBài nổi bật: ảnh lớn (khung cao như bản dựng), dòng “ngày • lượt xem” rồi tiêu đề 33px đậm 2 dòng. Điện thoại: ảnh khung vuông.
3SửaThẻ bài: ảnh, “ngày • lượt xem”, tiêu đề 2 dòng, nút mũi tên tím (rê chuột chuyển xanh chuối, ảnh nâng 4px sáng hơn). Không nền trắng quanh thẻ.
4SửaMở trang hiện 6 bài; “Xem thêm” tải thêm 6 (tối đa 18) — web dev đang hiện 18 bài ngay. Điện thoại: danh sách thành slider như banner.
Thông số bản dựng · 10 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề “Blog” | 790×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Bài nổi bật | 790×668
ĐT 358×546 | chữ #333333 | 18px Regular · dòng 1.20 |  | ảnh sáng thêm 20% · tiêu đề chữ #333333 → #5246f2 | Đi tới trang bài viết — bài số 1 (web thật: link bài theo CMS)  [bai-viet.html?id=1]
 | Ảnh bài nổi bật | 790×525
ĐT 358×358 | nền #333333 |  | bo 25px | sáng thêm 20% 200ms | Đi tới trang bài viết — bài số 1 (web thật: link bài theo CMS)  [bai-viet.html?id=1]
 | Ngày • lượt xem | 790×22
ĐT 358×22 | chữ #333333 | 18px Regular · dòng 1.20 |  | — | Đi tới trang bài viết — bài số 1 (web thật: link bài theo CMS)  [bai-viet.html?id=1]
 | Tiêu đề bài nổi bật | 790×79
ĐT 358×125 | chữ #333333 | 33px Bold · dòng 1.20
ĐT 26px Bold · dòng 1.20 |  | chữ #333333 → #5246f2 150ms | Đi tới trang bài viết — bài số 1 (web thật: link bài theo CMS)  [bai-viet.html?id=1]
 | Thẻ bài | 383×340
ĐT 358×323 | chữ #333333 | 18px Regular · dòng 1.20 |  | ảnh nâng 4px · ảnh sáng thêm 20% · tiêu đề chữ #333333 → #5246f2 · nút mũi tên nền #5246f2 → #c6e217 · nút mũi tên dịch phải 4px | Đi tới trang bài viết — bài số 2 (web thật: link bài theo CMS)  [bai-viet.html?id=2]
 | Ảnh thẻ | 383×255
ĐT 358×239 | nền #333333 |  | bo 18px | nâng 4px · sáng thêm 20% 200ms | Đi tới trang bài viết — bài số 2 (web thật: link bài theo CMS)  [bai-viet.html?id=2]
 | Tiêu đề thẻ | 290×43 | chữ #333333 | 18px Black · dòng 1.20 |  | chữ #333333 → #5246f2 150ms | Đi tới trang bài viết — bài số 2 (web thật: link bài theo CMS)  [bai-viet.html?id=2]
 | Nút mũi tên | 30×30 | nền #5246f2 |  | bo 6px | nền #5246f2 → #c6e217 · dịch phải 4px 150ms | Đi tới trang bài viết — bài số 2 (web thật: link bài theo CMS)  [bai-viet.html?id=2]
 | Nút Xem thêm | 151×50 | nền #5246f2 · chữ trắng #fff | 18px Black · dòng 1.20 | bo 26px · đệm 0px 34px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Hiện vòng xoay ~0,5s rồi thêm 6 bài; đủ 18 bài thì ẩn nút
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
BLOG-04
Ưu đãi hot (cột phải)Xem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaTiêu đề “Ưu đãi hot” 50px (web dev 28px); điện thoại canh giữa.
2Sửa3 thẻ 386×386, ảnh cao 256, cách nhau 28px (web dev 5 thẻ nhỏ). Cột ghim 2 chiều khi cuộn (lộ hết đáy rồi ghim dưới; cuộn lên lộ đỉnh rồi ghim trên 110px). Điện thoại không ghim.
3BỏBỏ nút tròn + ô “Bạn muốn tìm thông tin gì” dưới cột (site chỉ có 1 ô tìm kiếm ở đầu trang).
4BỏBỏ khối nền xám đậm cao 110px trước chân trang (cả trang Bài viết).
Thông số bản dựng · 5 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề “Ưu đãi hot” | 386×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Thẻ ưu đãi | 386×386
ĐT 358×386 | nền #5246f2 · chữ trắng #fff | 18px Regular · dòng 1.20 | bo 18px · bóng 0 4px 14px xám #333 14% | nâng 6px · bóng → 0 14px 30px tím 35% · mũi tên dịch phải 4px 200ms | Đi tới trang bài viết — bài số 3 (web thật: link bài theo CMS)  [bai-viet.html?id=3]
 | Ảnh thẻ | 386×256
ĐT 358×256 | nền #333333 |  |  | — | Đi tới trang bài viết — bài số 3 (web thật: link bài theo CMS)  [bai-viet.html?id=3]
 | Tiêu đề thẻ | 330×43
ĐT 320×38 | chữ trắng #fff | 18px Black · dòng 1.20
ĐT 16px Black · dòng 1.20 |  | — | Đi tới trang bài viết — bài số 3 (web thật: link bài theo CMS)  [bai-viet.html?id=3]
 | Nút mũi tên | 30×30 |  |  |  | dịch phải 4px 150ms | Đi tới trang bài viết — bài số 3 (web thật: link bài theo CMS)  [bai-viet.html?id=3]
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
Nội dung bài viết
Trang một bài blog
POST-01 · POST-02
Đầu trangXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ khung chữ có tiêu đề bài + nút “Trang trước” trên ảnh mờ.
2ThêmGiống BLOG-01 + BLOG-02: banner ảnh + thanh tìm kiếm + dòng chuyên mục (chuyên mục của bài tô tím). Tiêu đề bài chuyển xuống phần nội dung.
Thông số bản dựng · 3 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Banner | 1440×540
ĐT 390×390 | nền #3f37c9 |  |  | mũi tên hiện ra | —
 | Thanh tìm kiếm | 756×73
ĐT 342×95 | nền #c6e217 · chữ #333333 | 18px Regular · dòng 1.20 | bo 24px · đệm 0px 35px 0px 46px
ĐT bo 20px · đệm 14px 18px | — | —
 | Dòng chuyên mục | 1200×32
ĐT 358×92 | chữ #333333 | 18px Bold · dòng 1.20
ĐT 15px Bold · dòng 1.20 |  | chữ chữ #333333 → #5246f2 · icon chữ #333333 → #5246f2 | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
POST-03
Nội dung bàiXem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1ThêmDưới ảnh: tag chuyên mục · ngày · lượt xem · icon chia sẻ (bấm = sao chép link + thông báo). Rồi tiêu đề bài 36px đậm.
2SửaĐọc thoáng: đoạn văn cách nhau, đoạn dài chia theo câu, tiêu đề mục có vạch xanh chuối; điện thoại chữ 16px, dòng 1.7.
3SửaCuối bài: hashtag (bấm → chủ đề) bên trái · “Đánh giá: 4.5/33” + 5 sao bên phải (rê chuột xem trước, bấm chọn).
Thông số bản dựng · 10 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Ảnh bài | 690×454
ĐT 358×454 | nền #333333 |  | bo 25px | — | —
 | Tag chuyên mục | 62×26 | nền #5246f2 · chữ trắng #fff | 13px Regular · dòng 1.20 | bo 4px · đệm 0px 10px | — | —
 | Ngày / lượt xem | 690×34
ĐT 358×80 | chữ #333333 | 18px Regular · dòng 1.20
ĐT 15px Regular · dòng 1.20 |  | — | —
 | Icon chia sẻ | 34×34 |  |  |  | phóng to ×1.1 150ms | Sao chép link bài + báo “Đã sao chép liên kết bài viết”
 | Tiêu đề bài | 690×124
ĐT 358×270 | chữ #333333 | 36px Bold · dòng 1.15
ĐT 36px Bold · dòng 1.25 |  | — | —
 | Nội dung | 690×151
ĐT 358×190 | chữ #333333
ĐT chữ #3d3d3d | 18px Regular · dòng 1.20
ĐT 16px Regular · dòng 1.70 |  | — | —
 | Khối thông tin liên hệ | 690×79
ĐT 358×105 | chữ #333333 | 21px Regular · dòng 1.25 |  | — | —
 | Hashtag | 176×40 | chữ #333333 · viền 2px #5246f2 | 18px Regular · dòng 1.20 | bo 14px · đệm 0px 17px | nền trong suốt → #5246f2 · chữ #333333 → trắng #fff 150ms | Đi tới trang Blog — lọc sẵn danh mục “tin-tuc”  [blog.html?cat=tin-tuc]
 | Đánh giá | 134×80 | chữ #5246f2 | 18px Bold · dòng 1.20 |  | nút phóng to ×1.2 | —
 | Sao | 22×22 |  |  |  | phóng to ×1.2 150ms | Rê: tô sao tới vị trí chuột · bấm: chọn số sao, báo “Bạn đã chọn n/5 — cảm ơn bạn!”
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
POST-04
Ưu đãi hot (cột phải)Xem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaGiống BLOG-04: tiêu đề 50px · 3 thẻ 386×386 · ghim 2 chiều. Bỏ nút tròn + ô tìm kiếm phụ.
Thông số bản dựng · 2 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề “Ưu đãi hot” | 386×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Thẻ ưu đãi | 386×386
ĐT 358×386 | nền #5246f2 · chữ trắng #fff | 18px Regular · dòng 1.20 | bo 18px · bóng 0 4px 14px xám #333 14% | nâng 6px · bóng → 0 14px 30px tím 35% · mũi tên dịch phải 4px 200ms | Đi tới trang bài viết — bài số 3 (web thật: link bài theo CMS)  [bai-viet.html?id=3]
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
POST-05
Bài viết liên quanXem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1SửaTiêu đề 50px canh trái; bỏ dòng mô tả dưới tiêu đề.
2SửaThẻ: ảnh + “ngày • lượt xem” + tiêu đề + nút mũi tên tím. 1 hàng 3 bài trượt theo trang như COURSE-06 (“1–3 / 6 bài” + thanh tiến độ, nút “Khám phá thêm”), điện thoại 1 bài/lượt. Chọn bài: cùng chuyên mục + trùng hashtag trước, rồi bài mới nhất.
Thông số bản dựng · 4 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1200×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Thẻ bài | 384×341
ĐT 358×323 | chữ #333333 | 18px Regular · dòng 1.20 |  | ảnh nâng 4px · ảnh sáng thêm 20% · tiêu đề chữ #333333 → #5246f2 · nút mũi tên nền #5246f2 → #c6e217 · nút mũi tên dịch phải 4px | Đi tới trang bài viết — bài số 6 (web thật: link bài theo CMS)  [bai-viet.html?id=6]
 | Bộ đếm | 120×18 | chữ #6b6b80 | 15px Regular · dòng 1.20 |  | — | —
 | Nút Khám phá thêm | 195×50 | nền #5246f2 · chữ trắng #fff | 18px Black · dòng 1.20 | bo 26px · đệm 0px 34px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Trượt sang nhóm bài kế; trang cuối đổi chữ
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
Liên hệ
Trang Liên hệ
CONTACT-01
Đầu trangXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ khung chữ “Câu hỏi thường gặp” trên ảnh mờ.
2ThêmBanner ảnh 1920×340 (ảnh đã phủ tím sẵn) + thanh tìm kiếm nằm GIỮA banner. Điện thoại: banner cao 202px, ảnh điện thoại riêng.
Thông số bản dựng · 2 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Banner | 1440×255
ĐT 390×202 | chữ #333333 | 18px Regular · dòng 1.20 |  | — | —
 | Thanh tìm kiếm | 756×73
ĐT 342×95 | nền #c6e217 · chữ #333333 | 18px Regular · dòng 1.20 | bo 24px · đệm 0px 35px 0px 46px
ĐT bo 20px · đệm 14px 18px | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
CONTACT-02
Câu hỏi thường gặpXem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1ThêmTiêu đề “Câu hỏi thường gặp” 50px canh giữa, cách banner 120px (khối không đè lên banner).
2SửaCâu hỏi: khung 780px, mỗi dòng cao 74px, nền trong suốt viền tím, chữ 18px canh giữa, mũi tên ⌄ bên phải (web dev nền tím đặc, chữ 14px). Mỗi lần mở 1 câu, mũi tên xoay; đang mở chữ tím.
Thông số bản dựng · 4 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1200×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Khung câu hỏi | 786×440
ĐT 358×440 | chữ #333333 | 18px Regular · dòng 1.20 |  | khung nền #f0efff → trắng #fff | —
 | Câu hỏi (đóng) | 780×74
ĐT 352×74 | chữ #333333 | 18px Regular · dòng 1.20 | đệm 0px 24px 0px 60px
ĐT đệm 0px 18px | — | Mở câu trả lời (chỉ 1 câu mở cùng lúc), mũi tên xoay 180°
 | Mũi tên | 20×20 |  |  |  | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
CONTACT-03
Thông tin liên hệXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ dòng mô tả dưới tiêu đề.
2SửaKhung chữ nền xám đậm #333333 (web dev nền tím); bản đồ rộng 772px, cả khung cao 650px bo 25px. “Tại TP. HCM” 36px canh giữa. Trụ sở chính: 243/4/25 Hoàng Diệu, Phường Khánh Hội, TP. Hồ Chí Minh (thay Văn phòng tuyển sinh 154/30/3 Phạm Văn Hai). Nhận hồ sơ online: Block B - Tầng 16, Luxcity, 528 Huỳnh Tấn Phát, Phường Tân Thuận (thay 115/41/64 Lê Văn Sỹ). Lưu ý: nộp trực tiếp tại Trụ sở chính.
3SửaBản đồ ghim Trụ sở chính 243/4/25 Hoàng Diệu.
4SửaHotline là dòng chữ cuối khung (không phải nút xanh chuối).
Thông số bản dựng · 6 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề khối | 1200×58
ĐT 358×37 | chữ #5246f2 | 50px Black · dòng 1.15
ĐT 32px Black · dòng 1.15 |  | — | —
 | Khung (bản đồ + thông tin) | 1200×650
ĐT 358×1063 | chữ #333333 | 18px Regular · dòng 1.20 | bo 25px | — | —
 | Bản đồ | 772×669
ĐT 358×320 | nền ảnh/chuyển màu |  |  | — | —
 | Khung chữ | 428×669
ĐT 358×743 | nền #333333 · chữ trắng #fff | 18px Regular · dòng 1.20 | đệm 70px 46px | — | —
 | Tiêu đề “Tại TP. HCM” | 336×43
ĐT 266×43 | chữ trắng #fff | 36px Black · dòng 1.20 |  | — | —
 | Chữ thông tin | 336×65
ĐT 266×65 | chữ trắng #fff | 18px Regular · dòng 1.20 |  | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
CONTACT-04
Hỗ trợ thêmXem trên webP2
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ 2 nút tròn (mail, chat) và ô “Bạn muốn tìm thông tin gì”.
2Thêm“Bạn cần hỗ trợ thêm” 25px đậm + nút “NHẬN TƯ VẤN NGAY” 192×44 (mở popup form) + 4 icon mạng xã hội 36px cách 14px.
Thông số bản dựng · 3 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Dòng “Bạn cần hỗ trợ thêm” | 227×30 | chữ #333333 | 25px Black · dòng 1.20 |  | — | —
 | Nút NHẬN TƯ VẤN NGAY | 192×44 | nền #5246f2 · chữ trắng #fff | 16px Black · dòng 1.20 | bo 26px · đệm 0px 20px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Mở popup “Nhận tư vấn ngay” (ô Khoá để trống)
 | Icon mạng xã hội | 40×40 |  |  | bo tròn | nâng 3px 150ms | Link trang mạng xã hội của VTN (chờ VTN gửi link) — mở tab mới
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
Giới thiệu
Trang Giới thiệu
ABOUT
Làm lại toàn trang theo bản dựngXem trên webP1
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
Web dev hiện tại
Bản dựng (chuẩn)
1BỏBỏ toàn bộ thiết kế hiện tại (menu riêng, hero điện thoại, khối “Khát vọng bình dân hoá…”, “Bạn đồng hành…”, ô bento, dải chữ chạy, 3 thẻ ghim, khối “Để việc học…”, chân trang riêng).
2ThêmDựng lại theo 7 khối ABOUT-00 → ABOUT-06 bên dưới, đúng nội dung & ảnh của bản dựng.
ABOUT-00 · ABOUT-01
Logo + phần mở đầuXem trên webP1
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmLogo 32px canh giữa trên cùng (không menu chung). Logo → nút tròn “Trang trước” Ø38: 136px (điện thoại 96px).
2ThêmTiêu đề 50px canh trái “Việt Tinh Nguyên là bạn đồng hành phát triển công việc…” + vạch xanh dọc dưới tiêu đề; minh hoạ minhhoa-about01-intro.png bên phải (tablet ≈60% bề ngang tràn mép phải; điện thoại xuống dưới).
Thông số bản dựng · 5 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Logo | 175×32 |  |  |  | — | Đi tới Trang chủ  [index.html]
 | Nút “Trang trước” | 145×38 | chữ #5246f2 | 18px Bold · dòng 1.20 |  | — | Quay về trang trước; nếu mở thẳng trang này thì về Trang chủ
 | Tiêu đề | 1200×240
ĐT 358×168 | chữ #333333 | 50px Black · dòng 1.20
ĐT 35.1px Black · dòng 1.20 |  | — | —
 | Vạch xanh dọc | 3×242
ĐT ẩn | nền #c6e217 |  |  | — | —
 | Minh hoạ | 881×586
ĐT 374×249 |  |  |  | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
ABOUT-02
Lĩnh vực đào tạoXem trên webP2
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmMô tả + 16 chip lĩnh vực + “còn nữa …”; cách minh hoạ ~50px; điện thoại canh trái.
Thông số bản dựng · 3 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Mô tả | 200×92
ĐT 358×46 | chữ #333333 | 17px Regular · dòng 1.35 |  | — | —
 | Chip lĩnh vực | 144×34
ĐT 118×32 | nền #c6e217 · chữ #5246f2 | 16px Bold · dòng 1.20
ĐT 14px Bold · dòng 1.20 | bo 8px · đệm 0px 18px
ĐT bo 8px · đệm 0px 12px | nâng 3px · bóng → 0 8px 16px tím 20% 200ms | Đi tới trang Khoá học — lọc sẵn danh mục “vtlt”  [khoa-hoc.html?cat=vtlt]
 | Chip “còn nữa …” | 112×34
ĐT 90×32 | nền #333333 · chữ trắng #fff | 16px Bold · dòng 1.20
ĐT 14px Bold · dòng 1.20 | bo 8px · đệm 0px 18px
ĐT bo 8px · đệm 0px 12px | nâng 3px · bóng → 0 8px 16px tím 20% 200ms | Đi tới trang Khoá học  [khoa-hoc.html]
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
ABOUT-03
Khát vọng xây dựng cộng đồng học tậpXem trên webP1
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmWebsite: ghim màn hình, cuộn chuột trượt hết 5 khung ảnh 560×720 (minhhoa1…5-about03-story.jpg) rồi mới sang khối sau; thanh tiến trình 5 vạch.
2ThêmĐiện thoại: 5 khung thành slider ngang (vuốt/kéo · bấm thanh · tự chuyển 5s), tiêu đề + thanh canh giữa, nội dung rộng tối đa 480px.
Thông số bản dựng · 3 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tiêu đề | 616×120
ĐT 358×84 | chữ #5246f2 | 50px Black · dòng 1.20
ĐT 35.1px Black · dòng 1.20 |  | — | —
 | Đoạn chữ | 616×22
ĐT 358×43 | chữ #333333 | 18px Regular · dòng 1.20 |  | — | —
 | Khung ảnh | 560×720
ĐT 358×448 | nền #ece9ff |  | bo 25px | — | Ghim khi cuộn; đổi ảnh theo đoạn chữ đang đọc (5 ảnh)
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
ABOUT-04
Hợp tác tuyển sinhXem trên webP2
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmKhung 1200×515 viền xanh chuối 2px bo 30px: chữ trái + icon đối tác lớn phải. Điện thoại canh giữa, lề chữ ↔ viền 36px.
Thông số bản dựng · 4 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Khung hợp tác | 1200×519
ĐT 358×610 | chữ #333333 · viền 2px #c6e217 | 18px Regular · dòng 1.20 | bo 30px · đệm 28px 92px
ĐT bo 30px · đệm 32px 36px | — | —
 | Tiêu đề | 483×53
ĐT 282×36 | chữ #5246f2 | 46px Black · dòng 1.15
ĐT 31.2px Black · dòng 1.15 |  | — | —
 | Đoạn chữ | 483×137
ĐT 282×234 | chữ #333333 | 15px Regular · dòng 1.30 |  | — | —
 | Icon đối tác | 459×459
ĐT 220×220 |  |  |  | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
ABOUT-05 · ABOUT-06
Thông điệp + chân trangXem trên webP2
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmChữ thông điệp 21px canh giữa (không giãn đều) + ảnh 500×748 (minhhoa-about05-quote.jpg).
2ThêmChân trang: 4 icon mạng xã hội + icon web 36px + nút NHẬN TƯ VẤN NGAY.
Thông số bản dựng · 4 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Khối thông điệp (chữ) | 570×88
ĐT 358×63 | chữ #333333 | 21px Regular · dòng 1.40
ĐT 14.04px Regular · dòng 1.50 |  | — | —
 | Ảnh | 500×748
ĐT 358×448 | nền #ece9ff |  | bo 30px | — | —
 | Icon mạng xã hội | 36×36 |  |  | bo tròn | nâng 3px 150ms | Link trang mạng xã hội của VTN (chờ VTN gửi link) — mở tab mới
 | Nút NHẬN TƯ VẤN NGAY | 211×50 | nền #f24535 · chữ trắng #fff | 18px Black · dòng 1.20 | bo 26px · đệm 0px 20px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Mở popup “Nhận tư vấn ngay” (ô Khoá để trống)
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
Lớp học thực tế (trang mới)
Trang mới — web dev chưa có
CLASS-01
Đầu trangXem trên webP1
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmTrang mới “Lớp học thực tế” (nhật ký lớp học). Banner 1920×340 (banner-libary01-headbanner.jpg) + thanh tìm kiếm giữa banner như Liên hệ; điện thoại cao 202px, ảnh bannermobile-libary01-headbanner.jpg.
2ThêmDưới banner: dòng đậm “Nhật ký các lớp học của Việt Tinh Nguyên:” + “Hình ảnh buổi học, lễ khai giảng - bế giảng, trao chứng chỉ và cảm nhận thật của học viên” canh giữa, 18px (điện thoại 15px), cách banner 64px (điện thoại 48px). Tiêu đề trang “Lớp học thực tế” ẩn (chỉ cho Google/AI đọc).
Thông số bản dựng · 3 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Banner | 1440×255
ĐT 390×202 | nền #5246f2 · chữ #333333 | 18px Regular · dòng 1.20 |  | — | —
 | Thanh tìm kiếm | 756×73
ĐT 342×95 | nền #c6e217 · chữ #333333 | 18px Regular · dòng 1.20 | bo 24px · đệm 0px 35px 0px 46px
ĐT bo 20px · đệm 14px 18px | — | —
 | Lời giới thiệu | 1200×56
ĐT 358×70 | chữ #333333 | 18px Regular · dòng 1.55
ĐT 15px Regular · dòng 1.55 |  | — | —
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
CLASS-02
Bảng tin · Thư viện ảnh · Cảm nhậnXem trên webP1
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1Thêm3 tab (ghim khi cuộn): Bảng tin · Thư viện ảnh · Cảm nhận học viên.
2ThêmBảng tin: nút lọc theo khoá; mỗi bài 1 thẻ kiểu Facebook: logo + “Việt Tinh Nguyên” + ngày · loại (Khai giảng / Bế giảng / Trao chứng chỉ / Buổi học) · tiêu đề · đoạn ngắn · Khoá · Học viên · Chứng chỉ · lưới ảnh · “Xem chi tiết” + “Nhận tư vấn”. Sau bài thứ 3 chèn 1 thẻ gợi ý tư vấn.
3ThêmThư viện ảnh: album theo khoá hoặc theo tháng → lưới ảnh → xem ảnh lớn. Cảm nhận: chỉ đăng khi học viên đồng ý; tên viết tắt · nghề · khoá.
4ThêmMỗi bài có trang riêng: đường dẫn, bảng thông tin (khoá, ngày, địa điểm/hình thức, số học viên, chứng chỉ), ảnh, nút tư vấn, 2 bài liên quan; khai báo dạng Sự kiện (schema Event) cho Google.
Thông số bản dựng · 13 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Tab (đang chọn) | 265×46
ĐT 111×42 | nền #5246f2 · chữ trắng #fff | 16px Bold · dòng 1.20
ĐT 14px Bold · dòng 1.20 | bo 12px | — | —
 | Tab (thường) | 265×46
ĐT 111×42 | chữ #6b6b80 | 16px Bold · dòng 1.20
ĐT 14px Bold · dòng 1.20 | bo 12px | nền trong suốt → #f0efff · chữ #6b6b80 → #5246f2 150ms | Đổi Bảng tin / Thư viện ảnh / Cảm nhận, đổi ?tab= trên địa chỉ
 | Nút lọc khoá (đang chọn) | 72×36 | nền #c6e217 · chữ #333333 · viền 1px #c6e217 | 14px Bold · dòng 1.20 | bo 999px · đệm 0px 16px | — | —
 | Nút lọc khoá (thường) | 211×36 | nền trắng #fff · chữ #333333 · viền 1px #e3e1f3 | 14px Bold · dòng 1.20 | bo 999px · đệm 0px 16px | — | Lọc bài theo khoá, đổi ?cat= trên địa chỉ
 | Thẻ bài | 820×783
ĐT 358×581 | nền trắng #fff · chữ #333333 | 18px Regular · dòng 1.20 | bo 20px · bóng 0 4px 14px xám #333 14% · đệm 22px 24px 8px
ĐT bo 18px · bóng 0 4px 14px xám #333 14% · đệm 18px 16px 6px | icon/ảnh phóng to ×1.04 | —
 | Avatar | 44×44 | nền trắng #fff · viền 1px #e6e4f5 |  | bo tròn | — | —
 | Loại · ngày | 51×15 | chữ #5246f2 | 13px Bold · dòng 1.20 |  | — | —
 | Tiêu đề bài | 772×26
ĐT 326×47 | chữ #333333 | 20px Black · dòng 1.30
ĐT 18px Black · dòng 1.30 |  | chữ chữ #333333 → #5246f2 | —
 | Đoạn ngắn | 772×51
ĐT 326×77 | chữ #333333 | 16px Regular · dòng 1.60 |  | — | —
 | Dòng Khoá · Học viên · Chứng chỉ | 772×17
ĐT 326×62 | chữ #333333 | 14px Regular · dòng 1.20 |  | — | —
 | Lưới ảnh | 820×513
ĐT 358×224 | chữ #333333 | 18px Regular · dòng 1.20 |  | — | —
 | Chân thẻ (nút) | 265×44
ĐT 111×44 | chữ #5d5b72 | 15px Bold · dòng 1.20
ĐT 13px Bold · dòng 1.20 | bo 10px | nền trong suốt → #f0efff · chữ #5d5b72 → #5246f2 | Đi tới trang hiện tại — mở bài “be-giang-van-thu-luu-tru-k29-tphcm-10-2026”  [?p=be-giang-van-thu-luu-tru-k29-tphcm-10-2026]
 | Thẻ gợi ý tư vấn | Web ẩn
ĐT 358×146 | ĐT nền #5246f2 · chữ trắng #fff | ĐT 18px Regular · dòng 1.20 | ĐT bo 18px · đệm 16px | — | Nút trong thẻ mở form ngắn (xem CLASS-FORM)
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
CLASS-03
Cột phải (website) · khối giới thiệu (điện thoại)Xem trên webP2
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmWebsite: cột phải 340px ghim 2 chiều: hộp giới thiệu VTN (logo + 3 số liệu + NHẬN TƯ VẤN NGAY) · Ảnh mới (6 ảnh) · Khoá học có lớp gần đây.
2ThêmĐiện thoại: cột phải ẩn; đầu trang có khối giới thiệu kiểu trang cá nhân (avatar viền xanh chuối, 3 số liệu, tên, mô tả, 2 nút, hàng album tròn). Cuộn qua rồi cuộn lên → thanh thu gọn (avatar + tên + NHẬN TƯ VẤN) trượt xuống đầu màn hình. Số liệu “[số]” chờ VTN cung cấp.
Thông số bản dựng · 6 thành phần kích thước · màu · chữ · bo/bóng · rê chuột · bấm/link | 
 | Thành phần | Kích thước (rộng×cao) | Màu | Chữ | Bo góc · bóng · đệm | Khi rê chuột | Khi bấm / dẫn tới
 | Cột phải | 340×872
ĐT ẩn | chữ #333333 | 18px Regular · dòng 1.20 |  | icon/ảnh phóng to ×1.05 | —
 | Hộp giới thiệu VTN | 340×281
ĐT ẩn | nền trắng #fff · chữ #333333 | 18px Regular · dòng 1.20 | bo 20px · bóng 0 4px 14px xám #333 14% · đệm 22px | — | —
 | Số liệu | 93×24
ĐT ẩn | chữ #5246f2 | 20px Bold · dòng 1.20 |  | — | —
 | Nút NHẬN TƯ VẤN NGAY | 296×50
ĐT ẩn | nền #5246f2 · chữ trắng #fff | 18px Black · dòng 1.20 | bo 26px · đệm 0px 20px | nâng 2px · bóng → 0 6px 16px tím 28% · tối 8% 150ms | Mở form ngắn: Họ tên · SĐT · Khoá (tự điền) — xem CLASS-FORM
 | Ảnh mới | 96×96
ĐT ẩn | nền #f0efff |  | bo 8px | icon/ảnh phóng to ×1.05 | —
 | Link khoá có lớp gần đây | 296×38
ĐT ẩn | chữ #333333 | 15px Bold · dòng 1.20 | đệm 10px 0px | chữ #333333 → #5246f2 | Đi tới trang Khoá học — lọc sẵn danh mục “vtlt”  [khoa-hoc.html?cat=vtlt]
Đo trực tiếp trên bản dựng ở màn 1440px (dòng ĐT = màn 390px, chỉ ghi khi khác). Kích thước khung chữ thay đổi theo nội dung — giữ đúng cỡ chữ, đệm, bo góc.
CLASS-FORM
Nút “Nhận tư vấn” trên trang nàyXem trên webP1
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmMọi nút Nhận tư vấn trên trang mở form ngắn: Họ và tên · Số điện thoại · Khoá học đăng ký.
2Thêm“Khoá học đăng ký” tự điền theo nội dung đang xem (thẻ/trang bài → khoá của bài; đang lọc 1 khoá hoặc album theo khoá → khoá đó; còn lại để trống). Khách xoá & gõ tay được — ô nhập thường, không danh sách chọn.
3ThêmTự ghi NGUỒN vào dữ liệu, khách không thấy: “Lớp học thực tế · <vị trí nút> · <bài>” (vd “Lớp học thực tế · Cột phải · Giới thiệu VTN”).
4ThêmGửi xong như form Khoá học: “Đã nhận!…” → điện thoại tự mở Zalo 0382602840, máy tính hiện nút MỞ ZALO TƯ VẤN. Dòng “[Bản dựng] Nguồn ghi nhận” trong form chỉ để duyệt — bỏ khi lên web thật.
Popup & trạng thái
Các màn hình chỉ hiện khi bấm
POPUP-FORM
Popup “Nhận tư vấn ngay”P1
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmMọi nút NHẬN TƯ VẤN NGAY (chân trang, HOME-04, COURSE-04, trợ lý AI…) mở popup nền tím, rộng 642px, bo 40px. Trường: Họ và tên · Ngày tháng năm sinh · Giới tính · Số điện thoại · Khoá học đăng ký (điền sẵn theo nút đã bấm) · Email · nút NHẬN TƯ VẤN NGAY.
2ThêmKiểm tra Họ tên, SĐT (chỉ số, 9–11 số), Email; lỗi → viền đỏ + dòng nhắc, giữ dữ liệu; hợp lệ → “ĐANG GỬI…” → báo thành công. Đóng: nút ⊗ · bấm nền tối · phím Esc. Nền tối 55%, hộp hiện dần + trượt lên 16px 200ms.
POPUP-BLOG
Popup đọc bài (HOME-05, HOME-06)P2
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmBấm thẻ ở Trang chủ mở bài trong popup, cuộn bên trong: ảnh, tag, ngày, lượt xem, thời gian đọc, thanh tiến độ đọc, nội dung đọc thoáng (dòng 1.75, đoạn cách 22px, tiêu đề mục có vạch xanh chuối). Điện thoại: tấm trượt lên từ đáy, ảnh tràn ngang.
POPUP-AI
Popup trợ lý AIP2
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmMở khi Enter ở ô tìm kiếm với nội dung không có trong gợi ý, hoặc chọn “Hỏi trợ lý”. Kiểu Gemini: khung 940px (điện thoại gần toàn màn), đầu khung “Trợ lý Việt Tinh Nguyên · AI”; chưa chat → lời chào + 4 câu hỏi gợi ý.
2ThêmCâu hỏi người dùng = bong bóng tím nhạt bên phải; trả lời không bong bóng, có avatar, kèm khoá gợi ý + nút NHẬN TƯ VẤN NGAY. Ô nhập bo 20px tự cao (Enter gửi, Shift+Enter xuống dòng), nút gửi tròn (xám khi trống), dòng lưu ý “Trợ lý AI có thể nhầm lẫn…”.
SEARCH
Gợi ý tìm kiếmP1
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmGõ ≥2 ký tự: 3 nhóm Khoá học (≤5) · Bài viết & lớp học (≤3, có nhãn nhỏ cho bài Lớp học thực tế) · Hỏi trợ lý. Nhóm trống thì ẩn; phím ↑↓ chọn, Esc đóng. Từ ≤3 ký tự phải trùng nguyên âm tiết; bỏ từ hỏi (học phí, bao nhiêu…); hiểu viết tắt NVSP, CDNN, KTT, TLHD.
2ThêmChọn 1 khoá → trang Khoá học tự chọn đúng danh mục + điền khoá vào form. Điện thoại (thanh dính đáy): danh sách mở LÊN trên thanh.
MENU-MOBILE
Menu điện thoạiP2
Web dev hiện tạiWeb dev chưa có
Bản dựng (chuẩn)
1ThêmBấm ☰: menu trượt từ phải, nền tối phía sau, khoá cuộn trang; mục đang xem nền xanh chuối.
Asset — file hình để đưa vào website
