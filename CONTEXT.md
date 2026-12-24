# VTN Site — Domain Glossary

> Đây là từ điển ngôn ngữ miền (domain language). Mô tả khái niệm và quan hệ, không liệt kê đầy đủ field — bảng field chi tiết xem [docs/data-model.md](docs/data-model.md).

## Khoá học (Course)

Một khoá đào tạo / luyện thi chứng chỉ của VTN. Mỗi **Course** do **một** trường (`University`) cấp chứng chỉ và thuộc **một** danh mục (`Category`). Hai thông tin ngắn được hiển thị riêng trên thẻ khoá nên là **field văn bản thuần riêng**, không nằm trong Markdown: **Đối tượng học** (`audience`) và **Chứng chỉ** (`certificate` — câu viết tay, vd "do Trường ĐH KHXH&NV, ĐHQG-HCM cấp…", không tự suy từ `University`). Phần chuyên môn còn lại — giảng viên, thông tin khoá (hình thức, **học phí**), chương trình giảng dạy — viết tay bằng **Markdown** trong `instructors` / `info` / `syllabus`. **`slug` kebab-case là định danh duy nhất của Course** — mọi chỗ chọn/trỏ tới một khoá (danh mục, search, trang riêng `/khoa-hoc/<slug>`, form) đều đi qua `slug`, không qua cặp `(categoryId, universityId)` (xem ADR-0006). Học phí **viết tay trong `info`**, không có field giá riêng.

**Ngừng tuyển** — trạng thái của một Course mà VTN không còn mở nữa. Khoá ngừng tuyển biến khỏi dãy danh mục, Ô tìm kiếm và Trợ lý tư vấn AI, nhưng **không bị xoá**: trang của khoá vẫn còn (ghi rõ đã ngừng tuyển, kèm nút tư vấn), và các Nhật ký lớp học, Cảm nhận học viên trỏ tới nó vẫn nguyên vẹn. Một Course còn được dữ liệu khác trỏ tới thì không xoá được, chỉ ngừng tuyển được.
_Phân biệt_: "Ngừng tuyển" khác với "khoá chưa có **Đợt đang tuyển**" — khoá chưa có đợt vẫn đang mở, chỉ là chưa có lịch khai giảng.
_Tránh_: "xoá khoá", "ẩn khoá", "khoá đóng" khi ý là ngừng tuyển.

## Cohort (Đợt khai giảng)

Một đợt mở lớp cụ thể của một **Course**, **lồng trực tiếp** trong `Course.cohorts`. Gồm mã đợt (vd `"K34"`), ngày khai giảng dự kiến (`startDate`), hạn đăng ký, **số buổi học** (con số riêng — mỗi đợt có thể khác nhau), và lịch học dạng free text (vd `"14 buổi, 18g30 – 21g30, T2-4-6"`).

**Đợt đang tuyển** — trong các Cohort của một Course, đợt có ngày khai giảng **gần nhất ở tương lai**. Đây là đợt **duy nhất** người dùng thấy: số đợt hiện trong tên khoá (vd "Văn thư lưu trữ (Khóa 37)") và lịch học lấy từ đợt này; không có bộ chọn đợt. Khoá không còn đợt nào sắp khai giảng thì không hiện số đợt. Các đợt đã qua **vẫn giữ trong dữ liệu** — chúng là mốc để nhật ký lớp học (Lớp học thực tế) gắn "khoá · K".
_Tránh_: "khoá" để chỉ đợt (vd "Khoá 29") trong hội thoại kỹ thuật — "khoá" là Course, "đợt" là Cohort; chữ "Khóa 29" chỉ là cách hiển thị số đợt.

## Category / University

- **Category** — danh mục khoá học (vd "Văn thư lưu trữ"). `Course.categoryId` → `Category.id`.
- **Khoá đại diện (Featured course)** — mỗi **Category** có đúng **một** Course được đánh dấu làm đại diện. Bấm một danh mục (HOME-04, COURSE-03) là hiện khoá đại diện của nó. Các khoá khác cùng danh mục vẫn tồn tại và tới được qua **Ô tìm kiếm**, trang riêng `/khoa-hoc/<slug>` hoặc slider "Khoá học liên quan" — chỉ là không có lối chọn trực tiếp từ dãy danh mục. Một danh mục chưa có khoá nào thì hiện thông báo trống + nút tư vấn.
  _Tránh_: "khoá mặc định", "khoá chính" — dùng "khoá đại diện".
- **University** — trường cấp chứng chỉ, có `shortName` (cho tab, có thể chứa `\n`) và `fullName`. `Course.universityId` → `University.id`.

## Headbanner

Ảnh banner lớn mở đầu trang, tràn toàn khung. Có trên **mọi trang trừ Giới thiệu**: Trang chủ và Khoá học (tỉ lệ 1920:720), Blog và Bài viết (dùng chung banner Blog), Liên hệ và Lớp học thực tế (dải thấp 1920:340). Trên điện thoại (≤ 767px) luôn dùng **ảnh riêng cho điện thoại** (khung vuông hoặc dải thấp), không cắt từ ảnh ngang. **Ô tìm kiếm** luôn nằm đè lên Headbanner.

Headbanner là **một ảnh đã bake sẵn chữ** — headline, tagline và logo nằm trong pixel, không phải text HTML. Vì vậy mỗi trang có Headbanner phải kèm một `<h1>` **ẩn** (chỉ screen reader/Google đọc được) mang đúng nội dung headline trong ảnh (sửa ở Trang quản trị → Banner, cùng alt của từng slide). Ảnh có thể là ảnh có sẵn của site hoặc ảnh từ Thư viện ảnh. Headbanner là một **carousel**: nhiều slide thì có chấm + mũi tên, tự chuyển; chỉ một slide thì ẩn chấm và mũi tên.

_Phân biệt_: Headbanner (ảnh mở đầu trang) khác **Banner nghề nghiệp**.

## Banner nghề nghiệp (HOME-07)

Banner CTA cảm xúc nằm giữa trang chủ, tràn hết bề ngang (tỉ lệ 5:1), bấm vào dẫn tới `/khoa-hoc`. Có **hai chế độ**:
- **Hình + chữ** (mặc định) — ảnh nền **không có chữ** + mảng xanh lá do code vẽ + **chữ thật** (nhãn + tiêu đề ≤ 2 dòng). Sửa chữ không cần thiết kế lại ảnh, Google đọc được chữ. Mọi banner ở chế độ này có cùng hình dạng mảng xanh.
- **Chỉ hình** — ảnh đã thiết kế sẵn chữ (giống Headbanner); bắt buộc có alt mô tả đúng chữ trong ảnh.

Cả hai chế độ đều cần ảnh riêng cho website và cho điện thoại.

## Ô tìm kiếm (Site Search)

Ô tìm kiếm **duy nhất** của site, có mặt trên **mọi trang có Headbanner** (Trang chủ, Khoá học, Blog, Bài viết, Liên hệ, Lớp học thực tế), nằm **đè lên mép dưới Headbanner** (Liên hệ và Lớp học thực tế: nằm giữa banner). Không có ô tìm kiếm phụ nào khác trên trang. Khi cuộn qua: desktop nổi ở đầu trang · mobile dính đáy màn hình (cuộn xuống ẩn, cuộn lên hiện; đang gõ thì luôn hiện và nằm **ngay trên bàn phím ảo**, danh sách gợi ý không bao giờ tràn ra ngoài phần màn hình còn nhìn thấy).

Gõ **từ 2 ký tự trở lên** thì hiện dropdown gợi ý, khớp **không phân biệt dấu và hoa thường**, chia **3 nhóm** (nhóm trống thì ẩn):
- **Khoá học** — khớp **chỉ trên tên khoá**, tối đa **5**. Chọn → mở trang riêng của khoá `/khoa-hoc/<slug>` (ở mọi trang, kể cả `/khoa-hoc`).
- **Bài viết & lớp học** — **BlogPost** và bài **Lớp học thực tế** (có nhãn nhỏ phân biệt), tối đa **3**. Chọn → mở trang riêng của bài.
- **Hỏi trợ lý** — luôn có.

**Submit** (nhấn Enter hoặc bấm icon kính lúp):
1. Đang chọn một dòng gợi ý bằng phím ↑↓ → mở đúng dòng đó.
2. Chữ đã gõ **trùng chính xác tên một khoá** (bỏ qua dấu/hoa thường) → tới khoá đó.
3. Mọi trường hợp còn lại → mở **Trợ lý tư vấn AI** và **tự gửi đúng chuỗi đã gõ (verbatim)** làm câu hỏi đầu tiên.

Submit **không** tự đoán "kết quả khớp nhất": gõ "văn thư" rồi Enter là hỏi trợ lý, không phải nhảy vào khoá Văn thư đầu tiên — người gõ mà không chọn gợi ý được coi là đang đặt câu hỏi (chốt theo bản dựng v0.3, 25/10/2026; thay cho cách "khớp nhất" của PRD #62). Dropdown luôn có lối **"Hỏi trợ lý"** ở cuối. Đây là **lối vào Trợ lý tư vấn AI từ ô tìm kiếm**.

_Tránh_: "Course Search" (tên cũ — ô này giờ tìm cả bài viết); "filter", "bộ lọc" (đó là dãy danh mục).

## Course Detail View (Trang chi tiết khoá học)

Khu nội dung đầy đủ của **một** `Course`: ảnh, giảng viên, **Thông tin khoá học** (`info`), **Chương trình giảng dạy** (`syllabus`), form "Gọi lại cho tôi". Mỗi Course có **trang riêng `/khoa-hoc/<slug>`** (ADR-0011) — như **BlogPost** có `/blog/[slug]`: tên khoá là `<h1>`, có title/description riêng, JSON-LD `Course`, và có trong sitemap (chỉ khoá đang tuyển). Đây là **URL chính thức** của khoá: Ô tìm kiếm, Trợ lý tư vấn AI, Nhật ký lớp học và slider "Khoá học liên quan" trên trang riêng đều trỏ tới đây.
Trên `/khoa-hoc`, cùng khu này vẫn hiện **inline** dưới dãy danh mục: bấm danh mục → hiện khoá đại diện (ADR-0006); slider "Khoá học liên quan" ở đó đổi khoá tại chỗ.
Link cũ `/khoa-hoc?course=<slug>` chuyển hướng **308** sang `/khoa-hoc/<slug>`; slug lạ thì ở lại `/khoa-hoc`. Slug không có trong DB → `/khoa-hoc/<slug>` trả 404 — trừ **slug cũ** của một khoá đã đổi đường dẫn trong Trang quản trị: chuyển hướng **308** thẳng tới đường dẫn hiện tại (#165; bài viết `/blog/<slug>` cũng vậy).
Khoá **Ngừng tuyển**: trang riêng vẫn mở, ghi rõ "Khoá học này đã ngừng tuyển" kèm nút NHẬN TƯ VẤN NGAY, không hiện đợt/lịch khai giảng; không có trong sitemap.
"Trang detail khoá học" trong hội thoại nghĩa là trang `/khoa-hoc/<slug>`.

## Countdown (Đếm ngược đăng ký)

Hạn đăng ký (`registrationDeadline`) thuộc về **từng Cohort**, không thuộc Course. Đồng hồ đếm ngược luôn đếm tới hạn của **Đợt đang tuyển**: còn hạn thì khoá được đưa lên homepage ở card "Khám phá khoá học" kèm đồng hồ; đợt không có hạn hoặc đã hết hạn thì không hiện đồng hồ (khoá vẫn hiển thị bình thường). Khi đợt đang tuyển chuyển sang đợt kế, đồng hồ tự chuyển theo — không ai phải sửa tay. Đây là một trong các chỗ dùng màu `vtn-accent` (urgency) hợp lệ.

## BlogPost

Một bài viết tin tức, sự kiện, ưu đãi hoặc cộng đồng của VTN. Bao gồm:
- `title` — tiêu đề bài viết
- `categoryId` — thuộc **một** `BlogCategory` (5 mục cố định: `tin-tuc` "Tin tức", `su-kien` "Sự kiện", `uu-dai` "Ưu đãi", `cong-dong` "Cộng đồng", `thu-vien` "Thư viện" — bài dạng tài liệu/biểu mẫu tham khảo, vẫn là BlogPost Markdown bình thường, không có file đính kèm)
- `excerpt` — tóm tắt ngắn, hiển thị trên card
- `publishedAt` — ngày đăng dạng ISO (`YYYY-MM-DD`); dùng để sort mới nhất
- `image` — URL ảnh
- `body` — nội dung đầy đủ dạng **Markdown** (render qua `components/site/markdown.tsx`)
- `hotOffer?` — chỉ dùng cho bài thuộc category `uu-dai` (xem **Ưu đãi**)
- `slug` — định danh URL-safe (vd `"giam-200k-khoa-hoc"`), dùng cho cả URL detail page lẫn popup
- **hashtag** — vài chủ đề gắn tay (vd `#nvsp`); bấm → danh sách bài cùng chủ đề.

**Bài viết liên quan** của một bài: ưu tiên bài **cùng chuyên mục và trùng hashtag**, rồi tới bài mới nhất.

**Lượt xem** và **đánh giá sao** có trong thiết kế nhưng **cố tình chưa hiển thị**: site chưa có nơi đếm thật, và hiện số nhập tay là số liệu giả. Chỉ bật khi có cơ chế đếm/lưu thật.

## Nhật ký lớp học (Lớp học thực tế)

Một bài ghi lại một **sự kiện thật của một lớp**: thuộc một trong bốn **loại** — Khai giảng · Bế giảng · Trao chứng chỉ · Buổi học. Mỗi bài trỏ tới **một Course** (theo `slug`) và **một Cohort** (theo mã đợt) — kể cả đợt đã qua; kèm ngày, địa điểm/hình thức, số học viên, chứng chỉ và bộ ảnh. Mỗi bài có trang riêng `/lop-hoc-thuc-te/[slug]`. "Lớp học thực tế" là tên **trang** tập hợp các bài này (Bảng tin · Thư viện ảnh · Cảm nhận học viên); nội dung thường được chuyển từ Fanpage theo khung cố định.

- **Thư viện ảnh** — không phải thực thể riêng: chỉ là cách nhóm ảnh của các Nhật ký lớp học theo khoá hoặc theo tháng.
- **Cảm nhận học viên** — lời nhận xét của một học viên: tên viết tắt · nghề · khoá. **Chỉ đăng khi học viên đã đồng ý.**

Dải "Lớp học gần đây" ở trang chủ (HOME-08) là các Nhật ký lớp học mới nhất.
_Phân biệt_: Nhật ký lớp học **không phải BlogPost** — không có BlogCategory, không có hotOffer; và **Thư viện ảnh** khác chuyên mục Blog "Thư viện".
_Tránh_: "album" như một thứ được tạo riêng; "bài blog lớp học".

## Ưu đãi (hotOffer)

Bài blog thuộc category `uu-dai` được đánh dấu `hotOffer: true` sẽ xuất hiện ở khối "Ưu đãi hot" trên cả homepage (`HOME-06`) lẫn trang blog. "Ưu đãi" là một tag/khái niệm urgency — được phép dùng màu `vtn-accent`.

## Blog Preview Popup

Modal hiển thị nội dung đầy đủ của một **BlogPost** ngay trên homepage khi người dùng click vào news card (HOME-05) hoặc thẻ ưu đãi (HOME-06), không cần điều hướng sang trang mới. Chỉ tồn tại ở homepage. Nội dung cuộn bên trong popup, có thanh tiến độ đọc; trên điện thoại là tấm trượt lên từ đáy. Không có nút "Đọc nhanh" riêng — bấm cả thẻ là mở.

## News Card

Card hiển thị tóm tắt một **BlogPost**. Có hai biến thể:
- **Homepage card** (HOME-05, và thẻ Ưu đãi hot HOME-06): click → mở **Blog Preview Popup**
- **Blog list card** (trang `/blog`, Bài viết liên quan): click → navigate sang `/blog/[slug]` (blog detail page)

Khối "Hôm nay có gì mới?" trên homepage (`HOME-05`) chỉ có **4 tab**: Mới nhất · Sự kiện · Ưu đãi · Tin tức. **Cộng đồng và Thư viện tuy là `BlogCategory` hợp lệ nhưng cố tình không có tab riêng ở homepage** (theo handoff v1.0 và bản dựng v0.3); bài của hai mục này vẫn hiện trong tab "Mới nhất" và lọc được đầy đủ ở trang `/blog`. Vì vậy danh sách tab của homepage là **liệt kê tường minh**, không sinh tự động từ `blogCategories` — đừng "sửa" thành vòng lặp qua toàn bộ category.

## Trợ lý tư vấn AI (Chat tư vấn)

Bot AI trong **chat modal** (mở qua `useChatModal()` — từ **Ô tìm kiếm**: nhóm "Hỏi trợ lý" hoặc Enter không trùng tên khoá). Trả lời câu hỏi của người dùng **bằng tiếng Việt**, dựa **chỉ** trên dữ liệu khoá học hiện có (`Course` / `Cohort` / `Category` / `University`); không bịa thông tin ngoài dữ liệu. Khi thiếu dữ kiện (vd học phí không viết trong `info`) hoặc khi người dùng muốn đăng ký, **escalate** sang **Popup "Nhận tư vấn ngay"** (tạo **Lead**) / **Tư vấn viên**. Chỉ giữ lịch sử hội thoại trong state của modal (không lưu DB).
_Tránh_: "chatbot", "trợ lý ảo" chung chung.

## Lead (Yêu cầu tư vấn)

Một lần khách để lại thông tin để **Tư vấn viên** gọi lại. Bắt buộc: **họ tên** + **số điện thoại**; tuỳ chọn: ngày sinh, giới tính, email, **khoá quan tâm**. Mọi Lead đều mang **Nguồn** — khách không thấy, ghi theo mẫu "trang · vị trí nút · bài" (vd "Lớp học thực tế · Cột phải · Giới thiệu VTN") — để VTN biết lead đến từ đâu. Mọi Lead đổ về **một** nơi lưu chung; form nào không hỏi trường nào thì trường đó để trống.

Có **ba form thu Lead**, khác nhau ở số trường và chỗ đặt, không khác nhau về bản chất:
- **Form "Gọi lại cho tôi"** — khung ghim cạnh **Course Detail View**: chỉ họ tên + SĐT, khoá quan tâm tự gắn theo khoá đang xem. Gửi xong mời khách mở Zalo tư vấn.
- **Popup "Nhận tư vấn ngay"** — mở từ mọi nút NHẬN TƯ VẤN NGAY (footer, HOME-04, Trợ lý AI…): đủ 6 trường, khoá điền sẵn theo nút đã bấm.
- **Form Lớp học thực tế** — họ tên, SĐT, khoá (tự điền theo bài/bộ lọc đang xem, khách sửa tay được). Gửi xong như form "Gọi lại cho tôi".

Khác với **Trợ lý tư vấn AI**: form không trả lời câu hỏi, chỉ ghi nhận để con người gọi lại.
**Mỗi lần gửi form là một Lead**, kể cả khi cùng một người gửi nhiều lần: mỗi Lead giữ Nguồn riêng của lần gửi đó. Các Lead **cùng số điện thoại** được xem như cùng một khách khi Tư vấn viên xử lý (nhóm lại để không gọi trùng), nhưng không gộp làm một.
**Trạng thái Lead** (Tư vấn viên đặt trên màn Lead của Trang quản trị, mặc định theo O6): **Mới** → **Đã liên hệ** → **Đã đăng ký** / **Không liên lạc được** / **Không quan tâm**. Lead cùng SĐT gửi lại chưa tới 24 giờ sau lần trước mang cảnh báo **Gửi lại trong 24 giờ**.
**Hẹn gọi lại** — giờ Tư vấn viên định gọi tiếp cho một Lead đã gọi (Đã liên hệ hoặc Không liên lạc được). Tới ngày hẹn, Lead hiện lại ở Tổng quan; ghi kết quả cuộc gọi là xong lịch hẹn đó. Khác form **"Gọi lại cho tôi"** của khách trên site.
_Tránh_: "Form đăng ký tư vấn" (tên cũ, chỉ một form); gọi chung là "chat" hay "tư vấn"; "khách hàng" khi ý là một Lead.

## Tư vấn viên

**Con người** của VTN gọi lại sau khi nhận một **Lead**. Phân biệt với **Trợ lý tư vấn AI** (bot tự động). Hotline: `038.260.2840`.

## Bảng màu thương hiệu (Brand palette)

Tông màu VTN lấy thẳng từ logo (`logo-nav.svg` chứa đúng ba màu này): **tím** `vtn-primary` (#5246F2 — màu chính: CTA chính, heading, active state) · **lime** `vtn-secondary` (#C6E217 — highlight, badge, nền icon, CTA phụ) · **đỏ cam** `vtn-accent` (#F24535 — chỉ dùng cho urgency: đếm ngược, ưu đãi, lỗi). Chữ nội dung là `vtn-ink` (#333333), nền trang `vtn-bg` (#f0efff), nền card phụ `vtn-surface` (#ECECF5).

Thương hiệu là **tím**, không phải xanh dương. Bảng màu xanh dương `vtn-blue` (#1e40af) là của bản thiết kế cũ, đã bị thay bởi bộ nhận diện trong *VTN Home/Course Dev Handoff v1.0* — xem [docs/adr/0005-handoff-v1-brand-palette.md](docs/adr/0005-handoff-v1-brand-palette.md). Chi tiết quy ước styling xem `AGENTS.md`.

## Trang quản trị (CMS)

**Trang quản trị** là nơi nhân viên VTN tự nhập và sửa nội dung của site: khoá học và đợt, bài viết, nhật ký lớp học, banner, thông tin công ty. Trong tài liệu của khách và anh Hiệp gọi là "CMS"; khi họ ghi "lấy từ CMS", hiểu là "lấy từ dữ liệu, VTN sửa được, không hard-code trong giao diện". (Từ #155 đã có khung đăng nhập ở `/admin`; các màn sửa nội dung làm dần.)
_Tránh_: "backend", "admin panel" trong tài liệu gửi khách — dùng "Trang quản trị".

- **Quản trị viên** — người dùng Trang quản trị có toàn quyền, kể cả người dùng, cài đặt site, trang pháp lý. Quản trị viên đầu tiên được tạo bằng lệnh `pnpm admin:create` (không có trang đăng ký công khai).
- **Biên tập viên** — nhân viên VTN đăng nhập Trang quản trị để soạn và xuất bản nội dung. Khác với **Tư vấn viên** (người gọi lại Lead); một người có thể kiêm cả hai vai.
- **Bản nháp** — phiên bản đang soạn của một mục nội dung, khách chưa thấy. Sửa một mục đã đăng cũng tạo bản nháp; bản đang chạy trên site giữ nguyên cho tới khi xuất bản.
- **Xuất bản** — hành động đưa bản nháp thành bản khách nhìn thấy trên site. Chỉ xuất bản mới làm site thay đổi; "Lưu" chỉ lưu bản nháp.
- **Xem trước** — xem bản nháp đúng như giao diện thật trước khi xuất bản.
- **Lịch sử** — các bản đã từng xuất bản của một mục; khôi phục được bản cũ.
- **Tổng quan** — trang đầu của Trang quản trị: lịch hẹn gọi lại hôm nay, Lead mới, nháp đang dở, đợt sắp hết hạn đăng ký (mỗi người chỉ thấy phần mình có quyền).
- **Nhật ký hoạt động** — danh sách ai đã xuất bản / khôi phục / xoá nội dung, xử lý Lead, đổi tài khoản, lúc nào; chỉ Quản trị viên xem. Khác **Nhật ký lớp học** (nội dung trên site).
- **Gỡ xuống** — đưa một mục đã xuất bản (bài viết, nhật ký lớp học…) ra khỏi site mà vẫn giữ nội dung, có thể xuất bản lại. Với Course, việc tương ứng là **Ngừng tuyển**.

_Tránh_: "publish" / "đăng" / "lưu" lẫn lộn — "Lưu" là lưu nháp, "Xuất bản" là lên site.

## Môi trường

- **Production** — site thật khách truy cập, và là **nguồn nội dung thật duy nhất**: Biên tập viên soạn và xuất bản ngay trên production.
- **Staging** — bản sao dùng để thử **phiên bản code mới** trước khi lên production; nội dung ở đây là bản sao, sửa không ảnh hưởng site thật. Lead trên staging không phải Lead thật.
_Tránh_: "demo" để chỉ staging — "bản demo" là bản trình duyệt giao diện trên Vercel của giai đoạn review UI/UX.
