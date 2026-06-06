# Shared Header & Hero Spec

## Mục tiêu

Đồng bộ lại phần header và hero section trên toàn bộ website Việt Tinh Nguyên để các page có cùng cảm giác nhận diện, cùng chiều cao thị giác, cùng treatment nền ảnh giáo dục, trong khi vẫn giữ nguyên layout và content hiện tại của từng page.

Tài liệu này bổ sung cho `docs/ui-ux-redesign-brief.md` và chỉ tập trung vào header, hero, background image, overlay, animation và cách áp dụng trên từng route.

## Quyết Định Đã Chốt

- Áp dụng shared hero/header cho toàn bộ page, bao gồm homepage và các page con.
- Dùng chung một ảnh nền local mới về giáo dục.
- Ảnh nền là ảnh thật, hiện đại, liên quan đến học tập, đào tạo, lớp học, sinh viên hoặc môi trường giáo dục chuyên nghiệp.
- Ảnh nền được làm mờ và phủ overlay để text dễ đọc.
- Màu overlay ưu tiên blue dominant.
- Lime chỉ xuất hiện rất nhẹ như accent hoặc glow tinh tế.
- Red không dùng làm overlay lớn; chỉ dùng cho CTA hoặc điểm nhấn nhỏ.
- Header nằm trên hero với treatment transparent/glass nhẹ.
- Header desktop dùng chữ sáng khi nằm trên nền hero.
- Mobile drawer vẫn dùng nền trắng hoặc nền sáng để dễ đọc và dễ thao tác.
- Hero height chuẩn:
  - Desktop: khoảng `430px`.
  - Tablet: khoảng `360px`.
  - Mobile: khoảng `320px`.
- Homepage giữ search bar là hành động chính trong hero.
- Page con giữ title/content hiện tại, chỉ đưa vào khung hero chung.
- Các thanh category, filter, tab hoặc rail nằm bên dưới hero, không đưa vào hero.
- Animation chỉ ở mức subtle: fade, slide-up nhẹ, hover/focus mượt.

## Không Được Đổi

- Không đổi navigation chính.
- Không đổi nội dung chữ hiện tại.
- Không thêm nội dung marketing mới vào hero.
- Không đổi thứ tự section sau hero.
- Không nhét category/filter/tab vào hero.
- Không biến page con thành landing page mới.
- Không dùng ảnh nền từ URL ngoài nếu có thể lưu local.
- Không dùng overlay quá tối khiến site nặng hoặc quá sáng khiến text khó đọc.
- Không dùng motion liên tục gây xao nhãng.

## Shared Hero Background

### Asset

Nên thêm asset local:

`public/images/hero-education.jpg`

Nếu dùng định dạng khác vì tối ưu dung lượng, có thể dùng:

`public/images/hero-education.webp`

Yêu cầu ảnh:

- Tỉ lệ ngang, đủ rộng cho desktop.
- Chủ đề giáo dục rõ nhưng không quá cụ thể vào một ngành.
- Có chiều sâu, ánh sáng hiện đại, cảm giác đáng tin cậy.
- Không quá đông chi tiết ở trung tâm nếu hero có text/search nằm giữa.
- Không chứa text trong ảnh.
- Không chứa logo/thương hiệu bên ngoài.
- Không quá stock hoặc dàn dựng lộ liễu.

### Image Treatment

Treatment nên gồm nhiều lớp:

- Ảnh nền cover toàn hero.
- Blur nhẹ hoặc medium để giảm nhiễu chi tiết.
- Scale ảnh lớn hơn một chút để khi blur không hở cạnh.
- Overlay xanh đậm để tăng contrast.
- Một lớp surface sáng/gradient nhẹ ở vùng text nếu cần.
- Lime glow rất nhẹ ở vùng trên hoặc tâm, opacity thấp.

Gợi ý CSS-level:

- Image layer: `object-cover`, `scale-105` hoặc tương đương.
- Blur: khoảng `blur-sm` đến `blur-md`, tùy ảnh.
- Blue overlay: navy/primary blue với opacity đủ để text trắng đạt contrast tốt.
- Lime accent: radial gradient opacity thấp, không thành mảng màu lớn.
- Bottom fade: chuyển mềm sang background section kế tiếp nếu cần.

## Header Behavior

### Desktop Header

Header trên hero nên có cảm giác glass nhẹ:

- Nền trong suốt hoặc `white/8` đến `white/12`.
- Border dưới `white/10` hoặc rất nhẹ.
- Text nav màu trắng hoặc trắng mờ.
- Active nav có thể dùng white pill hoặc lime underline/pill nhỏ.
- Hover nav tăng độ sáng hoặc dùng nền trắng mờ.
- Logo vẫn giữ nhận diện blue + lime + red, nhưng phải đủ nổi trên nền tối.

Không nên:

- Dùng header nền trắng đặc ngay trên hero ảnh.
- Dùng nav text xanh đậm trên nền ảnh tối.
- Tạo shadow quá nặng dưới header.

### Mobile Header

Mobile header vẫn nằm trên hero, nhưng cần ưu tiên thao tác:

- Top bar có thể glass nhẹ giống desktop.
- Icon menu đủ contrast.
- Drawer/menu mở ra dùng nền trắng hoặc nền sáng.
- Item active trong drawer dùng blue surface hoặc blue text.
- Touch target tối thiểu khoảng `44px`.

## Hero Content Rules

### Homepage

Homepage giữ logic hiện tại:

- Header nằm trên hero.
- Search bar là hành động trung tâm.
- Search bar đặt gần vùng giữa dưới hoặc đáy hero như hiện tại.
- CTA/search button dùng lime.
- Nút nổi/CTA red nếu đang có thì giữ vai trò điểm nhấn nhỏ.

Không thêm headline mới nếu hiện tại không có.

### Page Con

Các page con dùng cùng khung hero:

- Header nằm trong hero.
- Title chính nằm trong vùng an toàn, căn giữa theo trục ngang.
- Nếu page hiện có summary, CTA hoặc breadcrumb trong hero thì giữ lại và style lại theo shared hero.
- Nếu page chỉ có title, chỉ hiển thị title.
- Text trong hero dùng trắng hoặc trắng mờ, không dùng navy trên ảnh.

Vùng text nên có:

- `max-width` hợp lý để không quá dài.
- `text-align: center` cho page title.
- Line-height thoáng, tránh chữ bị nén.
- Responsive font size, không scale bằng viewport width.

## Route Mapping

### `/`

Giữ homepage hero gần như hiện tại về vai trò:

- Dùng shared background image.
- Giữ search bar.
- Giữ chiều cao desktop khoảng `430px`.
- Loại bỏ cảm giác lime chiếm diện tích lớn.
- Dùng blue overlay làm nền chính.

### `/gioi-thieu`

Hiện page có layout giới thiệu riêng với visual minh họa bên dưới.

Áp dụng:

- Thêm shared hero ở đầu page.
- Đưa title hiện tại vào hero.
- Phần nội dung giới thiệu hiện tại bắt đầu ngay sau hero.
- Không đưa toàn bộ khối minh họa/intro grid vào hero nếu làm thay đổi layout chính.

### `/khoa-hoc`

Hiện page có header title "Danh mục khoá học" và CTA chat/tư vấn.

Áp dụng:

- Đưa title vào shared hero.
- Giữ CTA hiện có trong hero nếu đang thuộc header.
- Category rail nằm ngay sau hero.
- Các tab trường/code và nội dung khóa học giữ thứ tự hiện tại bên dưới.

### `/blog`

Hiện page có category nav và title "Tin tức".

Áp dụng:

- Đưa title "Tin tức" vào shared hero.
- Category nav nằm bên dưới hero.
- Danh sách bài viết giữ layout hiện tại.

### `/blog/[slug]`

Hiện page có back link, tag, title bài viết, meta và image placeholder.

Áp dụng:

- Dùng shared hero cho vùng title bài viết.
- Có thể giữ back link/tag/meta trong hero nếu không làm rối.
- Nội dung article bắt đầu sau hero.
- Sidebar search/offers giữ bên dưới theo layout hiện tại.

### `/lien-he`

Hiện page có title "Câu hỏi thường gặp" trong header màu xanh và FAQ overlap nhẹ.

Áp dụng:

- Đưa title "Câu hỏi thường gặp" vào shared hero.
- FAQ card/list bắt đầu sau hero, có thể giữ overlap nhẹ nếu vẫn đọc tốt.
- Phần liên hệ và hỗ trợ giữ thứ tự hiện tại.

## Component Hóa

Nên tạo một shared component để tránh lệch giữa các page:

- `components/site/shared-hero.tsx`

Component nên nhận props tối thiểu:

- `children`: nội dung hero riêng của từng page.
- `className`: tinh chỉnh layout nếu cần.
- `contentClassName`: tinh chỉnh vị trí content.
- `variant`: nếu cần phân biệt `home`, `page`, `article`.

Không nên hard-code title của từng page trong component.

Nên để background image và overlay nằm trong component để tất cả page dùng chung một treatment.

## Interaction & Motion

Motion nên thống nhất:

- Hero content fade/slide-up nhẹ khi load.
- Search bar hover/focus rõ nhưng không nảy.
- Header nav hover dùng transition ngắn.
- Background có thể scale rất nhẹ khi load, nhưng không animate liên tục.
- Respect `prefers-reduced-motion`.

Gợi ý timing:

- Duration: `180ms` đến `320ms`.
- Easing: ease-out hoặc cubic-bezier mềm.
- Transform: tối đa `translateY(4px-8px)` hoặc scale rất nhỏ.

## Accessibility

Hero background là decorative, không cần alt nếu render bằng CSS background hoặc pseudo layer.

Yêu cầu:

- Text trên hero đạt contrast tốt.
- Focus ring của nav, search, CTA đủ rõ trên nền ảnh.
- Header mobile drawer không phụ thuộc vào blur/transparent để đọc được.
- Không để overlay ảnh làm giảm khả năng nhận diện button lime/red.
- Respect `prefers-reduced-motion`.

## Responsive Checklist

Desktop:

- Hero cao khoảng `430px`.
- Header không che nội dung hero.
- Title/search nằm trong vùng an toàn.
- Background cover đẹp, không crop vào chi tiết kỳ lạ.

Tablet:

- Hero khoảng `360px`.
- Nav không bị chen.
- Content hero không đè lên header.

Mobile:

- Hero khoảng `320px`.
- Title không tràn dòng xấu hoặc bị cắt.
- Search bar homepage không vượt viewport.
- CTA đủ lớn để chạm.
- Drawer dễ đọc trên nền sáng.
- Không có horizontal overflow.

## Verification Plan

Sau khi implement, cần kiểm tra:

- `pnpm build`
- `pnpm lint`
- Screenshot desktop và mobile cho:
  - `/`
  - `/gioi-thieu`
  - `/khoa-hoc`
  - `/blog`
  - `/blog/[slug]`
  - `/lien-he`
- Kiểm tra horizontal overflow ở viewport mobile khoảng `390px`.
- Kiểm tra header contrast trên ảnh nền.
- Kiểm tra search bar homepage ở mobile.
- Kiểm tra category/tab vẫn nằm dưới hero.
- Kiểm tra motion không làm layout nhảy.

## Success Criteria

Được xem là đạt khi:

- Người dùng nhận ra tất cả page thuộc cùng một website ngay từ first viewport.
- Header và hero có cùng visual language.
- Background giáo dục tạo cảm giác tin cậy nhưng không tranh nội dung.
- Homepage vẫn giữ search là hành động chính.
- Page con có title rõ, sạch, cùng chiều cao hero.
- Category/filter/tab không bị lẫn với hero.
- Mobile không overflow và không khó thao tác.
- Blue vẫn là màu chủ đạo; lime/red chỉ làm accent đúng vai trò.
