---
status: accepted
---

# Trang quản trị dùng bộ màu riêng `ad-*`, bốn theme, tách khỏi component của site

Ngày 23/12/2026. Trang quản trị trước đây dùng thẳng token `vtn-*` và component `components/ui` của site. Giao diện mới
(Mẫu D) cho mỗi người chọn một trong bốn màu, có một màu tối, nên màu viết cứng không dùng được nữa.

**Quyết định**

- Màu của admin là biến CSS `--ad-*` đặt ở gốc theo theme (`app/admin-theme.css`), dùng qua class `ad-*`. Site không đổi:
  bảng màu ADR-0005 vẫn là nguồn duy nhất cho site, và theme Tím VTN lấy lại màu tím của bảng đó.
- Component dùng chung của admin nằm ở `lib/admin-kit/ui`. `components/ui` chỉ còn phục vụ site.
- Lựa chọn lưu ở `users.admin_theme` (CHECK trong DB), server vẽ sẵn nên không nháy màu khi mở trang.
- Phản hồi khi chuyển trang làm bằng `useLinkStatus` và khung chờ phía client, không dùng `loading.tsx`.

**Vì sao**

- Lưu ở DB thay vì trình duyệt: đăng nhập ở điện thoại và máy tính thấy cùng một màu, và không cần đoạn script chống nháy.
- `loading.tsx` đã thử và bỏ: ranh giới Suspense làm form hiện ra trước khi hydrate (E2E mất chữ gõ sớm, mất file chọn
  sớm), và `notFound()` trả về 200 thay vì 404.

**Hệ quả**

- Sửa component của site không còn ảnh hưởng admin, và ngược lại; hai bên có hai bản Button, Input.
- `lib/admin/theme.test.ts` đọc CSS, đo tương phản AA của từng theme và chặn class màu viết cứng trong admin.
