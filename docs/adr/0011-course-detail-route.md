---
status: accepted (triển khai ở #156)
supersedes: 0001-no-course-detail-route, 0002-course-deep-link-query-param
---

# Mỗi khoá học có route riêng `/khoa-hoc/[slug]`

ADR-0001 chọn không làm route riêng cho khoá học và tự ghi là "chấp nhận được ở giai đoạn demo marketing site". Khi lên production, 21 khoá là nội dung tuyển sinh có giá trị tìm kiếm cao nhất, nhưng hiện chỉ tồn tại ở `/khoa-hoc?course=<slug>`: không có title/description riêng và không có trong sitemap. Ta chốt: **mỗi Course có trang `/khoa-hoc/[slug]`**, dùng lại Course Detail View, có metadata riêng, JSON-LD `Course` và có mặt trong sitemap. Link cũ `?course=<slug>` chuyển hướng 308 sang route mới. Việc này làm ngay trong đợt launch, vì Google cần thời gian để index lại từ đầu.

## Consequences

- `slug` của Course thành một phần của URL công khai. Đổi slug trong Trang quản trị phải tạo chuyển hướng từ slug cũ, nếu không sẽ gãy link đã chia sẻ và mất thứ hạng tìm kiếm. → Làm ở #165: bảng `redirects`, 308, không chuỗi / không vòng (docs/admin.md → Đổi đường dẫn).
- `CONTEXT.md` → Course Detail View phải sửa lại khi route mới chạy: "Course không có route detail riêng" không còn đúng.
- Bấm danh mục trên `/khoa-hoc` vẫn hiện khoá đại diện inline như trước (ADR-0006); hành vi này cần chốt lại với thiết kế khi làm.

## Triển khai (#156)

- `app/(site)/khoa-hoc/[slug]/page.tsx` render theo request từ DB (ADR-0012), **không** có `generateStaticParams`: build không có DB, và danh sách slug chốt lúc build sẽ làm khoá mới Xuất bản bị 404 tới lần deploy sau. Slug lạ → `notFound()` (HTTP 404).
- Khoá **Ngừng tuyển** (D18) vẫn mở được ở route này — `readCatalog` trả thêm `stoppedCourses` — với dòng "Khoá học này đã ngừng tuyển" + nút NHẬN TƯ VẤN NGAY, không hiện đợt khai giảng. Nó vẫn không vào danh mục, Ô tìm kiếm, sitemap hay Trợ lý tư vấn AI.
- JSON-LD `Course` (`courseSchema` trong `lib/course-catalog.ts`): `name`, `description` (= `summary`), `provider`, `url`, `image`, `educationalCredentialAwarded` (= `certificate`), và `hasCourseInstance` theo Đợt đang tuyển (giờ Việt Nam) khi có.
- 308: `app/(site)/khoa-hoc/page.tsx` đọc `?course=`; slug có trong DB (kể cả khoá Ngừng tuyển) → `permanentRedirect`, slug lạ → hiện `/khoa-hoc` như thường (giữ hành vi "bỏ qua slug lạ" của ADR-0002).
- Ô tìm kiếm trỏ tới route mới **ở mọi trang**, kể cả trên `/khoa-hoc` (trước đây hiện inline): khoá chọn từ tìm kiếm luôn có URL riêng chia sẻ được. Dãy danh mục và slider "Khoá học liên quan" trên `/khoa-hoc` vẫn đổi khoá inline. Trên trang riêng, slider liên quan mở trang của khoá kia.
- Nguồn của Lead trên trang riêng vẫn là "Khoá học · … · <slug>", như Course Detail View trên `/khoa-hoc`.
