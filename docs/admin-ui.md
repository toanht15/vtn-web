# Quy ước giao diện Trang quản trị

Mọi màn của Trang quản trị (issue cha #154) theo tài liệu này. Thuật ngữ lấy từ `CONTEXT.md`; cơ chế
Nháp / Xuất bản / Xem trước / Lịch sử ở `docs/plan/production-plan.md` §7.2.

**Nguồn:** khung và cách lưu chốt ngày 17/12/2026 (biến thể A trong 3 prototype: bảng, tab, lưu tay). Diện mạo chốt
ngày 23/12/2026: **Mẫu D**, một màu nhấn trên nền trung tính, bốn theme (ADR-0013, `docs/plan/admin-redesign.md`).

Người dùng là nhân viên VTN không rành kỹ thuật. Lưu tay, kèm một dòng trạng thái luôn hiện, khó nhầm "đã lưu" với
"đã lên site" hơn tự lưu. Năm điều mọi màn phải giữ: gọi Lead nhanh; mở ra biết ngay việc cần làm; bấm gì cũng có phản
hồi; các màn cùng một dáng; không mất dữ liệu đang nhập.

## 1. Khung và màu

- **Từ 1024px:** menu trái là ô nổi, rộng 242px. Khu xếp theo nhóm có tiêu đề: Tổng quan, Lead · Nội dung · Phân loại ·
  Hệ thống (`lib/admin/nav.ts`). Lead kèm số Lead cần gọi ngay (Mới, hoặc đã tới giờ hẹn), tự cập nhật. Khu nào không có quyền thì **ẩn hẳn**, nhóm
  rỗng ẩn theo. Dưới cùng: nút đổi màu, tên, vai trò, Đăng xuất.
- **Dưới 1024px:** thanh dưới đáy gồm Tổng quan, Lead, Khoá học, Thêm. "Thêm" mở bảng từ đáy có các khu còn lại, màu,
  Đăng xuất. Thứ gì dính ở đáy màn hình phải cộng `var(--ad-bottom)`.
- **Bề rộng:** màn danh sách và trang sửa `max-w-310` (1240px); trang chỉ đọc `max-w-4xl`.
- **Màu chỉ lấy từ class `ad-*`** (`app/admin-theme.css`). Không viết `vtn-*`, `neutral-*`, `white`, mã hex trong
  màn admin: màu đó không đổi theo theme. `lib/admin/theme.test.ts` chặn việc này và đo tương phản AA của cả bốn theme.

| Class | Dùng cho |
|---|---|
| `bg-ad-g` · `bg-ad-s` · `bg-ad-s2` | nền trang · ô nội dung · nền phụ, dòng đang rê chuột |
| `text-ad-t` · `text-ad-m` | chữ chính · chữ phụ |
| `bg-ad-p` + `text-ad-pt` | nút chính |
| `text-ad-a` · `bg-ad-soft` | link, mục đang chọn · nền của mục đang chọn (chữ trên nền này luôn là `ad-a`) |
| `border-ad-ln` · `border-ad-in` | đường kẻ · viền ô nhập |
| `text-ad-red` | **chỉ** gấp, thiếu, lỗi, xoá |

- **Theme:** Tím VTN (mặc định), Xanh biển, Xanh lá, Ban đêm. Mỗi người tự chọn, lưu ở `users.admin_theme`, đăng nhập
  máy nào cũng giữ. Thêm theme: một dòng trong `ADMIN_THEMES` (`lib/admin/theme.ts`), một khối biến trong CSS, và một
  migration nới CHECK.
- **Một nhóm chỉ một nút tô đậm.** Nút còn lại dùng `outline`, `soft` hoặc `ghost`.
- **Hình khối:** ô nội dung bo 24px, không viền, không đổ bóng. Nút và tab hình viên thuốc, cao 44px. Ô nhập bo 14px.
- **Chữ:** Roboto. Tiêu đề trang 34px (28px trên điện thoại), nội dung 15px, chú thích 14px. Không dưới 14px.
- **Component dùng chung** ở `lib/admin-kit/ui` (Button, Input, Select, Textarea, Label, Dialog, StatusDot…), không
  lấy từ `components/ui` của site. Tiêu đề, link về, đầu trang: `components/admin/page-header.tsx`.

## 2. Trạng thái nội dung

Luôn là **chấm kèm chữ** (`StatusDot`), không bao giờ chỉ có màu:

| Trạng thái | Nghĩa | Chấm |
|---|---|---|
| **Đã xuất bản** | Khách đang thấy đúng bản này | đặc, màu chữ |
| **Có thay đổi chưa xuất bản** | Có nháp khác bản trên site; khách vẫn thấy bản cũ | đặc, màu nhấn |
| **Nháp** | Chưa từng xuất bản, chưa có trên site | rỗng |
| **Ngừng tuyển** / **Gỡ xuống** | Khoá rời danh mục (D18) / bài, nhật ký rời site | xám |

Trong bảng dùng nhãn ngắn ("Có thay đổi", "Nháp"). Ở tiêu đề trang sửa dùng nhãn đầy đủ. Lead và Người dùng cùng dáng
này (`lead-badges.tsx`, `user-status-badge.tsx`).

## 3. Màn danh sách

Mẫu: `Khoá học`. Các khu khác (Bài viết, Nhật ký, Banner, Lead…) theo cùng mẫu.

- **Đầu trang:**
  - Bên trái: tiêu đề và một câu hướng dẫn ngắn (vd "Sửa xong bấm Xuất bản thì khách mới thấy.").
  - Bên phải: nút chính `+ Thêm …`.
- **Lọc theo trạng thái:** hàng tab viên thuốc (`StatusTabs`), mỗi tab kèm số lượng ("Tất cả · Có thay đổi · Nháp ·
  Đã xuất bản · Ngừng tuyển"). Tab "Có thay đổi" đứng thứ hai, vì đó là việc đang dở. Bên phải hàng tab
  là ô tìm theo tên. Bộ lọc riêng của từng khu (chuyên mục, nguồn Lead) đặt cạnh ô tìm.
- **Bảng:**
  - Một dòng một mục, **bấm cả dòng để mở**.
  - Cột đầu là tên, thêm được ảnh nhỏ (`media`) và một dòng phụ (`sub`). Khoá học: ảnh, tên kèm ★ nếu là khoá đại
    diện, danh mục ở dòng phụ. Sau đó là các cột nghiệp vụ, ví dụ **Đợt đang tuyển** (mã · hạn, dòng dưới là số ngày
    còn lại, đỏ khi còn 7 ngày trở xuống; tính bằng đúng hàm của site). Rồi đến Trạng thái và **Sửa lần cuối**.
  - Cột không cần trên điện thoại đặt `wideOnly`, để bảng vừa màn 375px mà không phải kéo ngang.
  - Không đặt nút hành động trên từng dòng. Xoá, Ngừng tuyển, Gỡ xuống nằm trong trang sửa.
- **Danh sách rỗng:** một câu nói rõ vì sao rỗng ("Chưa có khoá nào ở trạng thái Nháp"), cùng nút thêm
  nếu có.
- Danh sách quá 50 dòng thì phân trang ở server. Sắp xếp mặc định: sửa gần nhất lên trước.

## 4. Màn sửa

- **Đầu trang:** link "← Khoá học" về danh sách, rồi tiêu đề là tên mục kèm trạng thái đầy đủ.
- **Hai cột từ 1280px:** form bên trái; bên phải là ô Lưu và xuất bản (§5) và ô **Khách đang thấy trên site**
  (`LiveTile`, prop `live` của `EntityEditor`): bản đang chạy, không phải bản đang sửa. Hẹp hơn thì ô này xuống dưới form.
- **Tab** viên thuốc chia nhóm trường. Tab nào chứa danh sách con thì ghi số lượng, ví dụ `Đợt (3)`. Khoá
  học có các tab: **Thông tin chung · Giới thiệu & chương trình · Đợt · Ảnh · Lịch sử**. Mọi tab nằm trên
  cùng một trang, chung một form: chuyển tab không làm mất dữ liệu đang sửa.
- **Form:**
  - Một cột trong thẻ trắng. Hai trường ngắn liên quan (Danh mục / Trường) được đặt cạnh nhau.
  - Nhãn đặt trên ô. Gợi ý viết bằng chữ xám dưới ô, nói **hậu quả** của trường ("Đổi đường dẫn thì link
    cũ tự chuyển sang link mới.", "Chọn khoá này sẽ bỏ chọn khoá đại diện hiện tại.").
  - Checkbox có hai dòng: dòng đậm là việc, dòng xám là hậu quả.
- **Trường Markdown** (giới thiệu, chương trình, giảng viên, thân bài viết, trang pháp lý): dùng trình soạn
  Tiptap (D5). Thanh công cụ giới hạn ở Đậm, Nghiêng, Tiêu đề, Danh sách, Danh sách số, Liên kết.
- **Danh sách con** (Đợt, ảnh của nhật ký): bảng nhỏ sửa tại chỗ, có `+ Thêm …` ở dưới và nút xoá từng
  dòng. Phần tử có nhiều ô (slide, FAQ, mạng xã hội) thì mỗi phần tử một thẻ: `components/admin/sub-list.tsx`.
  - Dòng **đang tuyển** nền khác, ghi "Đang tuyển · còn N ngày".
  - Dòng đã hết hạn để chữ xám.
  - Danh sách rỗng thì ghi hậu quả ("Khoá không có đợt đang tuyển sẽ không hiện đếm ngược trên site.").
- **Ảnh:** chọn từ Thư viện ảnh, không upload thẳng trong form. Hiện cỡ ảnh mong muốn (vd 1080 × 1080).
  Ô **alt bắt buộc** nằm ngay dưới ảnh.
- **Lịch sử:** tab cuối. Mỗi lần Xuất bản là một dòng (người · lúc · tóm tắt các trường đổi), kèm nút
  **Khôi phục**. Khôi phục tạo nháp, không lên site ngay (plan §7.2).

## 5. Lưu, Xem trước, Xuất bản

**Ô "Lưu và xuất bản"** (`ActionBar`) luôn hiện trên mọi tab: từ 1280px là ô dính đầu cột phải, hẹp hơn là thanh dính ở
đáy.

- **Dòng trạng thái**, gồm một chấm màu và một câu. Chỉ có 4 câu sau:
  - (chấm đỏ) `Có thay đổi chưa lưu`: còn sửa trong trình duyệt mà chưa lưu.
  - (chấm màu nhấn) `Đã lưu nháp lúc HH:MM · khách chưa thấy`.
  - (chấm màu chữ) `Đã xuất bản · khách đang thấy bản này`: ngay sau khi Xuất bản.
  - (chấm màu chữ) `Khớp với bản trên site`.
- **Nút:** `Xuất bản` (nút chính), `Lưu nháp` và `Xem trước` (viền).
  - `Lưu nháp` mờ khi không có gì chưa lưu.
  - `Xuất bản` mờ khi bản trên site đã khớp.
- **Lưu tay, không tự lưu.** Lưu nháp chỉ kiểm tra nhẹ (cho phép thiếu trường), xong hiện toast
  "Đã lưu nháp. Khách chưa thấy thay đổi."
- **Xuất bản** mở hộp xác nhận:
  - Tiêu đề "Xuất bản lên site?".
  - Danh sách **các trường đã đổi** so với bản trên site.
  - Dòng chú thích "Bản hiện tại được lưu vào Lịch sử, khôi phục được."
  - Hai nút Huỷ / Xuất bản.

  Nếu còn thay đổi chưa lưu thì Xuất bản lưu luôn. Validate đầy đủ mà lỗi thì không mở hộp: chuyển tới tab
  có lỗi, báo lỗi dưới từng ô, tab có lỗi có dấu đỏ. Xuất bản thành công hiện toast "Đã xuất bản. Site đã
  cập nhật."
- **Xem trước** mở **tab mới** với trang thật của site ở `draftMode`, dùng dữ liệu nháp đã lưu. Còn thay
  đổi chưa lưu thì hỏi lưu nháp trước.
- **Rời trang khi còn thay đổi chưa lưu** (bấm sidebar, breadcrumb, đóng tab): hiện hộp "Bạn có thay đổi
  chưa lưu" với ba nút `Bỏ thay đổi` (chữ đỏ) · `Ở lại` · `Lưu nháp rồi rời` (chính). Đóng tab hay reload
  thì dùng hộp mặc định của trình duyệt (`beforeunload`).
- **Rời trang khi còn ảnh đang tải lên** (#252, Thư viện ảnh): hộp "Còn ảnh đang tải lên" với hai nút `Rời trang` (chữ
  đỏ) · `Ở lại` (chính). Tải xong khi hộp đang mở thì hộp tự đóng.
- **Hai người cùng sửa:** lưu đè bản cũ hơn bị từ chối (plan §7.2). Khi đó hiện hộp: "Minh vừa lưu bản mới
  hơn lúc HH:MM. Tải lại để xem; thay đổi của bạn sẽ mất nếu không chép ra." Không tự gộp.
  Bấm lại sau khi mất mạng mà bản mới hơn là của chính lần lưu trước thì lưu tiếp, không hiện hộp này (#250).
- **Mục bị xoá khi đang sửa** (#251): hiện hộp "Mục này đã bị xoá" với hai nút `Ở lại để chép` · `Về danh sách`. Lưu
  hay Xuất bản không tạo lại mục đã xoá.

- **Hết phiên khi đang sửa** (#248): không rời trang, không mất gì trên form. Hiện hộp "Phiên đăng nhập đã hết" với nút
  `Đăng nhập ở tab mới`; đăng nhập xong quay lại tab cũ bấm lại. Lỗi mạng vẫn là khung đỏ "Không lưu được. Kiểm tra
  kết nối mạng rồi thử lại." Ô Alt mặc định ở Thư viện ảnh cũng theo quy ước này; câu lỗi hiện dưới ô (#249).

## 6. Hành động nguy hiểm

Gồm Xoá, Ngừng tuyển, Gỡ xuống, Khoá tài khoản.

- Đặt **cuối tab Thông tin chung** trong một ô riêng, tiêu đề đỏ "Vùng nguy hiểm", nút viền đỏ (`danger-outline`).
- Mỗi hành động có một câu hậu quả.
- Luôn có hộp xác nhận nêu đúng tên mục. Không bắt gõ lại tên.
- Nếu DB chặn (khoá đang được Nhật ký trỏ tới, ảnh đang dùng) thì nói rõ đang bị dùng ở đâu, kèm link.

## 7. Phản hồi, thông báo, lỗi

- **Bấm là thấy ngay:** link trong admin đặt `<LinkPending />` bên trong; trang mới chưa tới sau một nhịp thì nội dung
  đổi sang khung chờ (`PageContent`, `skeletons.tsx`). **Không thêm `loading.tsx`:** nó làm form hiện ra trước khi nhận
  được thao tác (chữ gõ sớm bị mất) và trang 404 trả về mã 200. Nút đang chạy thì mờ và đổi chữ ("Đang lưu…").
- **Thông báo (toast)** góc dưới phải, trên điện thoại ở đầu màn; tự tắt; chỉ dùng cho việc vừa làm xong. Việc có hiệu
  lực ngay mà đảo lại được thì kèm nút **Hoàn tác** (6 giây).
- **Lỗi** hiện tại chỗ: dưới ô (lỗi trường) hoặc khung đỏ đầu form (lỗi chung). Ngoại lệ: thao tác một chạm không có
  form (đổi trạng thái Lead, đổi màu) báo lỗi bằng toast và trả màn về như cũ.
- **Lời nhắn** tiếng Việt, nói việc người dùng làm được ("Thiếu mô tả ảnh (alt)"), không đưa mã lỗi kỹ thuật.
- **Chuyển động** ngắn (120–200ms), tắt khi máy đặt giảm chuyển động.

## 8. Khác

- **Thuật ngữ** theo `CONTEXT.md`: Xuất bản (không "Publish"), Đợt (không "Cohort"), Ngừng tuyển, Gỡ
  xuống, Khoá đại diện, Lead.
- **Ngày giờ** dạng `dd/MM HH:mm` trong năm hiện tại, `dd/MM/yyyy` cho ngày khác năm. Giờ Việt Nam.
- **Bàn phím:** dùng được hoàn toàn bằng bàn phím, viền focus do `app/admin-theme.css` vẽ chung (component
  không tự khai class focus). Dòng bảng có `<a>` hoặc nút thật, không
  chỉ `onClick` trên `<tr>`.
- **Hộp thoại:** dùng `lib/admin-kit/ui/dialog.tsx`; `<DialogContent sheet>` thành bảng từ đáy dưới 1024px. Đóng hộp thì focus tự về nút vừa mở (#228), tên dài tự ngắt dòng
  (#218); màn mới không phải làm thêm gì.
- **Điện thoại:** Tổng quan và Lead được làm riêng cho điện thoại (gọi, ghi kết quả bằng một tay). Màn khác dùng được:
  không trượt ngang cả trang, chỗ bấm từ 44px.
  Khung cuộn của bảng cần `relative`, không thì chữ ẩn `sr-only` trong bảng làm cả trang trượt ngang (#242).
- **Admin không index:** `noindex`, không vào sitemap (#155).

## 9. Gọi Lead

`LeadCall` và `LeadStatusPicker` (`components/admin/lead-call.tsx`), dùng ở mọi nơi hiện Lead cần gọi:

- Bấm **Gọi** mở ứng dụng gọi, rồi hỏi kết quả. Máy tính: số và các nút `Đã liên hệ`, `Không liên lạc được`, `Hẹn gọi lại`
  ngay tại chỗ. Điện thoại: bảng "Cuộc gọi thế nào?" từ đáy, vẫn còn khi trình duyệt tải lại trang lúc đang gọi.
- `Hẹn gọi lại` mở các giờ gợi ý: bấm một giờ là lưu luôn kết quả và lịch hẹn. Giờ đã tới mà chưa gọi thì ghi "Tới hẹn", màu đỏ.
- Chọn trạng thái là **lưu ngay**, kèm Hoàn tác. Mọi lần đổi đều vào Lịch sử.
- Mỗi lần đổi gửi kèm trạng thái và lịch hẹn đang thấy; người khác vừa đổi thì bị từ chối, không ghi đè.
- Trên máy chỉ giữ **id** của Lead đang gọi (sessionStorage), không giữ tên hay số điện thoại.
