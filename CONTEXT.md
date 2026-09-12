# VTN Site — Domain Glossary

> Đây là từ điển ngôn ngữ miền (domain language). Mô tả khái niệm và quan hệ, không liệt kê đầy đủ field — bảng field chi tiết xem [docs/data-model.md](docs/data-model.md).

## Khoá học (Course)

Một khoá đào tạo / luyện thi chứng chỉ của VTN. Mỗi **Course** do **một** trường (`University`) cấp chứng chỉ và thuộc **một** danh mục (`Category`). Nội dung chuyên môn — giảng viên, thông tin khoá (đối tượng, chứng chỉ, hình thức, **học phí**), chương trình giảng dạy — viết tay bằng **Markdown** trong các field `instructors` / `info` / `syllabus`. Định danh bằng `slug` kebab-case. Học phí và "chứng chỉ do trường … cấp" **viết tay trong `info`**, không có field giá riêng và không tự suy từ `University`.

## Cohort (Đợt khai giảng)

Một đợt mở lớp cụ thể của một **Course**, **lồng trực tiếp** trong `Course.cohorts`. Gồm mã đợt (vd `"K34"`), ngày khai giảng dự kiến (`startDate`), và lịch học dạng free text (vd `"14 buổi, 18g30 – 21g30, T2-4-6"`). Trang `/khoa-hoc` chọn khoá theo `categoryId + universityId` rồi chọn `Cohort` theo `code`.

## Category / University

- **Category** — danh mục khoá học (vd "Văn thư lưu trữ"). `Course.categoryId` → `Category.id`.
- **University** — trường cấp chứng chỉ, có `shortName` (cho tab, có thể chứa `\n`) và `fullName`. `Course.universityId` → `University.id`.

## Headbanner

Ảnh banner lớn mở đầu trang (`HOME-01`, `COURSE-01`), cao 720px, tràn toàn khung. Headbanner là **một ảnh đã bake sẵn chữ** — headline, tagline và logo nằm trong pixel, không phải text HTML. Vì vậy mỗi trang có Headbanner phải kèm một `<h1>` **ẩn** (chỉ screen reader đọc được) mang đúng nội dung headline trong ảnh, để không mất SEO và không mất khả năng truy cập. Headbanner là một **carousel** (có thể nhiều slide); hiện mỗi trang mới chỉ có một slide nên không hiện dots/arrow.

_Phân biệt_: Headbanner (ảnh mở đầu trang) khác **Banner nghề nghiệp** (`HOME-07`) — banner 1200×384 nằm giữa trang, dùng làm CTA cảm xúc.

## Tìm kiếm khoá học (Course Search)

Ô tìm kiếm giúp người dùng tìm nhanh một **Course**. Gõ **từ 2 ký tự trở lên** thì lọc live tới đó, khớp **không phân biệt dấu và hoa thường** trên `title`, `summary`, nhãn `Category` và tên `University`; hiện tối đa **5–8 kết quả** trong **dropdown** ngay dưới ô search (mỗi dòng: tên khoá + tên trường).

**Submit** (nhấn Enter hoặc bấm icon kính lúp) đưa thẳng tới **kết quả khớp nhất** — không có trang danh sách kết quả riêng, vì `Course` không có route detail (xem ADR-0001/0002). Icon kính lúp **chỉ để submit search**, không phải lối mở chat.

Không khớp gì thì dropdown hiện thông báo trống kèm lối **chuyển thẳng nội dung đã gõ sang Trợ lý tư vấn AI**: bấm nút sẽ mở chat và **tự gửi đúng chuỗi đã gõ (verbatim)** làm câu hỏi đầu tiên để bot tư vấn ngay (không phải là "để lại lời nhắn cho Tư vấn viên" — bot tự trả lời, rồi mới escalate nếu cần). Đây là **lối vào Trợ lý tư vấn AI từ homepage**.

Course Search xuất hiện ở **hai chỗ**, khác nhau ở hành vi khi chọn kết quả:
- **Trên `/khoa-hoc`** — chọn kết quả **không điều hướng**, lái bộ chọn `categoryId + universityId` sẵn có để hiển thị khoá đó inline (xem **Course Detail View**).
- **Ở homepage** — chọn kết quả **điều hướng sang `/khoa-hoc?course=<slug>`** (deep-link), trang đích pre-select đúng khoá. Ô search là **một section riêng nằm dưới Headbanner**, không nằm đè lên hero; khi cuộn thì nó dính lại (desktop: floating đầu trang · mobile: bottom sticky bar).

_Tránh_: "filter", "bộ lọc" (đó là dãy tab Category/University/Cohort, khác với Course Search).

## Course Detail View (Trang chi tiết khoá học — inline)

Khu nội dung đầy đủ của **một** `Course` trên `/khoa-hoc`: ảnh, giảng viên, **Thông tin khoá học** (`info`), **Chương trình giảng dạy** (`syllabus`), form đăng ký. Khác với **BlogPost** (có route riêng `/blog/[slug]`), `Course` **không có route detail riêng** — khoá được xác định bằng cặp `(categoryId, universityId)` và hiển thị inline ngay trên `/khoa-hoc`. "Trang detail khoá học" trong hội thoại nghĩa là khu inline này, không phải một URL riêng. Có thể **deep-link** tới một khoá qua query param `/khoa-hoc?course=<slug>` (trang đọc `slug`, suy ra category+university để pre-select); đây là deep-link bằng query param, **không phải** route detail riêng.

## Countdown (Đếm ngược khai giảng)

Mỗi `Course` có `registrationDeadline` (ISO `YYYY-MM-DD`). **Nếu deadline ở tương lai**, khoá được đưa lên homepage ở card "Khám phá khoá học" kèm đồng hồ đếm ngược tới hạn đó. Đây là một trong các chỗ dùng màu `vtn-accent` (urgency) hợp lệ.

## BlogPost

Một bài viết tin tức, sự kiện, ưu đãi hoặc cộng đồng của VTN. Bao gồm:
- `title` — tiêu đề bài viết
- `categoryId` — thuộc **một** `BlogCategory` (4 mục cố định: `su-kien` "Sự kiện", `uu-dai` "Ưu đãi", `tin-tuc` "Tin tức", `cong-dong` "Cộng đồng")
- `excerpt` — tóm tắt ngắn, hiển thị trên card
- `publishedAt` — ngày đăng dạng ISO (`YYYY-MM-DD`); dùng để sort mới nhất
- `image` — URL ảnh
- `body` — nội dung đầy đủ dạng **Markdown** (render qua `components/site/markdown.tsx`)
- `hotOffer?` — chỉ dùng cho bài thuộc category `uu-dai` (xem **Ưu đãi**)
- `slug` — định danh URL-safe (vd `"giam-200k-khoa-hoc"`), dùng cho cả URL detail page lẫn popup

## Ưu đãi (hotOffer)

Bài blog thuộc category `uu-dai` được đánh dấu `hotOffer: true` sẽ xuất hiện ở khối "Ưu đãi hot" trên cả homepage (`HOME-06`) lẫn trang blog. "Ưu đãi" là một tag/khái niệm urgency — được phép dùng màu `vtn-accent`.

## Blog Preview Popup

Modal hiển thị nội dung đầy đủ của một **BlogPost** ngay trên homepage khi người dùng click vào news card, không cần điều hướng sang trang mới. Chỉ tồn tại ở homepage. Layout 1 cột: ảnh placeholder → tag + date → tiêu đề → body → nút "Đọc thêm" (link sang `/blog/[slug]`).

## News Card

Card hiển thị tóm tắt một **BlogPost**. Có hai biến thể:
- **Homepage card** (nền lime): click → mở **Blog Preview Popup**
- **Blog list card** (nền tím — `.primary-panel`): click → navigate sang `/blog/[slug]` (blog detail page)

Khối "Hôm nay có gì mới?" trên homepage (`HOME-05`) chỉ có **4 tab**: Mới nhất · Sự kiện · Ưu đãi · Tin tức. **Cộng đồng tuy là một `BlogCategory` hợp lệ nhưng cố tình không có tab riêng ở homepage** (theo handoff v1.0); bài cộng đồng vẫn hiện trong tab "Mới nhất" và lọc được đầy đủ ở trang `/blog`. Vì vậy danh sách tab của homepage là **liệt kê tường minh**, không sinh tự động từ `blogCategories` — đừng "sửa" thành vòng lặp qua toàn bộ category.

## Trợ lý tư vấn AI (Chat tư vấn)

Bot AI trong **chat modal** (mở qua `useChatModal()` — nút lime hero, lối "tư vấn" ở empty state của Course Search). Trả lời câu hỏi của người dùng **bằng tiếng Việt**, dựa **chỉ** trên dữ liệu khoá học hiện có (`Course` / `Cohort` / `Category` / `University`); không bịa thông tin ngoài dữ liệu. Khi thiếu dữ kiện (vd học phí không viết trong `info`) hoặc khi người dùng muốn đăng ký, **escalate** sang **Form đăng ký tư vấn** / **Tư vấn viên**. Chỉ giữ lịch sử hội thoại trong state của modal (không lưu DB).
_Tránh_: "chatbot", "trợ lý ảo" chung chung.

## Form đăng ký tư vấn

Form lead-capture trong `ConsultModal` (tiêu đề "Đăng ký khoá học", nút "NHẬN TƯ VẤN NGAY") — thu họ tên/SĐT/email và chuyển cho **Tư vấn viên** liên hệ lại. Khác với **Trợ lý tư vấn AI**: form không trả lời câu hỏi, chỉ ghi nhận thông tin để con người gọi lại.
_Tránh_: gọi chung là "chat" hay "tư vấn" — đây là form, không phải bot.

## Tư vấn viên

**Con người** của VTN gọi lại sau khi nhận thông tin từ **Form đăng ký tư vấn**. Phân biệt với **Trợ lý tư vấn AI** (bot tự động). Hotline: `038.260.2840`.

## Bảng màu thương hiệu (Brand palette)

Tông màu VTN lấy thẳng từ logo (`logo-nav.svg` chứa đúng ba màu này): **tím** `vtn-primary` (#5246F2 — màu chính: CTA chính, heading, active state) · **lime** `vtn-secondary` (#C6E217 — highlight, badge, nền icon, CTA phụ) · **đỏ cam** `vtn-accent` (#F24535 — chỉ dùng cho urgency: đếm ngược, ưu đãi, lỗi). Chữ nội dung là `vtn-ink` (#333333), nền trang `vtn-bg` (#f0efff), nền card phụ `vtn-surface` (#ECECF5).

Thương hiệu là **tím**, không phải xanh dương. Bảng màu xanh dương `vtn-blue` (#1e40af) là của bản thiết kế cũ, đã bị thay bởi bộ nhận diện trong *VTN Home/Course Dev Handoff v1.0* — xem [docs/adr/0005-handoff-v1-brand-palette.md](docs/adr/0005-handoff-v1-brand-palette.md). Chi tiết quy ước styling xem `AGENTS.md`.
