import type { LegalDocument } from "@/lib/types"

// Văn bản pháp lý mở từ footer. Nội dung mô tả đúng những gì site đang làm với dữ liệu: Lead → DB của site qua
// /api/lead, worker nền chép sang Google Sheet (ADR-0010); Trợ lý AI → Google Gemini qua /api/chat; Turnstile
// (lib/turnstile.ts); Sentry (lib/sentry-scrub.ts); bản đồ Google ở trang Liên hệ; log truy cập (Caddyfile).
// Đổi cách lưu/xử lý dữ liệu thì phải sửa văn bản này cùng lúc và tăng `updatedAt` — với Chính sách bảo mật,
// ngày này chính là `policy_version` ghi kèm mỗi Lead (app/api/lead/route.ts).
// BẢN NHÁP chờ owner/luật sư duyệt (O13, docs/plan/production-plan.md §14). Chỗ `[CHỜ VTN: …]` là điều VTN
// chưa chốt — điền trước khi chạy thật.

export const privacyPolicy: LegalDocument = {
  slug: "chinh-sach-bao-mat",
  title: "Chính sách bảo mật",
  updatedAt: "2026-12-17",
  summary:
    "Việt Tinh Nguyên thu thập những thông tin nào khi bạn để lại yêu cầu tư vấn hoặc hỏi Trợ lý AI, gửi cho ai, giữ ra sao và bạn có những quyền gì.",
  body: `Chính sách này áp dụng cho website Việt Tinh Nguyên ("Việt Tinh Nguyên" hoặc "chúng tôi"). Chúng tôi xử lý dữ liệu cá nhân theo Luật Bảo vệ dữ liệu cá nhân (Luật số 91/2025/QH15) và các văn bản hướng dẫn.

**Đơn vị chịu trách nhiệm xử lý dữ liệu cá nhân:** [CHỜ VTN: xác nhận tên pháp nhân, mã số thuế, địa chỉ — thông tin đang dùng trên website: Công ty TNHH Giáo dục Việt Tinh Nguyên, mã số thuế 0318813550, trụ sở chính 243/4/25 Hoàng Diệu, Phường Khánh Hội, TP. Hồ Chí Minh]

## 1. Thông tin chúng tôi thu thập

Bạn xem website mà không cần khai báo thông tin gì. Chúng tôi nhận dữ liệu trong các trường hợp sau:

- **Khi để lại yêu cầu tư vấn** (form "Gọi lại cho tôi", popup "Nhận tư vấn ngay", form ở trang Lớp học thực tế): họ tên và số điện thoại (bắt buộc); ngày sinh, giới tính, email và khoá học quan tâm (không bắt buộc). Kèm theo là vị trí nút bạn đã bấm (ví dụ "Khoá học · Form gọi lại"), thời điểm gửi, thời điểm dòng đồng ý hiện ra với bạn và phiên bản Chính sách bảo mật lúc đó.
- **Khi hỏi Trợ lý tư vấn AI:** nội dung bạn gõ. Website không lưu lịch sử trò chuyện; lịch sử chỉ nằm trong trang đang mở và mất đi khi bạn tải lại.
- **Dữ liệu kỹ thuật:** như mọi website, máy chủ ghi nhật ký truy cập gồm địa chỉ IP, thời điểm, trang được gọi và thông tin trình duyệt, để vận hành và xử lý sự cố.

Để chống gửi tự động (spam), khi bạn gửi yêu cầu tư vấn hoặc hỏi Trợ lý AI, máy chủ đếm số lần gửi theo một mã băm tạo từ địa chỉ IP của bạn. Bộ đếm này dùng trong một khung thời gian ngắn (mặc định 10 phút với Trợ lý AI, 1 giờ với yêu cầu tư vấn) và được xoá sau khi khung đó kết thúc.

## 2. Mục đích sử dụng

- Tư vấn viên gọi lại hoặc nhắn Zalo để tư vấn khoá học bạn quan tâm, giải đáp về lịch học, học phí và hồ sơ.
- Hỗ trợ bạn đăng ký khoá học khi bạn đồng ý đăng ký.
- Trả lời câu hỏi của bạn qua Trợ lý AI, dựa trên thông tin khoá học trên website.
- Giữ website an toàn: chống gửi tự động, phát hiện và sửa lỗi.

Chúng tôi **không bán, không cho thuê** dữ liệu của bạn và không dùng dữ liệu cho mục đích khác ngoài các mục trên khi chưa hỏi ý bạn.

## 3. Nơi lưu và ai được xem

Yêu cầu tư vấn được ghi vào cơ sở dữ liệu của website Việt Tinh Nguyên trước, sau đó được hệ thống tự động chép sang một bảng tính **Google Sheets** của Việt Tinh Nguyên để tư vấn viên theo dõi. Mỗi yêu cầu mới cũng được báo cho tư vấn viên qua email (cùng một số điện thoại thì tối đa một email trong 24 giờ); email này chỉ ghi khoá học quan tâm, vị trí nút đã bấm, thời điểm gửi và số điện thoại đã che bớt — họ tên và số đầy đủ chỉ xem được trong trang quản trị sau khi đăng nhập. Người được xem là nhân sự được Việt Tinh Nguyên phân quyền và người vận hành kỹ thuật của website khi cần bảo trì. [CHỜ VTN: tên đơn vị vận hành kỹ thuật, nhà cung cấp và quốc gia đặt máy chủ]

## 4. Bên cùng xử lý dữ liệu

- **Google LLC — Google Sheets:** lưu bản chép của yêu cầu tư vấn.
- **Google LLC — Google Gemini:** nội dung bạn gõ vào Trợ lý AI (cùng các lượt trò chuyện gần nhất) được gửi tới Gemini để tạo câu trả lời. Chúng tôi dùng gói miễn phí; theo điều khoản của gói này, **Google có thể dùng nội dung đó để cải thiện sản phẩm và có thể có người của Google đọc**. Vì vậy, đừng nhập họ tên, số điện thoại, số giấy tờ tuỳ thân, mật khẩu hay thông tin nhạy cảm vào khung chat.
- **Cloudflare, Inc. — Turnstile (chống bot):** khi một form tư vấn hoặc khung Trợ lý AI hiện ra, trình duyệt của bạn tải công cụ kiểm tra của Cloudflare và gửi tín hiệu kỹ thuật cho Cloudflare; khi bạn gửi, máy chủ chuyển mã kiểm tra cùng địa chỉ IP của bạn cho Cloudflare để xác nhận.
- **Functional Software, Inc. — Sentry (theo dõi lỗi):** khi website gặp lỗi, thông tin kỹ thuật về lỗi (đoạn mã bị lỗi, địa chỉ trang, loại trình duyệt, phiên bản website, các bước điều hướng và bấm nút ngay trước đó) được gửi tới Sentry. Hệ thống được cấu hình để không gửi nội dung form, nội dung chat hay cookie, và che số điện thoại, email trước khi gửi. Như mọi kết nối Internet, máy chủ Sentry nhận được địa chỉ IP của nơi gửi.
- **Resend — gửi email (chưa bật):** khi tính năng này được bật, email của hệ thống được gửi qua Resend, gồm email báo tư vấn viên khi có yêu cầu tư vấn mới (với nội dung tối thiểu nêu ở mục 3).
- **Google Maps:** trang Liên hệ nhúng bản đồ của Google; khi bạn mở trang đó, trình duyệt kết nối thẳng tới Google và Google có thể đặt cookie theo chính sách của họ.

Máy chủ của các bên trên có thể đặt ngoài lãnh thổ Việt Nam, nên dữ liệu nêu trên có thể được chuyển ra nước ngoài.

## 5. Cookie và lưu trữ trên trình duyệt

Website không dùng cookie quảng cáo hay công cụ theo dõi hành vi. Riêng Trợ lý AI, khi bước chống bot đang bật, dùng:

- Cookie **vtn_chat_pass**: ghi nhận trình duyệt đã qua kiểm tra chống bot, để không phải kiểm tra lại ở mỗi câu hỏi. Cookie không chứa thông tin cá nhân, hết hiệu lực sau tối đa 12 giờ.
- Một dấu nhớ cùng mục đích trong bộ nhớ phiên của trình duyệt (sessionStorage), mất khi bạn đóng thẻ.

## 6. Thời gian lưu trữ

- **Yêu cầu tư vấn:** [CHỜ VTN: thời gian lưu trước khi xoá]. Bạn có thể yêu cầu xoá sớm hơn.
- **Bản sao lưu cơ sở dữ liệu:** dữ liệu đã xoá có thể còn trong bản sao lưu cho tới khi bản đó bị xoá theo chu kỳ. [CHỜ VTN: thời gian giữ bản sao lưu]
- **Nhật ký truy cập và báo cáo lỗi:** [CHỜ VTN: thời gian giữ]

## 7. Quyền của bạn

Bạn có quyền được biết, yêu cầu xem, chỉnh sửa hoặc xoá dữ liệu đã gửi, phản đối hoặc hạn chế việc xử lý, và rút lại sự đồng ý để chúng tôi không liên hệ nữa. Hãy gửi yêu cầu qua:

- Email: [hotro247@viettinhnguyen.com](mailto:hotro247@viettinhnguyen.com)
- Điện thoại Phòng Đào tạo: [0382.602.840](tel:0382602840)

Chúng tôi sẽ phản hồi trong thời hạn pháp luật quy định.

## 8. Thay đổi chính sách

Khi chính sách thay đổi, chúng tôi cập nhật nội dung và ngày cập nhật ở đầu trang này.`,
}

export const termsOfUse: LegalDocument = {
  slug: "dieu-khoan-su-dung",
  title: "Điều khoản sử dụng",
  updatedAt: "2026-12-17",
  summary:
    "Các điều khoản khi bạn sử dụng website Việt Tinh Nguyên: thông tin khoá học, Trợ lý tư vấn AI, chứng chỉ và quyền sở hữu nội dung.",
  body: `Khi truy cập website Việt Tinh Nguyên ("Việt Tinh Nguyên"), bạn đồng ý với các điều khoản dưới đây.

**Đơn vị chịu trách nhiệm về website:** [CHỜ VTN: xác nhận tên pháp nhân — thông tin đang dùng trên website: Công ty TNHH Giáo dục Việt Tinh Nguyên]

## 1. Về Việt Tinh Nguyên

Việt Tinh Nguyên là đơn vị tư vấn tuyển sinh và hỗ trợ hồ sơ, kết nối học viên với các chương trình bồi dưỡng nghiệp vụ ngắn hạn do Trường Đại học, Học viện và Viện đối tác tổ chức. **Chứng chỉ do Trường/Viện đối tác cấp** theo đúng quy định, không do Việt Tinh Nguyên cấp.

## 2. Thông tin khoá học

Lịch khai giảng, số buổi học, học phí và ưu đãi trên website được cập nhật thường xuyên nhưng có thể thay đổi theo kế hoạch của trường đối tác. Thông tin chính thức là thông tin được tư vấn viên xác nhận với bạn khi đăng ký.

## 3. Trợ lý tư vấn AI

Trợ lý AI trả lời tự động dựa trên dữ liệu khoá học trên website và **có thể nhầm lẫn**. Câu trả lời của trợ lý chỉ để tham khảo, không phải cam kết về học phí, lịch học hay chứng chỉ. Với các thông tin quan trọng, hãy xác nhận lại với tư vấn viên qua hotline [0382.602.840](tel:0382602840).

Trợ lý AI dùng dịch vụ Google Gemini. Không nhập thông tin cá nhân hay thông tin nhạy cảm vào khung chat; xem [Chính sách bảo mật](/chinh-sach-bao-mat).

## 4. Gửi yêu cầu tư vấn

Khi gửi form, bạn cam kết thông tin là của chính bạn (hoặc bạn đã được người đó đồng ý) và đồng ý để Việt Tinh Nguyên liên hệ tư vấn. Cách chúng tôi xử lý thông tin được nêu trong [Chính sách bảo mật](/chinh-sach-bao-mat).

## 5. Sử dụng đúng mục đích

Không dùng công cụ tự động để gửi form hoặc hỏi Trợ lý AI, không tìm cách vượt qua các biện pháp chống bot và giới hạn số lần gửi, không gây gián đoạn website. Chúng tôi có thể từ chối các yêu cầu vi phạm.

## 6. Quyền sở hữu nội dung

Logo, hình ảnh, bài viết và thiết kế trên website thuộc quyền sở hữu của Việt Tinh Nguyên hoặc đối tác. Logo các trường được sử dụng để giới thiệu chương trình liên kết. Bạn không được sao chép nội dung cho mục đích thương mại khi chưa có sự đồng ý bằng văn bản.

## 7. Liên hệ

Mọi thắc mắc về điều khoản, vui lòng liên hệ [hotro247@viettinhnguyen.com](mailto:hotro247@viettinhnguyen.com) hoặc [0382.602.840](tel:0382602840).`,
}
