# Đánh giá UI/UX — Việt Tinh Nguyên

> Ngày đánh giá: 2026-05-30  
> Phương pháp: đọc toàn bộ source code (app/, components/, lib/, globals.css)  
> Reviewer: Claude Opus 4.8 (với góc nhìn senior product/UI designer)

---

## Điểm số tổng hợp

| Hạng mục | Điểm | Ghi chú |
|---|---|---|
| Nhận diện thương hiệu & hệ màu | 7.5/10 | Bộ màu mạnh, nhất quán, có cá tính |
| Bố cục & nhịp thị giác | 6.5/10 | Sạch nhưng đơn điệu, thiếu phân cấp |
| Hình ảnh / nội dung trực quan | 3/10 | Gần như toàn bộ là khối placeholder đen |
| Điều hướng & Information Architecture | 5.5/10 | Thiếu mobile menu, trang Giới thiệu lạc |
| Tương tác & micro-interaction | 6/10 | Có hiệu ứng tốt nhưng nhiều control "giả" |
| Accessibility (A11y) | 5/10 | Form tốt, tương phản & semantic HTML còn yếu |
| SEO / Metadata | 4/10 | Hầu hết trang không có title/OG riêng |
| **Trung bình** | **≈ 5.4/10** | Nền tảng kỹ thuật tốt, "phần nhìn" chưa xong |

**Nhận xét một câu:** đây là một *bộ khung (design system) được dựng rất chỉn chu về kỹ thuật*, nhưng đang ở trạng thái **wireframe có màu** chứ chưa phải sản phẩm hoàn thiện — vì thiếu hình ảnh thật và một số thành phần chỉ là "vỏ" chưa hoạt động.

---

## 1. Điểm mạnh — giữ lại

### 1.1 Design tokens nhất quán
Hệ màu thương hiệu khai báo gọn trong `app/globals.css:26-31` và dùng xuyên suốt qua các utility `.section-title`, `.btn-lime`, `.btn-red`, `.deco-bar`… Đây là nền rất tốt để mở rộng.

```css
--color-vtn-lavender: #f2f0ff;
--color-vtn-purple: #5142f3;
--color-vtn-lime: #d4f500;
--color-vtn-red: #ef493d;
--color-vtn-dark: #2f2f2f;
```

### 1.2 Font đã xử lý đúng tiếng Việt
`app/layout.tsx:8-11` dùng Inter với subset `["latin", "vietnamese"]` — nhiều site VN quên điều này và bị vỡ dấu.

### 1.3 Form có semantic HTML bài bản
Trong `app/khoa-hoc/page.tsx:184-231` và `components/site/consult-modal.tsx`, các input đều có `<Label htmlFor>` + `id` + `name`, có validate cơ bản và thông báo trạng thái. Đây là phần A11y tốt nhất của site.

### 1.4 Chi tiết micro-interaction có đầu tư
- Marquee đối tác với 3× data để seamless loop.
- Đồng hồ đếm ngược real-time.
- `StatCounter` đếm số khi element cuộn vào viewport (IntersectionObserver) tại `app/page.tsx:50-78`.
- Bo góc `rounded-2xl`, shadow tím mềm → cảm giác hiện đại, hợp ngành.

---

## 2. Vấn đề lớn nhất — Hình ảnh & nội dung rỗng

Đây là thứ kéo điểm tổng thể xuống nhiều nhất.

### 2.1 Placeholder block tràn lan
`.placeholder-block` (nền đen tuyền) xuất hiện ở:
- Hero khóa học (homepage)
- Card tin tức (h-44 mỗi card, 6 card)
- Card ưu đãi (h-52 mỗi card, 3 card)
- Slider "Đăng ký dễ dàng" (4 khối 360px cao)
- Thumbnail bài blog ([slug])
- 3 ảnh gallery section Giới thiệu

Với một site doanh nghiệp, hình ảnh chiếm ~50% sức nặng thị giác. Các mảng đen lớn làm trang trông như **đang thi công** và làm giảm độ tin cậy — yếu tố sống còn với ngành bán chứng chỉ.

### 2.2 Nội dung giả lộ rõ
| File | Vấn đề |
|---|---|
| `app/page.tsx:234-240` | Đoạn "Đối tượng" lặp lại y nguyên 6 lần |
| `app/blog/[slug]/page.tsx:52-84` | Toàn bộ thân bài là Lorem ipsum |
| `lib/site-data.ts:87-91` | `offers` là 3 card có tiêu đề giống hệt nhau |
| `app/blog/page.tsx:26` | Tab danh mục có nhãn thô `"school"`, `"docs"` chưa Việt hóa |

**Khuyến nghị:** Ưu tiên #1 là thay placeholder bằng ảnh thật dùng `next/image`. Trong lúc chờ ảnh, thay nền đen bằng skeleton sáng (gradient lavender/tím nhạt) để bớt nặng nề.

---

## 3. Điều hướng & Information Architecture

### 3.1 Trang Giới thiệu bị tách khỏi hệ thống
`app/gioi-thieu/page.tsx:84-91` **không** dùng `SitePageShell`: không có `SiteHeader` (không có menu), không có `SiteFooter`. Người dùng vào trang này gần như cụt đường — chỉ còn nút "Trang trước".

Đây là lỗi nhất quán nghiêm trọng nhất của site. → Cần bọc lại bằng `SitePageShell` như 4 trang còn lại.

### 3.2 Không có mobile menu
Trên màn nhỏ, `.site-nav` chỉ chuyển sang cuộn ngang (`app/globals.css:361-365`). Người dùng không biết có thể cuộn ngang, dễ bỏ sót mục điều hướng. Cần hamburger + drawer với `aria-expanded`.

### 3.3 Header thiếu CTA thường trực
`components/site/site-header.tsx` chỉ có logo + nav, không có nút "Đăng ký / Tư vấn" cố định. Với site mục tiêu thu lead, cần CTA nổi bật thường trực ở header.

### 3.4 Hành vi blog không nhất quán
- Trang chủ: click card tin → mở **modal** (`app/page.tsx:280`)
- Trang `/blog`: click card → **điều hướng sang trang chi tiết** (`app/blog/page.tsx:64`)

Cần chọn một mô hình và dùng nhất quán.

### 3.5 Route `/lien-he` không match kỳ vọng
Trang này là FAQ + bản đồ + thông tin địa chỉ, không có form liên hệ. Form đăng ký lại nằm ở `/khoa-hoc` và trong modal. Tên route và nội dung lệch kỳ vọng người dùng.

---

## 4. Tương tác "giả" — kỳ vọng vs thực tế

Nhiều control trông như filter nhưng không thay đổi nội dung, dễ làm người dùng mất tin cậy:

| Component | Vị trí | Vấn đề |
|---|---|---|
| Sidebar danh mục + tab trường ĐH | `app/page.tsx:183-222` | Đổi active state nhưng nội dung không thay đổi |
| Filter K32…K36 + chọn trường | `app/khoa-hoc/page.tsx:63-130` | Trang trí, khóa học cố định |
| Ô tìm kiếm hero | `app/page.tsx:122-128` | Thực chất mở chatbot, không search |
| Đếm ngược | `app/page.tsx:84` | Reset 24h mỗi khi tải trang → urgency giả |

**Nguyên tắc:** Hoặc làm cho chúng hoạt động thật, hoặc ẩn bớt để không hứa hẹn điều không có.

### Bug nhỏ đáng chú ý
Trong `components/site/chat-modal.tsx:73`, bong bóng bot căn **phải**, người dùng căn **trái** — ngược với quy ước phổ biến của tất cả ứng dụng chat.

---

## 5. Hệ màu, CTA & phân cấp thị giác

### 5.1 Màu đỏ đóng 2 vai mâu thuẫn
`vtn-red` được khai báo là màu `destructive` (`app/globals.css:82`) nhưng lại dùng làm **CTA chính** "NHẬN TƯ VẤN" ở footer, trang khóa học, nút "Xem thêm"…  
Đỏ trong tâm lý người dùng = cảnh báo/dừng lại, không lý tưởng cho nút chuyển đổi.

**Khuyến nghị:** Lime hoặc tím là primary CTA, đỏ chỉ dùng cho nhấn mạnh khan hiếm (badge "Hot", đồng hồ deadline).

### 5.2 Hai nút "đặc" cạnh nhau cạnh tranh
Khi lime + đỏ cùng to, cùng đậm thì không rõ đâu là hành động chính.  
Công thức: **1 nút primary đặc + 1 nút secondary viền/ghost**.

### 5.3 Class CSS bị chồng mâu thuẫn
```jsx
// app/khoa-hoc/page.tsx:243
className="btn-lime bg-vtn-red h-auto hover:bg-[#c8ee00]"  // lime + đỏ + hover lime?

// app/page.tsx:245
className="bg-lime text-black btn-lime h-auto hover:bg-[#c8ee00]"  // bg-lime không tồn tại
```

Nên gom thành `<Button variant="primary" | "secondary" | "danger">`.

### 5.4 Nhịp spacing đơn điệu
Gần như mọi section dùng `py-12`. Thiếu sự co giãn khoảng cách tạo nhịp thở giữa các khối nội dung. Nên biến thiên spacing và thỉnh thoảng chèn section nền tối/màu để mắt có điểm nghỉ.

---

## 6. Accessibility (A11y)

### 6.1 Tương phản chữ thấp
Các giá trị opacity sau **không đạt WCAG AA** (cần ≥ 4.5:1 cho body text):

| Giá trị | Vị trí |
|---|---|
| `placeholder:text-white/40` | consult-modal, lien-he |
| `text-white/50`, `text-white/55` | nhiều chỗ |
| `text-vtn-dark/55` | khoa-hoc filter |
| Ghi chú "trang phục lịch sự" | `app/lien-he/page.tsx:65-66` (cực mờ) |

### 6.2 Icon mạng xã hội không phải link
Footer (`components/site/site-footer.tsx:22-29`) và trang Giới thiệu (`app/gioi-thieu/page.tsx:177-184`) dùng `<span class="social-btn" title="Facebook">` — không thể focus bằng bàn phím, screen reader bỏ qua, không đi được.

→ Phải là `<a href="..." aria-label="Facebook Việt Tinh Nguyên">`.

### 6.3 Vùng click bằng `<div onClick>`
`app/lien-he/page.tsx:95`, `app/blog/page.tsx:98` — không truy cập được bằng keyboard.  
→ Phải là `<button type="button">`.

### 6.4 Modal thiếu focus-trap, scroll-lock, Esc
`components/site/consult-modal.tsx` và `components/site/chat-modal.tsx` không:
- Khóa focus trong modal (tab thoát ra phần nền được)
- Khóa scroll của `<body>` khi modal mở
- Đóng khi nhấn `Escape`

Với form lead, focus-trap là tiêu chuẩn cơ bản.

---

## 7. SEO & Metadata

### 7.1 Hầu hết trang thiếu metadata riêng
Tất cả trang dùng `"use client"` đều **không thể export `metadata`** — do đó dùng chung title/description mặc định từ `app/layout.tsx`. Chỉ `/gioi-thieu` (server component) có metadata riêng.

→ Tách phần interactive xuống component con (pattern `app/khoa-hoc/page.tsx` làm wrapper server + `"use client"` fragment), để `page.tsx` export `metadata` cho từng route.

### 7.2 Thiếu Open Graph & structured data
- Không có OG tags (`og:title`, `og:image`, `og:description`)
- Không có Twitter card
- Không có favicon tùy chỉnh
- Không có JSON-LD `Organization`, `Course`, `FAQPage`

Ngành giáo dục hưởng lợi rất nhiều từ structured data — FAQ, danh sách khóa học, đánh giá đều có schema riêng.

### 7.3 Toàn bộ trang chủ là client component
Vì một `IntersectionObserver` trong `StatCounter`, cả `app/page.tsx` phải khai báo `"use client"`. Nên tách `<StatCounter>` thành component con riêng, trả phần còn lại về server rendering — tốt cho SEO + tốc độ tải lần đầu.

---

## Tóm tắt theo nhóm

### Làm ngay (P0) — Blocking issues
1. Bọc `/gioi-thieu` trong `SitePageShell`
2. Thêm mobile hamburger menu
3. Thay placeholder đen bằng ảnh thật / skeleton sáng
4. Dọn nội dung giả (Lorem ipsum, tiêu đề lặp, nhãn `school/docs`)

### Chất lượng sản phẩm (P1)
5. Định nghĩa lại Button variants; tách vai trò màu đỏ vs lime
6. Sửa social icons thành `<a>`; div-click thành `<button>`; nâng tương phản
7. Cho filter hoạt động thật hoặc ẩn đi
8. Metadata + OG + favicon + JSON-LD

### Hoàn thiện (P2)
9. Focus-trap + scroll-lock + Esc cho modal
10. Thống nhất behavior blog (modal vs page)
11. Đa dạng nhịp spacing giữa các section
12. Đếm ngược gắn deadline thật; sửa bubble chat ngược

---

*Tài liệu này chỉ dựa trên source code, chưa có user testing hay analytics thực tế.*
