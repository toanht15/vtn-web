# VTN Website UI/UX Redesign Brief

## Mục tiêu

Nâng cấp UI/UX của website Việt Tinh Nguyên để nhìn hiện đại hơn, chuyên nghiệp hơn, dễ đọc hơn và dễ thao tác hơn, trong khi vẫn giữ nguyên layout và content hiện tại.

Tài liệu này dùng làm brief triển khai cho toàn bộ website, bao gồm homepage, giới thiệu, khóa học, blog, liên hệ, header, footer, modal, form, card, tab và các trạng thái tương tác chung.

## Quyết định đã chốt

- Giữ màu chủ đạo là blue, nhưng chuyển từ cảm giác blue-violet/lavender hiện tại sang blue rõ hơn, sạch hơn và đáng tin cậy hơn.
- Giữ màu phụ là lime và red.
- Website nên mang cảm giác chuyên nghiệp, tin cậy, sáng sủa, có năng lượng vừa đủ.
- Giữ nguyên cấu trúc layout, thứ tự section, content và ý nghĩa từng khối.
- Được tinh chỉnh spacing, kích thước component, typography, border radius, shadow, màu sắc và animation.
- CTA chính ưu tiên lime.
- Red chỉ dùng cho CTA khẩn, điểm nhấn mạnh, badge ưu đãi hoặc hành động cần chú ý.
- Blue dùng cho brand, navigation, active state, focus state và các khối thông tin chính.
- Áp dụng redesign cho toàn bộ website cùng một lượt để tránh lệch tone giữa các trang.
- Typography cần rõ ràng, trưởng thành, dễ đọc hơn, nhưng heading vẫn giữ độ mạnh.
- Bo góc vừa phải, shadow sạch và ít hơn.
- Animation tinh tế, phục vụ thao tác, không quá vui nhộn hoặc gây xao nhãng.
- Mobile UX được ưu tiên mạnh.
- SVG/ảnh hiện tại được chỉnh màu, khung, độ nổi và treatment, nhưng không thay loại asset nếu chưa có yêu cầu riêng.

## Không Được Đổi

- Không đổi nội dung chữ hiện tại.
- Không thêm hoặc bỏ section.
- Không đổi thứ tự các section.
- Không đổi navigation chính.
- Không đổi luồng hành động chính: tìm kiếm, mở chat, mở tư vấn, đăng ký khóa học, đọc blog, xem FAQ.
- Không thay đổi ý nghĩa màu nhận diện blue + lime + red.
- Không thay placeholder image bằng ảnh thật nếu chưa có yêu cầu.
- Không biến website thành landing page marketing mới. Đây là nâng cấp visual/UX trên cấu trúc hiện hữu.

## Định Hướng Visual

Website nên chuyển từ cảm giác "màu kẹo, tím-lavender, nhiều pill và shadow dày" sang một hệ visual gọn, sáng, đáng tin cậy hơn.

Nên ưu tiên:

- Nền sáng gần trắng, hơi lạnh, giúp nội dung dễ đọc.
- Blue sâu và rõ làm màu nền chính ở hero, header trang con, footer, form hoặc active states.
- Lime dùng ít hơn nhưng nổi bật hơn, dành cho CTA chính và highlight tích cực.
- Red dùng có chủ đích, không rải quá nhiều.
- Card và panel có border tinh tế, shadow nhẹ, độ nổi vừa phải.
- Các section vẫn có năng lượng, nhưng không bị quá dày màu.

Nên tránh:

- Nền lavender phủ toàn site quá nhiều.
- Purple-blue quá đậm làm brand lệch khỏi "blue".
- Shadow tím/lime quá mạnh.
- Button/panel bo quá tròn ở mọi nơi.
- Quá nhiều text `font-black` khiến UI nặng và khó đọc.
- Animation bounce, pulse, rotate hoặc chuyển động liên tục không cần thiết.

## Hệ Màu Đề Xuất

Primary blue:

- Dùng cho brand, header, nav active, section title, form nền đậm, footer, focus ring.
- Gợi ý: `#2457E6`, `#1D4ED8`, hoặc một biến thể tương đương.

Dark blue:

- Dùng cho hover, pressed state, text trên nền sáng khi cần nhấn.
- Gợi ý: `#173B9A` hoặc `#153A8A`.

Soft blue surface:

- Dùng cho nền section, active tab nhẹ, drawer item, form surface.
- Gợi ý: blue rất nhạt thay cho lavender hiện tại.

Lime:

- Giữ vai trò màu phụ nổi bật.
- Dùng cho CTA chính, icon highlight, selected chip cần nổi bật, trạng thái tích cực.
- Nên giảm shadow lime quá mạnh, ưu tiên contrast và độ sạch.

Red:

- Dùng cho CTA nóng như "Nhận tư vấn ngay", badge ưu đãi, cảnh báo hoặc hành động cần chú ý.
- Không dùng red làm nền section lớn nếu khiến trang gắt hoặc mất cảm giác tin cậy.

Neutral:

- Text chính nên gần navy/charcoal thay vì xám tím.
- Border nên là blue-gray rất nhạt.
- Nền card nên trắng hoặc gần trắng.

## Phân Vai Màu Theo Component

Header:

- Logo giữ blue + lime + red.
- Nav active dùng blue hoặc lime trên nền dark.
- Header sáng nên có text navy/blue rõ, hover nhẹ.
- Header dark nên dùng white text, active lime.

CTA:

- CTA chính: lime trên nền blue/dark hoặc blue text trên lime.
- CTA phụ: blue outline hoặc blue filled tùy nền.
- CTA khẩn: red filled.

Tabs, filters, category rail:

- Active state dùng blue filled hoặc blue text trên surface nhạt.
- Lime chỉ dùng khi cần highlight lựa chọn rất quan trọng.

Forms:

- Form card có thể dùng blue nền đậm, input viền trắng mờ, CTA submit lime.
- Focus ring cần rõ và nhất quán.

Footer:

- Footer chính dùng blue hiện đại hơn.
- Footer bottom dùng navy/dark neutral, không dùng xám đen quá phẳng nếu làm mất brand.

## Typography

Hiện trạng có nhiều text nhỏ, đậm và nén. Redesign nên tăng khả năng đọc.

Nguyên tắc:

- Heading vẫn đậm để giữ nhận diện.
- Body text nên tăng lên 14-16px ở các khối nội dung chính.
- Text phụ có thể 12-13px nhưng không nên quá nhạt hoặc line-height quá thấp.
- Giảm lạm dụng `font-black`; dùng `font-semibold`, `font-bold`, `font-extrabold` tùy cấp độ.
- Heading trong panel/card không nên quá lớn so với container.
- Giữ letter spacing bằng 0 hoặc rất hạn chế, không dùng negative tracking trừ khi đã kiểm tra kỹ.

Ưu tiên:

- H1: mạnh, rõ, dễ scan.
- H2 section: blue, đậm, kích thước ổn định.
- Body: line-height thoáng hơn, màu text tương phản tốt hơn.
- Label/form helper: đủ lớn để đọc trên mobile.

## Spacing Và Density

Được chỉnh spacing nhưng không đổi cấu trúc layout.

Nên làm:

- Tăng khoảng thở quanh các section có nhiều nội dung.
- Giữ container width hiện tại nếu layout đã ổn.
- Tăng touch target cho button/tab/input trên mobile.
- Giảm cảm giác chật ở form đăng ký khóa học.
- Đảm bảo card khóa học, blog card và FAQ item không bị nén chữ.

Không nên làm:

- Đổi grid chính.
- Chuyển vị trí section.
- Tạo thêm layout mới không có trong content hiện tại.
- Biến các panel thành các card lồng nhau.

## Border Radius Và Shadow

Hướng mới: bo góc vừa, shadow nhẹ, border tinh tế.

Gợi ý:

- Card/panel: 12-16px.
- Image: 12-16px.
- Modal/drawer: 16px hoặc theo component hiện có.
- Button/chip/search: có thể giữ pill khi hợp lý.
- Shadow: nhẹ, ít màu, ưu tiên `rgba(15, 23, 42, 0.08-0.16)`.
- Border: blue-gray nhạt để tách lớp thay vì shadow dày.

Nên tránh:

- `rounded-[22px]` ở quá nhiều block.
- Shadow tím/lime quá rực.
- Card nổi quá nhiều trên nền sáng.

## Animation Và Interaction

Motion nên tinh tế và có mục đích.

Nên có:

- Button hover: đổi màu nhẹ, nâng 1-2px hoặc shadow rõ hơn.
- Card hover: nhẹ, không làm layout nhảy.
- Drawer/menu: slide/fade mượt.
- Modal: fade + scale nhẹ.
- Accordion: expand/collapse mềm.
- Section/card reveal khi vào viewport nếu triển khai được sạch.
- Marquee đối tác chậm hơn và ít gây xao nhãng.
- Respect `prefers-reduced-motion`.

Không nên có:

- Bounce/pulse liên tục.
- Rotate/icon animation quá vui.
- Animation làm text hoặc layout rung.
- Motion che mất nội dung hoặc làm người dùng chậm thao tác.

## Homepage

Giữ layout homepage hiện tại, nhưng nâng cấp visual.

Hero:

- Search vẫn là hành động trung tâm.
- Chuyển hero từ lime phủ lớn sang nền blue/surface sáng có chiều sâu nhẹ.
- Lime dùng làm accent shape hoặc highlight phía sau, không chiếm quá nhiều diện tích.
- Search bar nên rõ hơn, dễ nhận biết hơn, input dễ nhập hơn.
- Button tìm kiếm/chat nên có trạng thái hover/focus rõ.

Đối tác:

- Giữ marquee.
- Làm badge sạch hơn, giảm cảm giác dày màu.
- Chỉnh tốc độ marquee để ít gây xao nhãng.

Khám phá khóa học:

- Sidebar category dễ scan hơn.
- Active category rõ hơn.
- Tab trường đại học có active state nhất quán.
- Card nội dung có shadow/border nhẹ hơn.

News/blog:

- Card cần rõ hierarchy: tag, title, excerpt, meta.
- Màu nền card không nên quá chói nếu nhiều card cùng lúc.

Stats/offers:

- Giữ animation counter nếu có, nhưng motion nhẹ.
- Offer card cần CTA rõ và readable hơn.

## Trang Giới Thiệu

Giữ layout narrow hiện tại và nội dung hiện tại.

Nên chỉnh:

- Recolor SVG từ purple/lime cũ sang blue/lime mới.
- Heading giữ mạnh nhưng text body dễ đọc hơn.
- Icon grid giảm cảm giác quá tròn/vui nếu cần.
- Ảnh placeholder có treatment thống nhất: bo vừa, viền/shadow nhẹ.
- CTA cuối trang: lime cho CTA chính nếu phù hợp, red chỉ khi cần nhấn nóng.

Lưu ý:

- Không thay rocket/handshake illustration bằng asset mới nếu chưa có yêu cầu.
- Không đổi nhịp kể chuyện hiện tại.

## Trang Khóa Học

Đây là trang cần ưu tiên UX vì có nhiều thao tác và form.

Nên chỉnh:

- Header danh mục dùng blue rõ, CTA tìm khóa học nổi nhưng không quá đỏ nếu không cần.
- Category rail trên nền dark nên có active/hover dễ thấy.
- University/code segmented controls cần touch target tốt.
- Nội dung khóa học tăng readability.
- Accordion/thông tin khóa học có trạng thái mở/đóng rõ hơn.
- Form đăng ký cần dễ nhập hơn trên mobile.
- Input focus, label, validation message cần rõ.
- Submit button dùng lime.

Lưu ý:

- Không thay đổi field form.
- Không thay đổi nội dung khóa học.
- Không thay đổi grid `content + form`, chỉ tinh chỉnh spacing/responsive.

## Trang Liên Hệ

Nên chỉnh:

- Header FAQ không nên dùng red quá rộng nếu làm trang gắt.
- FAQ accordion dùng blue làm màu chính, active/open state rõ.
- Map + contact panel giữ grid hiện tại, nhưng tăng contrast và spacing.
- Hotline nên là callout dễ thấy, có thể dùng lime/blue surface thay vì chỉ white alpha.
- Các nút hỗ trợ email/chat/search cần đủ lớn, rõ hover/focus.

## Blog

Nên áp dụng cùng hệ visual:

- Blog list card không nên quá tím.
- Tag/category dùng blue/lime/red theo vai trò.
- Detail page tăng readability.
- Modal preview trên homepage cần có backdrop, spacing, close state, focus state tốt.

## Header, Footer, Modal Chung

Header:

- Desktop nav cần active state rõ.
- Mobile hamburger đủ lớn.
- Drawer nên có nền trắng sạch, active item blue surface.
- Backdrop nên vừa đủ, không quá tối.

Footer:

- Dùng blue chính hiện đại hơn.
- Link hover rõ.
- Social button có icon contrast tốt.
- Text footer đủ đọc.

Modal:

- Giữ chức năng hiện tại.
- Tăng spacing, focus state, close button, input readability.
- Animation mở/đóng nhẹ.

## Accessibility Và Usability

Checklist bắt buộc:

- Contrast text đủ tốt trên blue, lime, red và dark.
- Button có hover, active, focus-visible.
- Input có label và focus-visible rõ.
- Touch target mobile tối thiểu khoảng 40-44px cho control chính.
- Drawer/menu đóng được bằng Escape và click backdrop như hiện tại.
- Animation tôn trọng `prefers-reduced-motion`.
- Text không tràn khỏi button/card ở mobile.
- Section title và card text không overlap.
- Map iframe vẫn có title.
- Skip link vẫn hoạt động và được recolor theo brand mới.

## Responsive Priority

Mobile là ưu tiên mạnh.

Cần kiểm tra:

- 375px width.
- 390px width.
- 430px width.
- Tablet khoảng 768px.
- Desktop khoảng 1440px.

Các điểm dễ lỗi:

- Search hero bị chật.
- Category rail khóa học overflow khó dùng.
- Form đăng ký có input date khó đọc.
- Blog/news card text quá nhỏ.
- Footer column bị nén.
- About page illustration tràn không kiểm soát.

## Verification Sau Khi Triển Khai

Trước khi coi là xong, cần:

- Chạy build hoặc lệnh kiểm tra tương đương của project.
- Mở homepage, giới thiệu, khóa học, blog, liên hệ.
- Kiểm tra desktop và mobile.
- Kiểm tra hover/focus/active state chính.
- Kiểm tra drawer mobile.
- Kiểm tra modal tư vấn/chat/blog preview nếu có.
- Kiểm tra form đăng ký khóa học.
- Kiểm tra `prefers-reduced-motion` không bị phá.

## Tiêu Chí Thành Công

Redesign đạt yêu cầu khi:

- Website vẫn giữ nguyên layout và content.
- Brand vẫn nhận ra blue + lime + red.
- Blue mới rõ hơn và chuyên nghiệp hơn màu tím-lavender hiện tại.
- CTA chính nổi bật nhưng không chói.
- Text dễ đọc hơn trên cả desktop và mobile.
- Card/panel nhìn sạch, hiện đại, ít nặng shadow hơn.
- Motion tạo cảm giác mượt mà nhưng không gây xao nhãng.
- Toàn bộ trang có cùng một hệ visual, không lệch tone giữa homepage và các trang phụ.
