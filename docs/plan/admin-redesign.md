# Kế hoạch làm lại giao diện Trang quản trị (Mẫu D)

> **Trạng thái:** đã chốt hướng thiết kế và cách làm ngày 23/12/2026 (phỏng vấn 12 câu). Đã làm xong bước 1–3; **chờ duyệt lần 2 trước khi merge.**
> **Bản mẫu bấm được:** [Bản mẫu Trang quản trị VTN](https://claude.ai/artifact/6DUtfo7RbZv2aZujevhmxU#page-d), trang "Mẫu D mới" (chỉ chủ tài khoản mở được).
> Thuật ngữ theo `CONTEXT.md`. Khi phần nền xong, `docs/admin-ui.md` được viết lại theo tài liệu này và trở thành quy ước chính.

## 1. Tóm tắt

Trang quản trị `/admin` được thay giao diện theo Mẫu D: khung và ô trắng bo tròn trên nền xám nhạt, mỗi màn một màu chính, có 4 theme cho người dùng tự chọn. Lead và Tổng quan có thiết kế riêng cho điện thoại.

Cách làm: làm phần nền trước và chờ duyệt, 4 subagent làm các màn song song, rồi gộp thành một PR vào `main`.

**Chỉ đổi giao diện.** Phân quyền, Lưu nháp → Xem trước → Xuất bản, nội dung Lead và site cho khách giữ nguyên. Ba ngoại lệ nhỏ nằm ở §4.

### Mục tiêu

- Xử lý Lead nhanh hơn, nhất là trên điện thoại.
- Mở Tổng quan là biết ngay việc cần làm.
- Mọi thao tác có phản hồi ngay.
- Mọi màn dùng chung một bộ mẫu, gọn và ít màu.

### Không làm trong đợt này

- Tự lưu nháp, ô tìm nhanh toàn trang, phân Lead cho từng người.
- Đổi site cho khách, kể cả nút và bảng màu dùng chung với site.
- Báo cáo hay biểu đồ ngoài biểu đồ Lead 30 ngày.
- Sửa lỗi cũ không chặn việc đang làm: ghi thành issue riêng.

## 2. Tiêu chí hoàn thành

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| 1 | **Gọi Lead nhanh:** trên điện thoại, chạm 1 lần để gọi Lead chờ lâu nhất, chạm thêm 1 lần để ghi kết quả | E2E khung 375px và bấm thử trên máy thật |
| 2 | **Biết ngay việc cần làm:** Tổng quan hiện số Lead đang chờ, đợt sắp hết hạn, nháp đang dở | E2E và bấm thử |
| 3 | **Luôn có phản hồi:** nút hiện trạng thái đang chạy, màn tải lâu hiện khung chờ | Bấm thử với mạng chậm |
| 4 | **Đồng bộ:** mọi màn dùng chung mẫu; cả 4 theme đọc rõ chữ (WCAG AA) | Unit test tương phản, unit test cấm màu viết cứng, ảnh chụp |
| 5 | **Không mất gì:** việc làm được ở bản cũ vẫn làm được ở bản mới | E2E hiện có vẫn đạt; danh sách §4.2 |

Không có mốc ngày cứng. Hai điểm duyệt: **sau phần nền** và **trước khi merge**.

## 3. Thiết kế

### 3.1 Quy tắc màu

- Mỗi màn chỉ một màu chính. Màu đậm dành cho nút chính, số quan trọng, mục menu đang mở và 7 ngày gần nhất trong biểu đồ.
- Mỗi nhóm chỉ một nút tô đậm. Trong danh sách Lead cần gọi, chỉ nút Gọi đầu tiên tô đậm.
- Đỏ chỉ dành cho việc gấp, thiếu hoặc nguy hiểm: Lead chờ quá 24 giờ, đợt còn 7 ngày trở xuống, ảnh thiếu mô tả, thay đổi chưa lưu, lỗi, xoá.
- Trạng thái là **chấm kèm chữ**, không dùng nhãn nhiều màu, không bao giờ chỉ có màu.

| Trạng thái | Chấm |
|---|---|
| Mới (Lead), Có thay đổi | màu chính |
| Đã liên hệ | màu chính nhạt |
| Đã xuất bản, Đã đăng ký | màu chữ, đặc |
| Nháp, Không liên lạc được | rỗng, viền xám |
| Không quan tâm | rỗng, viền nhạt |
| Ngừng tuyển, Gỡ xuống | xám nhạt, đặc |

### 3.2 Bốn theme

| Biến | Vai trò | `tim` (mặc định) | `bien` | `la` | `dem` |
|---|---|---|---|---|---|
| `g` | nền trang | `#f4f4f8` | `#f3f6f8` | `#f4f7f4` | `#17171c` |
| `s` | ô, thẻ | `#ffffff` | `#ffffff` | `#ffffff` | `#212128` |
| `s2` | nền phụ, dòng rê chuột | `#f7f7fb` | `#f6f9fb` | `#f7faf7` | `#292932` |
| `ln` | đường kẻ | `#e8e8f0` | `#e3e9ee` | `#e3eae5` | `#34343f` |
| `in` | viền ô nhập | `#cfcfdd` | `#c7d1da` | `#c6d2ca` | `#4c4c5b` |
| `t` | chữ | `#333333` | `#2a333b` | `#2b342e` | `#ececf2` |
| `m` | chữ phụ | `#5f5e73` | `#566470` | `#57655c` | `#aeaebf` |
| `p` / `ph` | màu chính / khi rê chuột | `#5246f2` / `#4338d6` | `#0f6cbd` / `#0b5a9e` | `#1f7a4d` / `#18653f` | `#8f87ff` / `#a39cff` |
| `pt` | chữ trên màu chính | `#ffffff` | `#ffffff` | `#ffffff` | `#17171c` |
| `a` | chữ và link màu chính | `#4a3fe0` | `#0c62ad` | `#1b6d45` | `#b3adff` |
| `soft` / `softh` | nền nhạt của màu chính | `#efeefe` / `#e3e1fd` | `#e8f2fb` / `#d8e9f8` | `#e7f4ec` / `#d7ecdf` | `#302e4d` / `#3b385f` |
| `bar2` | cột biểu đồ cũ | `#c9c5f8` | `#b3d4f0` | `#b2dac3` | `#504c88` |
| `red` | cảnh báo | `#bf372a` | `#bf372a` | `#bf372a` | `#ff9d91` |

Chữ trên `soft` luôn dùng `a`, không dùng `p`: ở theme `dem`, `p` trên `soft` chỉ đạt 4,36:1.

### 3.3 Khung và mẫu dùng chung

- **Menu trái** là một ô trắng bo tròn: Tổng quan, Lead (kèm số chờ) · **Nội dung:** Khoá học, Bài viết, Lớp học thực tế, Banner, Thư viện ảnh · **Phân loại:** Danh mục, Trường · **Hệ thống:** Cài đặt site, Người dùng, Nhật ký hoạt động. Cuối menu là nút đổi màu, người đăng nhập và Đăng xuất. Mục không có quyền vẫn **ẩn hẳn**; nhóm rỗng thì ẩn cả tiêu đề nhóm.
- **Điện thoại:** thanh dưới đáy gồm Tổng quan, Lead, Khoá học, Thêm. Người không có quyền Lead hoặc nội dung thì mục đó được thay bằng mục kế tiếp họ có quyền.
- **Màn danh sách:** tiêu đề, tab dạng viên thuốc kèm số lượng, ô tìm, bảng bấm cả dòng.
- **Màn sửa:** tab nhóm trường, form bên trái; bên phải là ô Lưu nháp / Xem trước / Xuất bản và ô "Khách đang thấy". Màn hẹp thì cụm nút dính ở đáy như hiện nay.
- **Thông báo** nằm góc dưới bên phải, để không che nút ở đầu trang. Trên điện thoại nằm phía trên.
- **Chuyển động** 150–250ms, chỉ `opacity`, `transform` và màu; tắt khi máy đặt giảm chuyển động.
- Font Roboto và icon lucide giữ nguyên.

## 4. Khác biệt giữa bản mẫu và hệ thống thật

### 4.1 Ba thay đổi có đụng tới cách hoạt động

1. **Trạng thái Lead lưu ngay khi chọn.** Hiện nay phải chọn rồi bấm "Lưu trạng thái". Tiêu chí 1 cần bớt bước này. Để tránh bấm nhầm, thông báo có nút **Hoàn tác**; cả hai lần đổi đều nằm trong Lịch sử.
2. **Chống ghi đè khi hai người cùng xử lý một Lead.** `changeLeadStatus` hiện không kiểm tra trạng thái cũ. Khi đổi bằng một chạm, action phải gửi kèm trạng thái đang thấy; nếu người khác vừa đổi thì không ghi, báo và tải lại.
3. **Lead cần gọi xếp chờ lâu nhất lên trước.** Tổng quan hiện xếp mới nhất trước. Màn Lead vẫn xếp mới nhất trước.

### 4.2 Những thứ bản mẫu không vẽ nhưng phải giữ

- **Lead:** lọc theo nguồn và khoảng ngày; "2 lần gửi", "Gửi lại trong 24 giờ"; trạng thái chép sang Google Sheet và nút Gửi lại; ngày sinh, giới tính; phiên bản Chính sách bảo mật và lúc khách thấy dòng đồng ý; danh sách cùng số điện thoại.
- **Màn sửa:** hộp rời trang, hộp xung đột, hộp mục đã xoá, hộp hết phiên, báo lỗi theo tab, Khôi phục từ Lịch sử, Vùng nguy hiểm.
- **Tổng quan:** lời báo "không có quyền vào khu đó"; mỗi khối chỉ đọc khi có quyền.
- **Danh sách:** bộ lọc nằm trên đường dẫn, để mở lại và Xuất CSV đúng bộ lọc.

### 4.3 Các màn chưa có bản mẫu

Danh mục, Trường, Lớp học thực tế, Banner, Cài đặt site, Người dùng, Nhật ký hoạt động, đăng nhập, quên và đặt mật khẩu. Các màn này ghép từ mẫu dùng chung ở §3.3, được xem ở lần duyệt thứ hai.

## 5. Kỹ thuật

### 5.1 Theme

- Khai báo biến `--ad-*` cho 4 theme trong `app/admin-theme.css`, đưa vào Tailwind bằng `@theme inline` thành các lớp như `bg-ad-s`, `text-ad-m`. Token `vtn-*` của site không đổi.
- Hộp thoại (Radix portal) và thông báo (sonner) vẽ thẳng vào `<body>`, **ngoài** khung admin, còn `app/layout.tsx` dùng chung với site. Vì vậy đặt biến ở gốc trang qua `:root:has([data-admin-theme="bien"])`; layout admin chỉ gắn thuộc tính `data-admin-theme`. Site không bị ảnh hưởng, và màu đúng ngay từ lần vẽ đầu.
- Theme `dem` đặt thêm `color-scheme: dark` cho ô ngày, ô chọn và thanh cuộn.
- **Nơi lưu:** cột mới `users.admin_theme` (mặc định `tim`, có CHECK), khai báo trong `additionalFields` của Better Auth với `input: false`. Đổi máy vẫn giữ màu. Đổi qua Server Action chỉ sửa được người đang đăng nhập. Các trang chưa đăng nhập dùng `tim`.
- Migration chỉ thêm cột, nên quay lại image cũ vẫn chạy.

### 5.2 Bỏ màu viết cứng

Hiện có **592 lớp màu viết cứng trong 58 file** (`bg-white`, `text-neutral-500`, `text-vtn-ink`…). Phần nền đổi hết sang lớp `ad-*` trong một lần, trước khi chia việc. Nhờ vậy theme tối dùng được ở mọi màn ngay, và các subagent không phải cùng sửa màu ở file chung.

Một unit test quét `components/admin`, `lib/admin-kit/ui`, `app/(admin)` và báo lỗi nếu có màu viết cứng quay lại.

### 5.3 Component

- `components/ui/button.tsx` đang dùng chung với site và có bóng tím viết cứng → tạo nút riêng `lib/admin-kit/ui/button.tsx`, không sửa nút của site. `input`, `textarea`, `label`, `dialog` chỉ admin dùng nên sửa thẳng.
- Phần nền làm lại: `admin-shell`, `admin-nav`, `admin-sidebar`, `list-page`, `entity-editor`, `action-bar`, `form-tabs`, `form-field`, `status-badge`, `danger-zone`, `slug-field`, `media-field`, `media-picker`, `markdown-editor`, `history-list`, các hộp thoại, `auth-card`.
- Mới: khung chờ khi chuyển trang (`PageContent`; đã thử `loading.tsx` và bỏ, xem ADR-0013), thanh dưới đáy cho điện thoại, nút đổi theme, cụm **Gọi + kết quả cuộc gọi** (Lead và Tổng quan dùng chung).
- **Gọi trên điện thoại:** link `tel:` mở ứng dụng gọi, đồng thời mở bảng "Cuộc gọi thế nào?" để thấy ngay khi quay lại. Giữ `id` của Lead trong `sessionStorage` phòng khi trình duyệt tải lại trang trong lúc gọi; không lưu tên hay số điện thoại.
- Ranh giới import giữ nguyên: site không import admin, `lib/admin-kit` không biết gì về VTN.

### 5.4 Dữ liệu mới cho Tổng quan

- Lead chờ gọi: trạng thái Mới, `received_at` tăng dần, thêm số điện thoại. Chỉ đọc khi có quyền `leads.manage`.
- Biểu đồ: đếm Lead theo ngày giờ Việt Nam trong 30 ngày, đủ cả ngày bằng 0, kèm so sánh 7 ngày với 7 ngày trước đó. Đã có chỉ mục `leads_received_at_idx`.
- Số Lead chờ trên menu: một câu đếm cho mỗi lần mở trang, chỉ khi có quyền.

### 5.5 Tài liệu phải sửa

- `docs/admin-ui.md`: viết lại §1–§5, §7–§9. Bản hiện tại quy định ngược với Mẫu D ở khung, nhãn trạng thái, tab, vị trí thông báo và điện thoại.
- `docs/adr/0013-…`: vì sao admin có theme ngoài bảng màu thương hiệu (bổ sung cho ADR-0005).
- `AGENTS.md`: ngoại lệ bảng màu cho admin, các file mới. `docs/admin.md`: đổi theme, xử lý Lead.

## 6. Các bước thực hiện

Mọi việc nằm trên nhánh `admin-redesign`, tách từ `main` mới nhất.

### Bước 1. Phần nền (một mình)

1. Theme, đổi màu viết cứng, nút đổi theme, migration.
2. Khung menu máy tính và điện thoại, trang đăng nhập.
3. Mẫu dùng chung ở §5.3.
4. Hai màn làm mẫu: **danh sách Khoá học** và **Sửa Khoá học**. Hai màn này dùng gần hết các mẫu chung nên bộc lộ lỗi sớm.
5. Viết lại `docs/admin-ui.md`, ADR. Toàn bộ kiểm thử đạt.

**→ Duyệt lần 1:** khung, 4 theme, hai màn mẫu. Chưa duyệt thì chưa chia việc.

### Bước 2. Bốn subagent song song

| Phần | Màn | File được sửa |
|---|---|---|
| **A. Lead** | Danh sách, chi tiết, điện thoại | `lead/**`, `lead-*.tsx`, `lib/admin/leads.ts`, `lead-actions.ts`, E2E Lead |
| **B. Tổng quan** | Máy tính, điện thoại | `(khung)/page.tsx`, `lib/admin/overview.ts`, E2E Tổng quan |
| **C. Nội dung dạng danh sách + form** | Bài viết, Lớp học thực tế, Danh mục, Trường, phần còn lại của Khoá học | Trang và form của các khu này, E2E tương ứng |
| **D. Ảnh và hệ thống** | Thư viện ảnh, Banner, Cài đặt site, Người dùng, Nhật ký hoạt động | Trang và form của các khu này, E2E tương ứng |

> So với cách chia đã bàn, Lớp học thực tế, Danh mục và Trường chuyển sang phần C: chúng dùng chung khung sửa với Bài viết, và nếu để ở D thì D gánh 8 khu.

Quy tắc cho mỗi subagent:

- Bản sao code (worktree), nhánh, database và thư mục ảnh riêng; `E2E_PORT` riêng từ 3101 đến 3104.
- Chỉ sửa file của phần mình. Thiếu mẫu chung thì báo lại, không tự sửa phần nền và không tự tạo bản riêng.
- Giữ nguyên tên nút, tiêu đề, nhãn. E2E chọn phần tử theo tên hiển thị, nên đổi tên tuỳ ý sẽ làm hỏng bài kiểm thử của phần khác.
- Code song song, nhưng **build và E2E chạy lần lượt**: máy có 8 nhân, 16 GB RAM, bốn bản cùng chạy dễ gây lỗi giả do quá tải.
- Xong thì gửi lại: danh sách file, kết quả kiểm thử, ảnh chụp 4 theme ở hai cỡ màn hình.

### Bước 3. Gộp

1. Gộp theo thứ tự A → B → C → D, chạy lint, typecheck và unit test sau mỗi lần.
2. Đi qua mọi màn để chỉnh chỗ lệch nhau; soát danh sách §4.2.
3. Chạy đủ `lint`, `typecheck`, `test`, `test:db`, `build`, `test:e2e`, rồi mở PR.

**→ Duyệt lần 2:** xử lý một Lead trên điện thoại · sửa và xuất bản một khoá học · đăng một bài viết · tải ảnh · đổi theme.

PR chỉ merge khi CI xanh và đã duyệt lần 2. Merge bằng merge commit, giữ commit tách theo từng phần để dễ tìm chỗ lỗi.

## 7. Kiểm thử

- **E2E hiện có:** 18 file `admin*.spec.ts` chọn phần tử theo vai trò và tên, nên phần lớn dùng lại được. Chỉ sửa bước thao tác bị đổi (ví dụ bỏ bấm "Lưu trạng thái"), không bớt điều đang kiểm.
- **E2E mới:** đổi theme rồi tải lại vẫn giữ, hộp thoại theo đúng theme; gọi, ghi kết quả và Hoàn tác trên khung 375px; thanh dưới đáy theo từng vai trò.
- **Unit:** tương phản của mọi cặp chữ/nền trong 4 theme; cấm màu viết cứng; phép tính biểu đồ (ngày bằng 0, ranh giới ngày giờ Việt Nam).
- **DB:** thứ tự Lead chờ gọi, đếm theo ngày, đổi trạng thái khi người khác vừa đổi, migration.
- **Soát tay:** 4 theme × 2 cỡ màn hình, chỉ dùng bàn phím, trạng thái trống / đang tải / lỗi, giảm chuyển động.

## 8. Rủi ro

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| Nền sai thì cả 4 phần phải sửa lại | Cao | Hai màn mẫu dùng gần hết mẫu chung; duyệt lần 1 trước khi chia |
| Mất chức năng vì bản mẫu không vẽ | Cao | Danh sách §4.2; không bớt E2E |
| PR quá lớn, khó đọc | Cao | Commit theo phần; duyệt bằng cách bấm thử; CI đầy đủ |
| Lỗi nặng sau khi merge | Vừa | Revert một PR là về bản cũ; cột mới để nguyên, không hại gì |
| Bốn phần lệch kiểu nhau | Vừa | Cấm tự tạo mẫu riêng; một lượt chỉnh đồng bộ khi gộp |
| Chạm nhầm trạng thái Lead | Vừa | Hoàn tác, Lịch sử, chống ghi đè |
| `main` thay đổi trong lúc làm | Vừa | Gộp `main` vào nhánh sau mỗi bước; tạm không sửa giao diện admin ở nhánh khác |
| Đổi màu lan sang site | Thấp | Nút admin tách riêng; biến chỉ có khi trang có `data-admin-theme`; E2E của site vẫn chạy |

**Điểm mạnh:** luồng nghiệp vụ và phân quyền đã có kiểm thử dày; các màn vốn dùng chung `list-page` và `entity-editor`, nên sửa một nơi là đổi được nhiều màn.

**Điểm yếu:** chín nhóm màn ở §4.3 chưa có bản mẫu, nên lần duyệt thứ hai có thể phát sinh chỉnh sửa.

## 9. Còn bỏ ngỏ

Nếu không có ý kiến khác thì làm theo cột "Mặc định".

| Câu hỏi | Mặc định |
|---|---|
| Lead chờ bao lâu thì báo đỏ? | Quá 24 giờ |
| Ai thấy biểu đồ Lead? | Ai có quyền Lead (hiện là cả Quản trị viên và Biên tập viên) |
| Theme tối có tự bật theo máy không? | Không, người dùng tự chọn |
