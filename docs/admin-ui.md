# Quy ước giao diện Trang quản trị

Mọi màn của Trang quản trị (issue cha #154) theo tài liệu này. Thuật ngữ lấy từ `CONTEXT.md`; cơ chế
Nháp / Xuất bản / Xem trước / Lịch sử ở `docs/plan/production-plan.md` §7.2.

**Nguồn:** chốt ngày 17/12/2026 sau khi so 3 prototype trên màn Khoá học. Chọn **biến thể A** (sidebar +
bảng + tab + thanh Xuất bản cố định dưới đáy, lưu tay). Hai biến thể bị loại:
- B: danh sách–chi tiết, tự lưu nháp.
- C: bảng cột theo trạng thái, xem trước trực tiếp cạnh form.

Lý do chọn A: người dùng là nhân viên VTN không rành kỹ thuật. Lưu tay, kèm một dòng trạng thái luôn hiện,
khó nhầm "đã lưu" với "đã lên site" hơn tự lưu. Bảng và tab cũng là mẫu quen thuộc, agent làm đồng đều
được trên 11 khu.

## 1. Khung

- **Sidebar trái cố định, rộng 240px, nền trắng.** Từ trên xuống có:
  - Tên "VTN · Quản trị".
  - Danh sách khu theo thứ tự plan §7.1: Tổng quan, Khoá học, Danh mục, Trường, Bài viết, Lớp học thực tế,
    Banner, Thư viện ảnh, Lead, Cài đặt site, Người dùng, Nhật ký hoạt động. Khu nào người dùng không có
    quyền thì **ẩn hẳn**, không để mờ.
  - Dưới cùng: tên người đăng nhập, vai trò, nút Đăng xuất.
- **Mục đang mở:** nền `vtn-primary/10`, chữ `vtn-primary` đậm.
- **Nội dung:** bên phải, nền `neutral-50`, giới hạn `max-w-6xl` cho danh sách và `max-w-4xl` cho form,
  lề ngang 32px.
- **Thư viện UI:** shadcn/ui (`components/ui`), thêm bằng `npx shadcn@latest add`. Không dùng class
  `.btn-lime`, `.section-title`… của site công khai.
- **Màu:** chỉ dùng token brand. Nút chính `vtn-primary`, chữ `vtn-ink`, nền trung tính `neutral-*`.
  `vtn-accent` chỉ dùng cho cảnh báo và hành động huỷ/xoá; chữ đỏ dùng `vtn-accent-ink`. Mọi cặp chữ/nền
  đạt WCAG AA (bảng trong AGENTS.md).
- **Chữ:** Roboto như site, cỡ nhỏ hơn. Tiêu đề trang 24px font-black, nhãn trường 14px font-medium, nội
  dung 14px, chú thích 12px `neutral-500`.

## 2. Trạng thái nội dung

Bốn trạng thái, luôn hiện bằng **một badge** (component dùng chung), không chỉ bằng màu chấm:

| Trạng thái | Nghĩa | Badge |
|---|---|---|
| **Đã xuất bản** | Khách đang thấy đúng bản này | nền `vtn-secondary`, chữ `vtn-ink` |
| **Nháp** | Chưa từng xuất bản, chưa có trên site | nền `neutral-200`, chữ `neutral-700` |
| **Có thay đổi chưa xuất bản** | Có nháp khác bản trên site; khách vẫn thấy bản cũ | viền + chữ `vtn-primary`, nền trắng |
| **Ngừng tuyển** / **Gỡ xuống** | Khoá rời danh mục (D18) / bài, nhật ký rời site | viền + chữ `vtn-accent-ink` |

Trong bảng dùng nhãn ngắn ("Có thay đổi", "Nháp"). Ở tiêu đề trang sửa dùng nhãn đầy đủ.

## 3. Màn danh sách

Mẫu: `Khoá học`. Các khu khác (Bài viết, Nhật ký, Banner, Lead…) theo cùng mẫu.

- **Đầu trang:**
  - Bên trái: tiêu đề và một câu hướng dẫn ngắn (vd "Sửa xong bấm Xuất bản thì khách mới thấy.").
  - Bên phải: nút chính `+ Thêm …`.
- **Lọc theo trạng thái:** hàng tab gạch chân, mỗi tab kèm số lượng ("Tất cả · Có thay đổi · Nháp ·
  Đã xuất bản · Ngừng tuyển"). Tab "Có thay đổi" đứng thứ hai, vì đó là việc đang dở. Bên phải hàng tab
  là ô tìm theo tên. Bộ lọc riêng của từng khu (chuyên mục, nguồn Lead) đặt cạnh ô tìm.
- **Bảng:**
  - Một dòng một mục, **bấm cả dòng để mở**.
  - Cột đầu là tên (kèm dấu ★ nếu là khoá đại diện). Sau đó là các cột nghiệp vụ, ví dụ Khoá học có Danh
    mục và **Đợt đang tuyển** (mã · hạn, tính bằng đúng hàm của site). Rồi đến Trạng thái (badge), và
    **Sửa lần cuối** (người · ngày giờ).
  - Không đặt nút hành động trên từng dòng. Xoá, Ngừng tuyển, Gỡ xuống nằm trong trang sửa.
- **Danh sách rỗng:** một câu nói rõ vì sao rỗng ("Chưa có khoá nào ở trạng thái Nháp"), cùng nút thêm
  nếu có.
- Danh sách quá 50 dòng thì phân trang ở server. Sắp xếp mặc định: sửa gần nhất lên trước.

## 4. Màn sửa

- **Đầu trang:** breadcrumb (`Khoá học / <tên>`; bấm "Khoá học" là về danh sách), rồi tiêu đề là tên mục
  kèm badge trạng thái đầy đủ.
- **Tab** gạch chân chia nhóm trường. Tab nào chứa danh sách con thì ghi số lượng, ví dụ `Đợt (3)`. Khoá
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
  dòng.
  - Dòng **đang tuyển** gắn nhãn tím "Đang tuyển · còn N ngày".
  - Dòng đã hết hạn để chữ xám.
  - Danh sách rỗng thì ghi hậu quả ("Khoá không có đợt đang tuyển sẽ không hiện đếm ngược trên site.").
- **Ảnh:** chọn từ Thư viện ảnh, không upload thẳng trong form. Hiện cỡ ảnh mong muốn (vd 1080 × 1080).
  Ô **alt bắt buộc** nằm ngay dưới ảnh.
- **Lịch sử:** tab cuối. Mỗi lần Xuất bản là một dòng (người · lúc · tóm tắt các trường đổi), kèm nút
  **Khôi phục**. Khôi phục tạo nháp, không lên site ngay (plan §7.2).

## 5. Lưu, Xem trước, Xuất bản

**Thanh hành động cố định ở đáy** vùng nội dung, nền trắng mờ, luôn hiện trên mọi tab.

- **Bên trái: dòng trạng thái**, gồm một chấm màu và một câu. Chỉ có 4 câu sau:
  - 🔴 `Có thay đổi chưa lưu`: còn sửa trong trình duyệt mà chưa lưu.
  - 🟣 `Đã lưu nháp lúc HH:MM · khách chưa thấy`.
  - 🟢 `Đã xuất bản · khách đang thấy bản này`: ngay sau khi Xuất bản.
  - 🟢 `Khớp với bản trên site`.
- **Bên phải:** `Xem trước` (nút phụ), `Lưu nháp` (viền), `Xuất bản` (nút chính tím).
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

- Đặt **cuối tab Thông tin chung** trong một khối riêng có viền đỏ nhạt, tiêu đề "Vùng nguy hiểm".
- Mỗi hành động có một câu hậu quả.
- Luôn có hộp xác nhận nêu đúng tên mục. Không bắt gõ lại tên.
- Nếu DB chặn (khoá đang được Nhật ký trỏ tới, ảnh đang dùng) thì nói rõ đang bị dùng ở đâu, kèm link.

## 7. Thông báo và lỗi

- **Toast** góc trên phải, tự tắt sau khoảng 3 giây, chỉ dùng cho việc vừa làm xong.
- **Lỗi** hiện tại chỗ: dưới ô (lỗi trường) hoặc khung đỏ đầu form (lỗi chung). Không dùng toast cho lỗi.
- **Lời nhắn** tiếng Việt, nói việc người dùng làm được ("Thiếu mô tả ảnh (alt)"), không đưa mã lỗi kỹ
  thuật.

## 8. Khác

- **Thuật ngữ** theo `CONTEXT.md`: Xuất bản (không "Publish"), Đợt (không "Cohort"), Ngừng tuyển, Gỡ
  xuống, Khoá đại diện, Lead.
- **Ngày giờ** dạng `dd/MM HH:mm` trong năm hiện tại, `dd/MM/yyyy` cho ngày khác năm. Giờ Việt Nam.
- **Bàn phím:** dùng được hoàn toàn bằng bàn phím, có focus ring. Dòng bảng có `<a>` hoặc nút thật, không
  chỉ `onClick` trên `<tr>`.
- **Hộp thoại:** dùng `components/ui/dialog.tsx`. Đóng hộp thì focus tự về nút vừa mở (#228), tên dài tự ngắt dòng
  (#218); màn mới không phải làm thêm gì.
- **Mobile:** chỉ cần **dùng được**: sidebar thu thành nút menu, bảng cuộn ngang. Không thiết kế riêng.
  Khung cuộn của bảng cần `relative`, không thì chữ ẩn `sr-only` trong bảng làm cả trang trượt ngang (#242).
- **Admin không index:** `noindex`, không vào sitemap (#155).

## 9. Khung hiện có

Khung tạm của #155 (đăng nhập, sidebar, Tổng quan trống) được chỉnh theo §1 khi làm #161, màn nhập liệu
đầu tiên. Thanh hành động, badge trạng thái, hộp xác nhận, hộp rời trang và trường Markdown là component
dùng chung, đặt trong `components/admin/`. Phần không phụ thuộc VTN (hộp rời trang, thanh hành động) có
thể đưa vào `lib/admin-kit` (plan §5).
