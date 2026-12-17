# lib/admin-kit

Phần dùng chung của Trang quản trị, **không biết gì về VTN** (plan §5, D4): đăng nhập, sau này media,
nháp/xuất bản, nhật ký hoạt động, outbox. Mọi thứ riêng của VTN (vai trò, bảng, menu, nhãn tiếng Việt của
từng thực thể) nằm ở `lib/admin/` và được truyền vào qua tham số.

Ranh giới (ESLint `vtn/import-boundaries`, xem `eslint.config.mjs`):

- `lib/admin-kit/**` chỉ import package npm, file trong chính `lib/admin-kit/`, `components/ui/*` và
  `lib/utils`. Không import `lib/admin`, nghiệp vụ VTN (`lib/course-catalog`…), `lib/db`, `app/`.
- Site (mọi file ngoài khu admin) không import `lib/admin*`, `components/admin`, `app/(admin)`.

Hiện có:

- `auth/` — đăng nhập (#155); link đặt mật khẩu dùng một lần, khoá tài khoản, bảng quyền theo vai trò (#160).
- `email/` — gửi email (Resend / SMTP / log theo env) + khung thư `renderEmail` (#160).
- `publishing/` — Nháp / Xuất bản (#161): luồng `saveDraft` / `publish` / `remove` trên `PublishingStore` +
  `EntityDefinition` do nơi dùng truyền vào, hook form `useDraftForm`, câu chữ `messages.ts`.
- `media/` — Thư viện ảnh (#162): lớp lưu trữ chung `MediaStorage` (bản local + bản trong bộ nhớ), pipeline
  sharp `processImage`, giới hạn file `limits.ts` (import được ở client), cảnh báo sai cỡ `sizeWarning`.
- `markdown/` — Markdown ↔ tài liệu Tiptap (`markdownToDoc`, `docToMarkdown`, `markdownMeaning`) (#164).
- `ui/` — `ActionBar`, `PublishDialog`, `ConflictDialog`, `LeaveGuard`, `FormTabs`, `MediaPicker` (hộp
  "Chọn từ Thư viện ảnh"), `MarkdownEditor` (trình soạn Markdown, #164).

Cách dùng: `docs/admin.md` → Màn nhập liệu.

Khi tách sang monorepo (có khách hàng thứ hai), thư mục này thành một package.
