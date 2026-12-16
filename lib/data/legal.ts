import type { LegalDocument } from "@/lib/types"

// Văn bản pháp lý mở từ footer. Nội dung mô tả đúng những gì site đang làm với dữ liệu
// (Lead → DB của site qua /api/lead, chép sang Google Sheet bằng worker nền — ADR-0010; Trợ lý AI → Google Gemini qua /api/chat, không lưu lịch sử).
// Đổi cách lưu/xử lý dữ liệu thì phải sửa văn bản này cùng lúc. Bản này cần VTN/pháp chế duyệt trước khi chạy thật.
// CẦN CẬP NHẬT (#132, giai đoạn 4 của docs/plan/production-plan.md): khi bật Sentry (có DSN), thêm Sentry
// (Functional Software, Inc., máy chủ ngoài Việt Nam) vào mục "Nơi lưu và bên cùng xử lý" như một bên xử lý
// dữ liệu kỹ thuật khi có lỗi. Dữ liệu gửi đi và những gì đã lọc: docs/ops/sentry.md. Nội dung do VTN/pháp chế viết.
// CẦN CẬP NHẬT (#131): khi bật Cloudflare Turnstile (có TURNSTILE_SITE_KEY + TURNSTILE_SECRET_KEY), thêm Cloudflare, Inc.
// vào mục 1 (chống gửi tự động: trình duyệt gửi tín hiệu kỹ thuật và IP cho Cloudflare khi mở form/Trợ lý) và mục 3;
// nhắc cookie kỹ thuật vtn_chat_pass của Trợ lý (không theo dõi). Chi tiết: docs/ops/turnstile.md.

export const privacyPolicy: LegalDocument = {
  slug: "chinh-sach-bao-mat",
  title: "Chính sách bảo mật",
  updatedAt: "2026-12-16",
  summary:
    "Việt Tinh Nguyên thu thập những thông tin nào khi bạn để lại yêu cầu tư vấn hoặc hỏi Trợ lý AI, dùng vào việc gì và bạn có những quyền gì.",
  body: `Chính sách này áp dụng cho website của **Công ty TNHH Giáo dục Việt Tinh Nguyên** (mã số thuế 0318813550, trụ sở chính 243/4/25 Hoàng Diệu, Phường Khánh Hội, TP. Hồ Chí Minh) — sau đây gọi là "Việt Tinh Nguyên" hoặc "chúng tôi". Chúng tôi xử lý dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.

## 1. Thông tin chúng tôi thu thập

Bạn có thể xem toàn bộ website mà không cần cung cấp thông tin gì. Chúng tôi chỉ nhận dữ liệu khi bạn chủ động gửi:

- **Khi để lại yêu cầu tư vấn** (form "Gọi lại cho tôi", popup "Nhận tư vấn ngay", form ở trang Lớp học thực tế): họ tên và số điện thoại (bắt buộc); ngày sinh, giới tính, email và khoá học quan tâm (không bắt buộc). Kèm theo đó là thời điểm gửi và vị trí nút bạn đã bấm (ví dụ "Trang khoá học · Form gọi lại") để chúng tôi biết bạn quan tâm nội dung nào.
- **Khi hỏi Trợ lý tư vấn AI**: nội dung câu hỏi bạn gõ. Lịch sử trò chuyện chỉ nằm trong cửa sổ chat đang mở và mất đi khi bạn tải lại trang — website không lưu lại.

Để chống gửi tự động (spam), khi bạn gửi yêu cầu tư vấn hoặc hỏi Trợ lý AI, máy chủ ghi tạm số lần gửi kèm một mã băm tạo từ địa chỉ IP của bạn, thay cho chính địa chỉ IP. Bản ghi chỉ dùng trong khung thời gian đếm (mặc định 10 phút với Trợ lý AI, 1 giờ với yêu cầu tư vấn) và được xoá khi khung đó kết thúc.

Website không dùng cookie quảng cáo hay công cụ theo dõi hành vi.

## 2. Mục đích sử dụng

- Tư vấn viên gọi lại hoặc nhắn Zalo để tư vấn khoá học bạn quan tâm, giải đáp về lịch học, học phí và hồ sơ.
- Hỗ trợ bạn đăng ký khoá học khi bạn đồng ý đăng ký.
- Trả lời câu hỏi của bạn qua Trợ lý AI, dựa trên thông tin khoá học đang có trên website.

Chúng tôi **không bán, không cho thuê** dữ liệu của bạn và không dùng dữ liệu cho mục đích khác ngoài các mục trên khi chưa hỏi ý bạn.

## 3. Nơi lưu và bên cùng xử lý

- Yêu cầu tư vấn được lưu trong cơ sở dữ liệu của website Việt Tinh Nguyên, kèm thời điểm bạn được xem dòng đồng ý và phiên bản chính sách này, rồi được chép sang **Google Sheets** (Google LLC) của Việt Tinh Nguyên; chỉ nhân sự tư vấn được phân quyền mới xem được.
- Câu hỏi gửi cho Trợ lý AI được chuyển tới dịch vụ **Google Gemini** (Google LLC) để tạo câu trả lời. Vì vậy bạn không nên gõ số giấy tờ tuỳ thân, mật khẩu hay thông tin nhạy cảm vào ô chat.

Máy chủ của Google có thể đặt ngoài lãnh thổ Việt Nam.

## 4. Thời gian lưu trữ

Thông tin yêu cầu tư vấn được giữ trong thời gian cần thiết để tư vấn và hỗ trợ bạn đăng ký học, và được xoá khi bạn yêu cầu.

## 5. Quyền của bạn

Bạn có quyền yêu cầu xem, chỉnh sửa hoặc xoá thông tin đã gửi, và rút lại sự đồng ý để chúng tôi không liên hệ nữa. Hãy gửi yêu cầu qua:

- Email: [hotro247@viettinhnguyen.com](mailto:hotro247@viettinhnguyen.com)
- Điện thoại Phòng Đào tạo: [0382.602.840](tel:0382602840)

Chúng tôi sẽ phản hồi trong thời gian sớm nhất, chậm nhất theo thời hạn pháp luật quy định.

## 6. Thay đổi chính sách

Khi chính sách thay đổi, chúng tôi cập nhật nội dung và ngày cập nhật ở đầu trang này.`,
}

export const termsOfUse: LegalDocument = {
  slug: "dieu-khoan-su-dung",
  title: "Điều khoản sử dụng",
  updatedAt: "2026-11-23",
  summary:
    "Các điều khoản khi bạn sử dụng website Việt Tinh Nguyên: thông tin khoá học, Trợ lý tư vấn AI, chứng chỉ và quyền sở hữu nội dung.",
  body: `Khi truy cập website của **Công ty TNHH Giáo dục Việt Tinh Nguyên** ("Việt Tinh Nguyên"), bạn đồng ý với các điều khoản dưới đây.

## 1. Về Việt Tinh Nguyên

Việt Tinh Nguyên là đơn vị tư vấn tuyển sinh và hỗ trợ hồ sơ, kết nối học viên với các chương trình bồi dưỡng nghiệp vụ ngắn hạn do Trường Đại học, Học viện và Viện đối tác tổ chức. **Chứng chỉ do Trường/Viện đối tác cấp** theo đúng quy định, không do Việt Tinh Nguyên cấp.

## 2. Thông tin khoá học

Lịch khai giảng, số buổi học, học phí và ưu đãi trên website được cập nhật thường xuyên nhưng có thể thay đổi theo kế hoạch của trường đối tác. Thông tin chính thức là thông tin được tư vấn viên xác nhận với bạn khi đăng ký.

## 3. Trợ lý tư vấn AI

Trợ lý AI trả lời tự động dựa trên dữ liệu khoá học trên website và **có thể nhầm lẫn**. Câu trả lời của trợ lý chỉ để tham khảo, không phải cam kết về học phí, lịch học hay chứng chỉ. Với các thông tin quan trọng, hãy xác nhận lại với tư vấn viên qua hotline [0382.602.840](tel:0382602840).

## 4. Gửi yêu cầu tư vấn

Khi gửi form, bạn cam kết thông tin là của chính bạn (hoặc bạn đã được người đó đồng ý) và đồng ý để Việt Tinh Nguyên liên hệ tư vấn. Cách chúng tôi xử lý thông tin được nêu trong [Chính sách bảo mật](/chinh-sach-bao-mat).

## 5. Quyền sở hữu nội dung

Logo, hình ảnh, bài viết và thiết kế trên website thuộc quyền sở hữu của Việt Tinh Nguyên hoặc đối tác. Logo các trường được sử dụng để giới thiệu chương trình liên kết. Bạn không được sao chép nội dung cho mục đích thương mại khi chưa có sự đồng ý bằng văn bản.

## 6. Liên hệ

Mọi thắc mắc về điều khoản, vui lòng liên hệ [hotro247@viettinhnguyen.com](mailto:hotro247@viettinhnguyen.com) hoặc [0382.602.840](tel:0382602840).`,
}
