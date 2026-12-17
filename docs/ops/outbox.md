# Worker nền và bảng outbox (#157)

Việc nền (chép Lead sang Google Sheet `lead.sheet`; email báo Lead mới cho Tư vấn viên `lead.email` — #170) được ghi vào bảng `outbox` **cùng transaction**
với dữ liệu sinh ra nó. Worker (`lib/db/scripts/worker.ts`; image: `node db/worker.mjs`, service `worker` trong
`compose.yaml`; máy dev: `pnpm worker`) hỏi bảng mỗi `OUTBOX_POLL_SECONDS` (mặc định 5), nhận việc bằng
`FOR UPDATE SKIP LOCKED`, giữ khoá 5 phút. Lỗi → thử lại sau 30 giây, gấp đôi mỗi lần, tối đa 6 giờ; 12 lần (~15 giờ)
vẫn lỗi → `status = 'dead'`. Topic chưa có handler (vd Sheet chưa cấu hình) không bị nhận, nằm chờ.

- Log: `docker compose logs -f worker` (`[outbox] … lần N lỗi …`, `[outbox] … dừng sau …`).
- Xem hàng chờ: `docker compose exec db psql -U "$POSTGRES_USER" "$POSTGRES_DB" -c "select topic, status, attempts, run_at, last_error from outbox where status <> 'done' order by created_at"`
- Chạy lại việc dead sau khi sửa nguyên nhân: với một Lead, bấm **Gửi lại sang Sheet** trên trang Lead ở Trang quản
  trị (#171, có ghi nhật ký); hàng loạt thì chạy SQL:
  `update outbox set status = 'pending', attempts = 0, run_at = now(), last_error = null where status = 'dead';`
- Thêm loại việc mới: một topic + handler (`OutboxHandler`, lib/outbox.ts), `enqueueOutbox(tx, …)` trong transaction ghi dữ liệu, đăng ký handler trong worker. Payload chỉ chứa khoá; `last_error` không được chứa dữ liệu khách.

## Email báo Lead mới (#170)

- Topic `lead.email` (lib/lead-email.ts), ghi trong `insertLead` (lib/db/leads.ts) cùng transaction với Lead — **trừ
  khi** cùng SĐT đã có việc email của một Lead nhận trong 24 giờ trước (D19; khoá advisory theo SĐT nên hai form
  gửi cùng lúc chỉ ra một thư). Mỗi Lead vẫn có việc `lead.sheet` riêng.
- Handler: `createLeadEmailHandler` (lib/admin/lead-email.ts), gửi **một** thư cho mọi người nhận qua `getMailer()`
  (#160: Resend / SMTP — Mailpit ở máy dev / chỉ log). Lỗi gửi → thử lại theo backoff ở trên; `last_error` chỉ có
  mã lỗi (`Gửi email báo Lead lỗi (ETIMEDOUT)`), không địa chỉ, không dữ liệu khách.
- Người nhận (đọc lúc gửi): `LEAD_NOTIFY_EMAILS` (phẩy ngăn cách) nếu đặt; không thì mọi người dùng Trang quản trị
  có quyền `leads.manage`, chưa khoá, đã đặt mật khẩu. Không có ai → việc nằm chờ thử lại (không mất).
- Nội dung tối thiểu: khoá học, Nguồn, lúc nhận, SĐT che bớt (`038****840`) + link `BETTER_AUTH_URL/admin/lead/<id>`
  (phải đăng nhập). Tiêu đề không có dữ liệu khách. Đổi nội dung thư thì sửa cả mục 3 Chính sách bảo mật
  (lib/data/legal.ts).
- Thử ở máy dev: `docker compose -f compose.yaml -f compose.dev.yaml up -d db mailpit`, `.env` có `SMTP_HOST=localhost`
  `SMTP_PORT=1025`, chạy `pnpm dev` + `pnpm worker`, gửi một form → thư ở http://localhost:8025.
