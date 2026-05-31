# UI/UX Todo List — Việt Tinh Nguyên

> Dựa trên báo cáo `docs/ui-ux-review.md` (2026-05-30)  
> Format: `[ ]` chưa làm · `[x]` xong · `[-]` bỏ qua / won't fix

---

## P0 — Blocking (làm trước khi launch)

### Điều hướng & cấu trúc trang
- [x] **Bọc `/gioi-thieu` bằng `SitePageShell`** — trang hiện không có header/footer, người dùng cụt đường  
  `app/gioi-thieu/page.tsx`
- [x] **Thêm mobile hamburger menu** — `.site-nav` chỉ cuộn ngang trên mobile, người dùng không biết  
  `components/site/site-header.tsx` + `app/globals.css`
- [x] **Thêm CTA "Nhận tư vấn" vào header** — site thu lead cần CTA thường trực  
  `components/site/site-header.tsx`

### Hình ảnh & nội dung
- [x] **Thay tất cả `.placeholder-block` bằng ảnh AI tạm** dùng `next/image`  
  Ưu tiên: card tin tức, hero khóa học, slider "Đăng ký dễ dàng"
- [x] **Tạm thay placeholder đen bằng skeleton sáng** nếu ảnh thật chưa có  
  Gợi ý: `bg-gradient-to-br from-vtn-lavender to-[#e0dcff]`
- [x] **Xóa đoạn "Đối tượng" lặp 6 lần** trong card khóa học  
  `app/page.tsx:234-240`
- [x] **Thay Lorem ipsum bằng nội dung thật** ở trang chi tiết blog  
  `app/blog/[slug]/page.tsx:52-84`
- [x] **Phân biệt 3 OfferCard** — hiện 3 card có tiêu đề giống hệt nhau  
  `lib/site-data.ts:87-91`
- [x] **Việt hóa nhãn tab blog** — `"school"`, `"docs"` → tên thật  
  `app/blog/page.tsx:26`

> Ghi chú: bộ ảnh hiện tại là ảnh AI tạm trong `public/images/generated/`, chưa phải ảnh thật của Việt Tinh Nguyên. Nên thay bằng ảnh thật trước production chính thức.

---

## P1 — Chất lượng & tin cậy

### Hệ màu & Button
- [x] **Định nghĩa `Button` variants** (`primary`, `secondary`, `danger`) thay vì chồng class thủ công  
  `components/ui/button.tsx`
- [x] **Tách vai trò màu đỏ**: chỉ dùng cho urgency/badge, không làm CTA chính  
  Sửa: `components/site/site-footer.tsx`, `app/khoa-hoc/page.tsx:243`, `app/page.tsx:296`
- [x] **Sửa class mâu thuẫn** `btn-lime bg-vtn-red` và `bg-lime` (không tồn tại)  
  `app/khoa-hoc/page.tsx:243,260`, `app/page.tsx:245`

### Accessibility
- [x] **Sửa social icons thành `<a href>`** có `aria-label`  
  `components/site/site-footer.tsx:22-29`, `app/gioi-thieu/page.tsx:177-184`
- [x] **Sửa div-click thành `<button>`**  
  `app/lien-he/page.tsx:95`, `app/blog/page.tsx:98`
- [x] **Nâng tương phản** placeholder text `text-white/40`, `text-white/50` → tối thiểu `text-white/65`  
  `components/site/consult-modal.tsx`, `app/lien-he/page.tsx:65-66`
- [x] **Sửa màu ghi chú** "trang phục lịch sự" — hiện cực mờ `text-white/50`  
  `app/lien-he/page.tsx:65-66`

### SEO & Metadata
- [x] **Tách `"use client"` xuống component con** ở trang chủ, blog, liên hệ  
  Để `page.tsx` là server component export `metadata`
- [x] **Thêm `metadata` riêng** cho `/`, `/khoa-hoc`, `/blog`, `/lien-he`
- [x] **Thêm Open Graph tags** (`og:title`, `og:description`, `og:image`) cho tất cả trang
- [x] **Thêm favicon SVG** (`app/icon.svg`)
- [x] **Thêm JSON-LD** `Organization` cho layout, `FAQPage` cho `/lien-he`, `Course` cho `/khoa-hoc`

### Tương tác "giả"
- [x] **Làm sidebar danh mục hoạt động thật** — lọc/hiển thị khóa học theo danh mục được chọn  
  `app/page.tsx:183-206`
- [x] **Làm filter K32-K36 + chọn trường ĐH hoạt động thật**  
  `app/khoa-hoc/page.tsx:63-130`
- [x] **Gắn deadline thật cho đếm ngược** (không reset mỗi page load)  
  `app/page.tsx:84`

---

## P2 — Hoàn thiện & polish

### Modal
- [x] **Focus-trap trong ConsultModal** (tab không thoát ra nền)  
  `components/site/consult-modal.tsx`
- [x] **Focus-trap trong ChatModal**  
  `components/site/chat-modal.tsx`
- [x] **Scroll-lock `<body>` khi modal mở** (cả 2 modal)
- [x] **Đóng modal khi nhấn `Escape`** (cả 2 modal)

### Nhất quán UI
- [x] **Thống nhất hành vi click card blog** — đồng nhất sang Link navigation  
  `app/home-client.tsx` → Link thay cho modal onClick
- [x] **Sửa bubble chat ngược** — bot căn trái, user căn phải (chuẩn quy ước)  
  `components/site/chat-modal.tsx`
- [x] **Thêm form liên hệ thật** vào `/lien-he` — fields: họ tên, sđt, khoá học, nội dung  
  `app/lien-he/contact-client.tsx`

### Thị giác & spacing
- [x] **Đa dạng nhịp spacing** — py-8, py-10, py-12, py-14, py-16 tuỳ section  
  `app/home-client.tsx`
- [x] **Section nền màu** — stats section đổi sang `bg-vtn-purple`, số liệu dùng lime  
  `app/home-client.tsx`
- [x] **Hover state card tin tức** — thêm `group-hover:scale-105` trên ảnh + `hover:-translate-y-1`  
  `app/home-client.tsx`

### Blog & nội dung động
- [x] **Trang `blog/[slug]` đọc từ `newsPosts`** theo `params.slug` thay vì hardcode  
  `app/blog/[slug]/page.tsx`
- [x] **Thêm `generateStaticParams`** cho blog slug (SSG)
- [x] **Làm "Bài viết liên quan"** lọc thật theo tag, không phải `slice(0, 3)` cố định

---

## Không ưu tiên (Backlog)

- [ ] Dark mode (CSS variables đã sẵn sàng, chỉ cần thêm `.dark` styles)
- [ ] Animation khi chuyển trang (View Transitions API)
- [ ] Trang tìm kiếm thật (`/tim-kiem`) kết nối với AI hoặc Algolia
- [ ] Testimonials / review học viên có ảnh thật
- [ ] Zalo widget thay thế chatbot placeholder

---

## Checklist trước khi đưa lên production

```
[x] Không còn khối placeholder đen nào visible
[x] Không còn Lorem ipsum
[x] Tất cả trang có <title> và og:image riêng
[ ] Lighthouse Performance ≥ 80 (mobile)
[ ] Lighthouse Accessibility ≥ 85
[ ] Kiểm tra trên iPhone SE (375px) — menu, form, card
[ ] Kiểm tra Tab navigation toàn trang không bị bẫy
[ ] Hotline 038.260.2840 hiển thị đúng ở tất cả điểm tiếp xúc
```
